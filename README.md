# jonasaw.no

Kildekoden til [jonasaw.no](https://jonasaw.no), siden til Wiger Software med Penna, Varde og leseplasser.no.

![Forsiden av jonasaw.no](offentlig/deling.png)

Siden er statisk og har ingen avhengigheter. Skjermbildene av appene er små demoer du kan bruke: dra i grafen i Penna, legg inn noe i Varde, eller se hva som er åpent på leseplasser.no.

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

## Hva ligger hvor

| | |
|---|---|
| `prosjekter.mjs` | Tekst, lenker, farger og bilder |
| `motiver.mjs` | Tegningene øverst på siden |
| `bygg.mjs` | Lager HTML-en og gir filene navn som kan mellomlagres |
| `offentlig/` | Stiler, skrifter, bilder og demoene |
| `kilder/` | Rådataene til landskapene |
| `verktoy/` | Lager landskap på nytt fra `kilder/` |

## Kilder

- Stedene og åpningstidene i demoen av leseplasser.no er hentet fra de samme byfilene som siden bruker.
- Skriftene Figtree, Nunito og STIX Two Text er lisensiert under SIL Open Font License.
