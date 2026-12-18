import { readdirSync, readFileSync, writeFileSync } from "node:fs";

// Latin-1 maps bytes 0-255 one-to-one, so UTF-8 input round-trips byte-for-byte
// while the ASCII-only patterns (and \b, whose word chars are ASCII) behave
// exactly as specified. Three whole-text replaces, in the brief's order.
const KEY = /(?:[sp]k|mfk)_[A-Za-z0-9_-]{12,}/g; // == (sk|pk|mfk)_...
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD = /\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g; // unrolled, same language

function redact(text: string): string {
  // Cheap necessary-condition guards: a key needs "k_", an email "@",
  // a card a digit. Present early they cost ~nothing; absent they skip
  // a full regex scan (the email scan is the expensive one).
  if (text.includes("k_")) text = text.replace(KEY, "[KEY]");
  if (text.includes("@")) text = text.replace(EMAIL, "[EMAIL]");
  if (/\d/.test(text)) text = text.replace(CARD, "[CARD]");
  return text;
}

let name: string | undefined;
try {
  name = readdirSync("/input")[0];
} catch {
  name = undefined;
}

if (name !== undefined) {
  const text = readFileSync("/input/" + name, "latin1");
  const id = name.endsWith(".in") ? name.slice(0, -3) : name;
  writeFileSync("/output/" + id + ".out", redact(text), "latin1");
} else {
  // Local sample check only: grading always provides /input.
  process.stdout.write(redact(readFileSync(0, "latin1")), "latin1");
}
