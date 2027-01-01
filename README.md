# jonasaw.no

Kildekoden til [jonasaw.no](https://jonasaw.no), siden til Wiger Software med Penna, Varde og leseplasser.no.

![Forsiden av jonasaw.no](offentlig/deling.png)

Siden er statisk og har ingen avhengigheter. Skjermbildene av appene er små demoer du kan bruke: dra i grafen i Penna, legg inn noe i Varde, eller snu en by i 3D og dra i klokka for å se hva som er åpent på leseplasser.no.

## Kjør den selv

Du trenger Node 20 eller nyere.

```sh
node bygg.mjs                          # bygger til dist/
python3 -m http.server 4173 -d dist    # åpne http://localhost:4173
node verktoy/tolk-test.mjs             # tester tolkningen av «øving IT2805 fredag 14»
```

## Legg til et prosjekt

Alt innhold ligger i `prosjekter.mjs`. Prosjekter i `hovedprosjekter` får hver sin store del, de i `flereProsjekter` vises som små kort. Flytt et prosjekt mellom listene for å løfte det fram eller tone det ned.

## Publisering

Vercel bygger og publiserer siden når noe pushes til `main`. Andre grener får sin egen forhåndsvisning.

## Lag landskapene på nytt

Dette trengs bare hvis kildene endrer seg. Resultatet havner i `offentlig/demo/` og legges i repoet.

```sh
npm install --prefix .tmp playwright-core
node verktoy/landskap.mjs "$PWD/.tmp"    # landskapene, trenger Chrome og cwebp
```

## Lag 3D-byene på nytt

Trengs når husene, utsnittet eller plasseringen av lesestedene skal oppdateres. Resultatet havner i `offentlig/demo/by/`, og plasseringene i `leseplasser.json`.

```sh
python3 -m venv .tmp/py && .tmp/py/bin/pip install pyarrow shapely numpy pillow urllib3 certifi mapbox_earcut
.tmp/py/bin/python verktoy/bykart.py ../leseplasser    # trenger leseplasser-repoet ved siden av
node bygg.mjs && python3 -m http.server 4173 -d dist & # bildene i byvelgeren tas av demoen selv
node verktoy/bybilder.mjs "$PWD/.tmp"                  # trenger Chrome og playwright-core
```

## Hva ligger hvor

| | |
|---|---|
| `prosjekter.mjs` | Tekst, lenker, farger og bilder |
| `motiver.mjs` | Tegningene øverst på siden |
| `bygg.mjs` | Lager HTML-en og gir filene navn som kan mellomlagres |
| `offentlig/` | Stiler, skrifter, bilder og demoene |
| `kilder/` | Rådataene til landskapene |
| `verktoy/` | Lager landskapene og 3D-byene på nytt |

## Kilder

- Stedene og åpningstidene i demoen av leseplasser.no er hentet fra de samme byfilene som siden bruker.
- Husene, veiene, vannet og trærne i 3D-byene er fra [Overture Maps](https://overturemaps.org), som bygger på © [OpenStreetMap](https://www.openstreetmap.org/copyright)-bidragsyterne (ODbL). Høydene er Mapzens terrengfliser med data fra Kartverket. Hvilke vinduer som lyser, er tilfeldig.
- Hvor fullt det er i demoen, er oppdiktet og merket som eksempeltall. Tallene lages av `belegg` i `offentlig/demo/lese.js`.
- Skriftene Figtree, Nunito og STIX Two Text er lisensiert under SIL Open Font License.
