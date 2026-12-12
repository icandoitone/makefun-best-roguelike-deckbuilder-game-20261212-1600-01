// Lanternfall — make.fun entry hand-in program.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with the kit's buildDossier library.
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = import.meta.dirname;
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(out, { recursive: true });
cpSync(join(root, "game"), join(out, "game"), { recursive: true });
cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });

// Dossier text cap from the contest rules: 163,840 UTF-8 bytes (160 KiB).
const dossier = buildDossier(root, { text_max_bytes: 163840 });
writeFileSync(join(out, "dossier.json"), dossier);
console.log(`Lanternfall: game + screenshots copied, dossier.json (${dossier.length} bytes) written to ${out}`);
