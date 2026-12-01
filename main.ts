// Entry for make.fun's "Sell Ice to a Penguin in One Line" bounty
// (u-azazex-sell-ice-to-a-penguin-in-one-line-6e46f624).
//
// Reads the single sales line from LINE.txt next to this file and
// writes it to /output/entry.txt, byte for byte, with no trailing
// newline. The line sells limited-edition glacier ice to a penguin on
// slide speed and status. The gate allows at most 199 characters.
//
// Deterministic: fixed input file, no randomness, no clock, no network.
// The output directory is $MAKEFUN_OUTPUT_DIR when the harness sets it
// (the make.fun runner mounts the scored output there), falling back to
// $OUTPUT_DIR for local runs and then to /output. Reading the harness
// variable first matters: writing to a stale default when the runner
// points elsewhere would leave /output/entry.txt missing for the scorer.

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const MAX_CHARS = 199;
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.txt");
const linePath = join(dirname(fileURLToPath(import.meta.url)), "LINE.txt");

const raw = readFileSync(linePath, "utf8");
const line = raw.replace(/\r?\n$/, "");

if (line.length < 1 || line.length > MAX_CHARS) {
  throw new Error(`Entry must be 1-${MAX_CHARS} characters, got ${line.length}`);
}
if (line.trim() === "" || line.includes("\n") || line.includes("\r")) {
  throw new Error("Entry must be one non-blank line");
}
if (/[^\x00-\x7F]/.test(line)) {
  throw new Error("Entry must be ASCII-only so chars and bytes agree");
}

mkdirSync(outDir, { recursive: true });
const tmpPath = `${outPath}.tmp`;
writeFileSync(tmpPath, line, "utf8");
renameSync(tmpPath, outPath);

const written = readFileSync(outPath);
if (!written.equals(Buffer.from(line, "utf8"))) {
  throw new Error("Verification failed: entry.txt does not match LINE.txt");
}
console.log(`Wrote ${written.length}-byte entry to ${outPath}`);
