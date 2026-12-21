# Contrôle de mission des projets épinglés

Lecture seule, sans compte GitHub ni dépendance npm. Les six cibles sont fixes. Le script ne modifie aucun dépôt, n’ouvre pas d’issue et ne déploie rien.

```bash
node --test mission-control/preflight.test.mjs
node mission-control/preflight.mjs
```

**GO** signifie seulement que la carte publique contient le périmètre et le protocole de mission. **HOLD** signifie que ce contrôle n’a pas pu être établi. Rien ici ne prouve la disponibilité de l’application, la réussite de ses tests ou une autorisation de déployer.

**Budget du contrôle :** trois requêtes simultanées maximum ; un seul nouvel essai après une erreur réseau ou HTTP 502/503/504 ; aucun achat ni appel de modèle.

[Recherche appliquée Terre, océan et espace](recherche-terre-ocean-espace.md) : le problème réel, le lien scientifique et la prochaine vérification de chaque module.

## Garder un briefing quand la liaison tombe

Pendant que la liaison est disponible, enregistre le dernier relevé. Exécute ensuite le lecteur hors ligne avec Node, sans compte ni réseau :

```bash
node mission-control/preflight.mjs > releve.json
node mission-control/offline-briefing.mjs releve.json
```

Le lecteur affiche l’heure du relevé et les prochaines vérifications pour les six modules. Il signale les instantanés vieux de 24 h ou plus et refuse les données incomplètes ou datées dans le futur. Il ne présente jamais une ancienne observation comme un voyant actuel. Tu peux aussi exporter sa sortie dans un fichier texte.

## Planifier une sortie logicielle

Le [planificateur de Task Brick](https://github.com/Kvnbbg/senior-architecture-task-brick#plan-a-work-session-with-a-return-reserve) ordonne des tâches locales selon leurs dépendances, leur priorité et la réserve à préserver. C’est une API de simulation sans exécution. Le contrôle des pages et le calcul d’un plan ne sont pas des autorisations de lancer les opérations.

## Dernière lecture enregistrée

UTC : `2026-12-21T01:33:11.492Z`. [Mesures brutes](preflight-2026-12-21.json). Les quatre tests Node du script ont passé le même jour. Les résultats ci-dessous sont un instantané, pas des voyants en direct.

| Mission | Carte de départ | Prochaine vérification |
| --- | --- | --- |
| Portfolio | [GO](https://github.com/Kvnbbg/kvnbbg/blob/main/PROJECT_MAP.md) | Vérifier que le catalogue conduit aux preuves et aux projets. |
| Lecteur Showcase | [GO](https://github.com/Kvnbbg/lecteur-showcase/blob/main/PROJECT_MAP.md) | Reporter si le changement de taille du texte garde la même phrase sur mobile. |
| StreamSprout | [GO](https://github.com/Kvnbbg/StreamSprout/blob/main/PROJECT_MAP.md) | Observer et documenter le résultat réel du contrôle de démarrage local. |
| Task Brick | [GO](https://github.com/Kvnbbg/senior-architecture-task-brick/blob/main/PROJECT_MAP.md) | Vérifier le filtre de statut via un test HTTP sur le stockage isolé. |
| Vision Week | [GO](https://github.com/Kvnbbg/Vision-Week-Virtual-Exploration/blob/main/PROJECT_MAP.md) | Rejouer le démarrage local et noter la première étape non reproductible. |
| Scanner WordPress | [GO](https://github.com/Kvnbbg/wp-malware-scanner/blob/main/PROJECT_MAP.md) | Vérifier que la page publique explique le diagnostic local sans afficher de faux résultats. |

Le bilan hebdomadaire distingue les nouveaux résultats des tâches déjà proposées. Les questions et PR restent dans [le parcours de contribution](https://kvnbbg.github.io/kvnbbg/contribute/).
