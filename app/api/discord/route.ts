import { createPublicKey, verify } from "node:crypto";
import { after } from "next/server";
import { runNili, whole, type Ran } from "@/lib/run";

// the commands of the bot in our discord. discord sends each one here and signs it, there is no secret in this
const KEY = process.env.DISCORD_KEY ?? "20f1469f121dc59dd475097c8c332cfedb41ae65345304613eef707fe814459a";
const key = createPublicKey({ key: Buffer.from("302a300506032b6570032100" + KEY, "hex"), format: "der", type: "spki" });
const API = process.env.DISCORD_API ?? "https://discord.com/api/v10";

export const maxDuration = 30;

const plain = (text: string) => text.replaceAll("```", "`\u200b`\u200b`");
const cut = (text: string, most: number) => (text.length > most ? text.slice(0, most) + "\n..." : text);
const WORDS: Record<Ran["end"], string> = {
  ok: "",
  error: "It does not build.",
  failed: "It stopped with an error.",
  slow: "It took longer than 8 seconds, so I stopped it.",
  big: "It used too much memory, so I stopped it.",
  long: "It printed too much, so I stopped it.",
};

function answer(code: string | null, ran: Ran) {
  const text = ran.text.trimEnd();
  const out = text ? "```\n" + plain(cut(text, 850)) + "\n```" : ran.end === "ok" ? "It ran and printed nothing." : "";
  return [code && "```rs\n" + plain(cut(code, 900)) + "\n```", WORDS[ran.end], out].filter(Boolean).join("\n");
}

// the code in a message, without the ``` around it
function inside(message: string) {
  const block = message.match(/```(?:[a-z]*\n)?([\s\S]*?)```/) ?? message.match(/`([^`]+)`/);
  return (block ? block[1] : message).trim();
}

const no = (content: string) => Response.json({ type: 4, data: { content, flags: 64 } });

export async function POST(request: Request) {
  const body = await request.text();
  const signature = Buffer.from(request.headers.get("x-signature-ed25519") ?? "", "hex");
  const signed = Buffer.from((request.headers.get("x-signature-timestamp") ?? "") + body);
  if (signature.length !== 64 || !verify(null, signed, key, signature)) return new Response("bad signature", { status: 401 });

  const it = JSON.parse(body);
  if (it.type === 1) return Response.json({ type: 1 });

  let code: string;
  let show = true;
  if (it.type === 5) {
    code = it.data.components[0].components[0].value;
  } else if (it.type === 2 && it.data.name === "run") {
    const given = it.data.options?.[0]?.value;
    if (!given) {
      const box = { type: 4, custom_id: "code", label: "Nili code", style: 2, max_length: 4000, placeholder: 'print("hello");' };
      return Response.json({ type: 9, data: { custom_id: "run", title: "Run Nili", components: [{ type: 1, components: [box] }] } });
    }
    code = inside(given);
  } else if (it.type === 2 && it.data.name === "Run Nili") {
    code = inside((Object.values(it.data.resolved.messages)[0] as { content: string }).content);
    show = false;
  } else {
    return no("I don't know that one.");
  }
  if (!code.trim()) return no("There is no code in that message.");

  // discord waits 3 seconds, so it hears "thinking" now and the rest when it is there
  after(async () => {
    const content = await runNili(whole(code)).then(ran => answer(show ? code : null, ran), () => "Something broke on my side, try again.");
    const sent = await fetch(`${API}/webhooks/${it.application_id}/${it.token}/messages/@original`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, allowed_mentions: { parse: [] }, flags: 4 }),
    });
    if (!sent.ok) console.error("discord said", sent.status, await sent.text());
  });
  return Response.json({ type: 5 });
}
