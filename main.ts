// Mask API tokens, e-mail addresses and card numbers in a log file.
// Latin-1 decoding keeps every other byte exactly as it was, and the
// three replacements run in the order the brief fixes: keys first,
// then e-mail, then cards, so an earlier mask is never re-matched.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const KEY_RE = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD_RE = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

function redact(text: string): string {
  let out = text;
  if (out.includes("_")) out = out.replace(KEY_RE, "[KEY]");
  if (out.includes("@")) out = out.replace(EMAIL_RE, "[EMAIL]");
  if (/[0-9]/.test(out)) out = out.replace(CARD_RE, "[CARD]");
  return out;
}

function inputFile(): string | null {
  try {
    const names = readdirSync("/input").filter((n) => n.endsWith(".in"));
    names.sort();
    return names.length ? names[0] : null;
  } catch {
    return null;
  }
}

const name = inputFile();
if (name) {
  const raw = readFileSync(`/input/${name}`, "latin1");
  mkdirSync("/output", { recursive: true });
  const stem = name.slice(0, -3);
  writeFileSync(`/output/${stem}.out`, redact(raw), "latin1");
} else {
  const chunks: Buffer[] = [];
  process.stdin.on("data", (c) => chunks.push(c as Buffer));
  process.stdin.on("end", () => {
    const raw = Buffer.concat(chunks).toString("latin1");
    process.stdout.write(Buffer.from(redact(raw), "latin1"));
  });
}
