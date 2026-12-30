export const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const span = (cls: string, text: string) => `<span class="${cls}">${escape(text)}</span>`;

const KEYWORDS = new Set(
  "func mut self return if else while for in match struct enum impl trait import pub extern defer break continue true false packed".split(" "),
);
const TYPES = new Set(
  "int uint i8 i16 i32 i64 i128 u8 u16 u32 u64 u128 float f32 f64 bool char str".split(" "),
);

// these are only words of the language in front of something, everywhere else they are names
const SOFT = new Set("async await macro private let do as step".split(" "));

const TOKEN = /(\/\/.*|\/\*[^]*?\*\/)|([fr]?"""[^]*?"""|r"[^"]*"|f?"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b(?:0x[\da-fA-F_]+|\d[\d_.]*)\b)|([A-Za-z_]\w*)(?=(\s*\())?|[\s\S]/g;

export function highlightNili(code: string): string {
  return code.replace(TOKEN, (all, comment, text, number, word, call, at: number) => {
    if (comment) return span("c", all);
    if (text) return span("s", all);
    if (number) return span("n", all);
    if (word) {
      if (word === "undo" || word === "ikwid") return span("x", word);
      if (KEYWORDS.has(word) || (SOFT.has(word) && /^\s+([\w({]|-\d)/.test(code.slice(at + word.length)))) return span("k", word);
      if (TYPES.has(word) || /^[A-Z]/.test(word)) return span("t", word);
      if (call) return span("f", word);
    }
    return escape(all);
  });
}

// what the compiler or a shell prints: errors, carets and commands stand out
export function highlightOutput(text: string): string {
  return text
    .split("\n")
    .map((line) => {
      if (line.startsWith("$ ")) return `<span class="p">$</span> ${span("cmd", line.slice(2))}`;
      if (/(^|\s)error: |^panic at |DENIED|^\s*\|\s+\^$/.test(line)) return span("e", line);
      if (/^\s*= help:/.test(line)) return span("h", line);
      return escape(line);
    })
    .join("\n");
}

// the docs only label a block when a test needs it, so the rest is told apart by how it looks
export function highlightBlock(code: string, lang = ""): string {
  const output = lang === "output" || /(^|\n)([\w./:]+: )?error: |^(nili|\$|\.\/|panic at) ?/.test(code);
  if (output) return highlightOutput(code);
  return lang === "nili" || /[;{]/.test(code) ? highlightNili(code) : escape(code);
}
