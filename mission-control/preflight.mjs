import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

export const missions = Object.freeze([
  [
    "kvnbbg",
    "Portfolio",
    "Vérifier que le catalogue conduit aux preuves et aux projets."
  ],
  [
    "lecteur-showcase",
    "Lecteur Showcase",
    "Reporter si le changement de taille du texte garde la même phrase sur mobile."
  ],
  [
    "StreamSprout",
    "StreamSprout",
    "Observer et documenter le résultat réel du contrôle de démarrage local."
  ],
  [
    "senior-architecture-task-brick",
    "Task Brick",
    "Vérifier le filtre de statut via un test HTTP sur le stockage isolé."
  ],
  [
    "Vision-Week-Virtual-Exploration",
    "Vision Week",
    "Rejouer le démarrage local et noter la première étape non reproductible."
  ],
  [
    "wp-malware-scanner",
    "Scanner WordPress",
    "Vérifier que la page publique explique le diagnostic local sans afficher de faux résultats."
  ]
].map(Object.freeze));
const marker = "Mission brief: go, hold or return";
const transient = new Set([502, 503, 504]);

export async function inspectMission([repo, label, next], fetcher = fetch) {
  const page = "https://raw.githubusercontent.com/Kvnbbg/" + repo + "/main/PROJECT_MAP.md";
  let response;
  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        response = await fetcher(page, { signal: AbortSignal.timeout(10000), redirect: "error" });
        if (!transient.has(response.status)) break;
      } catch (error) {
        if (attempt === 1) throw error;
      }
    }
    if (!response) throw new Error("No response");
    if (!response.ok) return { repo, label, state: "HOLD", detail: "HTTP " + response.status, page, next };
    const source = await response.text();
    const available = source.includes(marker) && source.includes("## What stays out of scope");
    return { repo, label, state: available ? "GO" : "HOLD", detail: available ? "Mission brief and scope boundary verified" : "Mission brief or scope boundary missing", page, next };
  } catch {
    return { repo, label, state: "HOLD", detail: "Public check unavailable", page, next };
  }
}

export async function preflight(fetcher = fetch) {
  const readings = [];
  for (let i = 0; i < missions.length; i += 3) {
    readings.push(...await Promise.all(missions.slice(i, i + 3).map((mission) => inspectMission(mission, fetcher))));
  }
  return { checkedAt: new Date().toISOString(), scope: "Public documentation only; not application uptime, tests, or authorization to deploy", readings };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const result = await preflight();
  process.stdout.write(JSON.stringify(result, null, 2) + "\n");
  process.exitCode = result.readings.every((item) => item.state === "GO") ? 0 : 1;
}
