// posts the task of this week into the discord. node post.mjs [week], without DISCORD_WEEKLY it only prints it
import { readFileSync } from "node:fs";

const tasks = JSON.parse(readFileSync(new URL("tasks.json", import.meta.url)));
const week = +(process.argv[2] || Math.floor((Date.now() - Date.UTC(2026, 11, 28)) / (7 * 24 * 3600e3)));
// shortcut: after the last one it stays quiet, write more before that
const task = tasks[week];
if (!task) {
  console.log("no task for week", week);
  process.exit();
}
const [name, text] = task;
const content = `# Week ${week + 1}: ${name}\n${text}\n\nPost yours here. \`/run\` tries it without installing anything. Any level is fine, and so is asking for help.`;
console.log(content);
if (process.env.DISCORD_WEEKLY) {
  const sent = await fetch(process.env.DISCORD_WEEKLY, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, flags: 4, allowed_mentions: { parse: [] } }),
  });
  if (!sent.ok) throw new Error(`discord said ${sent.status}`);
}
