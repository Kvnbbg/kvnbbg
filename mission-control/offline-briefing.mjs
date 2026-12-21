import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { missions } from "./preflight.mjs";

const day = 24 * 60 * 60 * 1000;

export function briefing(snapshot, now = Date.now()) {
  const checkedAt = snapshot?.checkedAt;
  const timestamp = typeof checkedAt === "string" ? Date.parse(checkedAt) : NaN;
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString() !== checkedAt || timestamp > now) {
    throw new Error("Horodatage invalide ou dans le futur.");
  }
  const ids = new Set(missions.map(([id]) => id));
  const records = new Map();
  if (!Array.isArray(snapshot.readings) || snapshot.readings.length !== ids.size) {
    throw new Error("Instantané incomplet.");
  }
  for (const row of snapshot.readings) {
    if (!ids.has(row?.repo) || records.has(row.repo) || !["GO", "HOLD"].includes(row.state)) {
      throw new Error("Module absent, en double ou état inconnu.");
    }
    records.set(row.repo, row.state);
  }
  const stale = now - timestamp >= day;
  return [
    "Briefing hors ligne · six modules",
    "Dernière observation : " + checkedAt,
    stale ? "PÉRIMÉ (24 h ou plus) · refaire le contrôle dès le retour de la liaison" : "HISTORIQUE · pas de contrôle en direct",
    "Périmètre : cartes publiques uniquement. Disponibilité des applications inconnue.",
    "",
    ...missions.flatMap(([id, label, next]) => [
      label + " : " + (records.get(id) === "GO" ? "carte vérifiée lors du relevé" : "carte non vérifiée lors du relevé"),
      "  À la reprise : " + next
    ]),
    ""
  ].join("\n");
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    if (process.argv.length !== 3) throw new Error("Usage : node offline-briefing.mjs chemin/vers/releve.json");
    const snapshot = JSON.parse(await readFile(process.argv[2], "utf8"));
    process.stdout.write(briefing(snapshot));
  } catch (error) {
    process.stderr.write("Briefing indisponible : " + error.message + "\n");
    process.exitCode = 1;
  }
}
