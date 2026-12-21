# Observations côtières NOAA

[Démonstration publique sur données observées](https://kvnbbg.github.io/kvnbbg/observations-cotieres/).

- Source : [NOAA CO-OPS](https://api.tidesandcurrents.noaa.gov/api/dev/), station La Jolla 9410230, produit `water_temperature`, °C, dates UTC du 15 et 16 novembre 2026.
- L’archive totalise 480 points. `noaa.json` conserve les dates, valeurs textuelles, indicateurs, métadonnées et les deux requêtes exactes. Seule la représentation en tableau est transformée. L’archive n’est pas synchronisée en direct afin de garder une preuve reproductible.
- La règle de la vitrine n’utilise pour la courbe que les nombres valides aux trois indicateurs à zéro. Les autres valeurs restent consultables ; les trous ne sont pas interpolés. Ce filtre n’est pas une certification NOAA.
- La séparation provenance / série / rendu est inspirée de [NASA Open MCT](https://github.com/nasa/openmct). Aucun code du projet, aucune commande ni dépendance opérationnelle n’a été repris.
- Ce parcours ne détecte pas les déchets marins : l’évaluation de classification sur MARIDA reste un travail distinct de Vision Week et n’est pas déployée ici.

Depuis la racine :

```bash
node --test showcases/site/observations-cotieres/series.test.mjs
python3 -m http.server 8765 --directory showcases/site --bind 127.0.0.1
```

Ouvrir `http://127.0.0.1:8765/observations-cotieres/`.
