# jonasaw.no

Kildekoden til [jonasaw.no](https://jonasaw.no), siden min med Penna, Varde og Smilefjeskartet.

![Forsiden av jonasaw.no](offentlig/deling.png)

Siden er statisk og har ingen avhengigheter. Skjermbildene av appene er små demoer du kan bruke: dra i grafen i Penna, legg inn noe i Varde, eller søk opp en kommune på kartet.

## Kjør den selv

Du trenger Node 20 eller nyere.

```sh
node bygg.mjs                          # bygger til dist/
python3 -m http.server 4173 -d dist    # åpne http://localhost:4173
node verktoy/tolk-test.mjs             # tester tolkningen av «øving IT2805 fredag 14»
```

## Legg til et prosjekt

Alt innhold ligger i `prosjekter.mjs`. Prosjekter i `hovedprosjekter` får hver sin store del, de i `flereProsjekter` vises som små kort. Flytt et prosjekt mellom listene for å løfte det fram eller tone det ned.

## Hva ligger hvor

| | |
|---|---|
| `prosjekter.mjs` | Tekst, lenker, farger og bilder |
| `motiver.mjs` | Tegningene øverst på siden |
| `bygg.mjs` | Lager HTML-en og gir filene navn som kan mellomlagres |
| `offentlig/` | Stiler, skrifter, bilder og demoene |
| `verktoy/` | Lager kartdata og landskap på nytt. Kildefilene deres følger ikke med i repoet |

## Kilder

- Tallene på kartet er Mattilsynets smilefjestilsyn, hentet via [Smilefjeskartet](https://github.com/JonasW04/smilefjeskart) og slått sammen per kommune.
- Kystlinjene er fra [Natural Earth](https://www.naturalearthdata.com).
- Skriftene Figtree, Nunito og STIX Two Text er lisensiert under SIL Open Font License.
