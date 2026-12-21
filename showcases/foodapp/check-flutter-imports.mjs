import { readdir, readFile, lstat } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const retired = /^\s*(?:import|export)\s+['"]package:flutter_gen\/gen_l10n\//;

export function legacyImportLines(source) {
  return source.split(/\r?\n/).flatMap((line, index) => retired.test(line) ? [index + 1] : []);
}

export async function inspectDartSources(root) {
  const stat = await lstat(root);
  if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error("Provide a Dart source directory");
  const findings = [];
  let checked = 0;
  async function walk(dir) {
    for (const entry of (await readdir(dir, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
      const file = join(dir, entry.name);
      if (entry.isDirectory()) await walk(file);
      else if (entry.isFile() && entry.name.endsWith(".dart")) {
        checked += 1;
        for (const line of legacyImportLines(await readFile(file, "utf8"))) findings.push({ file, line });
      }
    }
  }
  await walk(root);
  if (!checked) throw new Error("No Dart files found in the source directory");
  return { checked, findings };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    if (!process.argv[2]) throw new Error("Usage: node check-flutter-imports.mjs path/to/lib");
    const { checked, findings } = await inspectDartSources(process.argv[2]);
    for (const { file, line } of findings) console.log(file + ":" + line + ": retired Flutter localization import");
    console.log("Checked " + checked + " Dart file(s); " + findings.length + " finding(s).");
    process.exitCode = findings.length ? 1 : 0;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
