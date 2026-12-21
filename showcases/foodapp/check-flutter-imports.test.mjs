import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { legacyImportLines, inspectDartSources } from "./check-flutter-imports.mjs";

test("points to the exact obsolete import line", () => {
  assert.deepEqual(legacyImportLines("void main() {}\r\nimport 'package:flutter_gen/gen_l10n/app_localizations.dart';"), [2]);
});

test("accepts app-source imports and ignores a commented example", () => {
  assert.deepEqual(legacyImportLines("import 'package:my_app/l10n/app_localizations.dart';\n// import 'package:flutter_gen/gen_l10n/app_localizations.dart';"), []);
});

test("scans nested Dart sources but ignores non-Dart files", async () => {
  const root = await mkdtemp(join(tmpdir(), "flutter-import-test-"));
  try {
    const child = join(root, "screens");
    await mkdir(child);
    await writeFile(join(child, "home.dart"), "import 'package:flutter_gen/gen_l10n/app_localizations.dart';\n");
    await writeFile(join(root, "notes.txt"), "import 'package:flutter_gen/gen_l10n/app_localizations.dart';\n");
    assert.deepEqual(await inspectDartSources(root), { checked: 1, findings: [{ file: join(child, "home.dart"), line: 1 }] });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
