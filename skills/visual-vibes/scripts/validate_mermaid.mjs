#!/usr/bin/env node
/**
 * validate_mermaid.mjs — parse Mermaid source files and report syntax errors.
 *
 * Uses the `@mermaid-js/mermaid` parser if available (installed alongside the
 * mermaid CLI `mmdc`). Falls back to a lightweight structural check when the
 * parser cannot be imported, so it still gives useful signal offline.
 *
 * Usage:
 *   node validate_mermaid.mjs file1.mmd [file2.mmd ...]
 *   node validate_mermaid.mjs --dir path/to/mermaid
 * Exit code: 0 = all valid, 1 = at least one failed, 2 = usage error.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const args = process.argv.slice(2);
if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
  console.log("usage: node validate_mermaid.mjs <file.mmd ...> | --dir <dir>");
  process.exit(args.length === 0 ? 2 : 0);
}

function collect(paths) {
  const out = [];
  for (let i = 0; i < paths.length; i++) {
    if (paths[i] === "--dir") {
      const dir = paths[++i];
      const walk = (d) => {
        for (const e of readdirSync(d)) {
          const p = join(d, e);
          if (statSync(p).isDirectory()) walk(p);
          else if (extname(p) === ".mmd") out.push(p);
        }
      };
      walk(dir);
    } else {
      out.push(paths[i]);
    }
  }
  return out;
}

const VALID_HEADERS = [
  "graph", "flowchart", "sequenceDiagram", "classDiagram", "stateDiagram",
  "stateDiagram-v2", "erDiagram", "journey", "gantt", "pie", "timeline",
  "mindmap", "gitGraph", "C4Context", "C4Container", "C4Component",
  "C4Dynamic", "C4Deployment", "quadrantChart", "requirementDiagram",
  "sankey-beta", "block-beta", "architecture-beta", "xychart-beta",
];

function fallbackCheck(text) {
  const stripped = text
    .split("\n")
    .filter((l) => !l.trim().startsWith("%%"))
    .join("\n")
    .trim();
  if (!stripped) return "empty diagram";
  const firstTok = stripped.split(/\s|\n/)[0];
  if (!VALID_HEADERS.some((h) => stripped.startsWith(h)))
    return `unrecognized diagram header: '${firstTok}'`;
  // balanced brackets (rough)
  const pairs = { "(": ")", "[": "]", "{": "}" };
  const stack = [];
  for (const ch of stripped) {
    if (pairs[ch]) stack.push(pairs[ch]);
    else if (Object.values(pairs).includes(ch)) {
      if (stack.pop() !== ch) return "unbalanced brackets";
    }
  }
  if (stack.length) return "unbalanced brackets";
  return null;
}

async function getParser() {
  try {
    const mod = await import("mermaid");
    const mermaid = mod.default ?? mod;
    if (mermaid && typeof mermaid.parse === "function") {
      return async (text) => {
        await mermaid.parse(text);
      };
    }
  } catch { /* not installed globally as a lib */ }
  return null;
}

const files = collect(args);
const parser = await getParser();
const mode = parser ? "mermaid.parse" : "fallback structural check";
console.log(`=== validate_mermaid (${mode}) ===`);

let failed = 0;
for (const f of files) {
  let text;
  try {
    text = readFileSync(f, "utf8");
  } catch (e) {
    console.log(`  FAIL ${f}: cannot read (${e.message})`);
    failed++;
    continue;
  }
  try {
    if (parser) {
      await parser(text);
      console.log(`  OK   ${f}`);
    } else {
      const err = fallbackCheck(text);
      if (err) {
        console.log(`  FAIL ${f}: ${err}`);
        failed++;
      } else {
        console.log(`  OK   ${f} (fallback)`);
      }
    }
  } catch (e) {
    console.log(`  FAIL ${f}: ${e.message || e}`);
    failed++;
  }
}

console.log(`RESULT: ${failed === 0 ? "PASS" : "FAIL"} (${files.length - failed}/${files.length} ok)`);
process.exit(failed === 0 ? 0 : 1);
