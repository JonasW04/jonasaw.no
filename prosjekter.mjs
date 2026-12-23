// Alt innhold på jonasaw.no. Endre her, og kjør «node bygg.mjs».
//
// HOVEDPROSJEKTER får hver sin store del og et felt øverst på siden. To til fire ser best ut.
// FLERE PROSJEKTER vises som mindre felt nederst. Der er det plass til så mange du vil.
// Rekkefølgen her er rekkefølgen på siden.

export const meg = {
  navn: 'Jonas Andresen Wiger',
  intro: 'Jeg går andre året på datateknologi, en femårig master ved NTNU. Ved siden av lager jeg apper og nettjenester.',
  epost: 'hei@jonasaw.no',
  github: 'https://github.com/JonasW04',
  linkedin: 'https://www.linkedin.com/in/jonas-wiger-30a0322b8/',
};

export const hovedprosjekter = [
  {
    id: 'penna',
    navn: 'Penna',
    kort: 'Håndskrevet matte på iPad',
    tekst: 'En notatapp for matte. Du skriver for hånd, og Penna setter formlene pent, sjekker hvert steg og tegner grafen.',
    punkter: [
      'Leser håndskriften på iPaden, uten nett',
      'Sier fra når et steg i utregningen ikke stemmer',
      'Søker i håndskrift, formler og PDF-er',
    ],
    laget: 'Swift, SwiftUI, PencilKit og egne Core ML-modeller. I App Store siden desember 2026.',
    lenker: [['Last ned Penna', 'https://apps.apple.com/no/app/penna-maths-notes/id6834843974']],
    merknad: 'Gratis for iPad og iPhone',
    // Farger: bakgrunn, tekst, knapp, tekst på knapp
    farger: ['#f3eee3', '#22302c', '#1f7a68', '#ffffff'],
    skrift: '600 1em "STIX Two Text", Georgia, serif',
    motiv: 'integral',
    // visning: 'ipad' (ett bilde), 'telefoner' (to bilder) eller 'vindu' (ett bilde)
    visning: 'ipad',
    bilder: [['penna-ipad-1.webp', 1300, 1733, 'Penna på iPad med en likning, grafen til den og en utregning steg for steg']],
  },
  {
    id: 'varde',
    navn: 'Varde',
    kort: 'Hele studenthverdagen i én app',
    tekst: 'Timeplan, øvinger, jobbvakter og trening samlet. Det startet som en liste over mine egne øvinger.',
    punkter: [
      'Henter timeplanen fra 17 norske universiteter og høyskoler',
      'Forstår «øving IT2805 fredag 14» og legger det inn',
      'ChatGPT og Claude kan lese og endre kalenderen',
    ],
    laget: 'SwiftUI, Next.js, TypeScript, PostgreSQL og MCP. I App Store siden desember 2026.',
    lenker: [['Last ned Varde', 'https://apps.apple.com/no/app/varde-studie-og-trening/id6843937912']],
    merknad: 'Gratis for iPhone og iPad',
    farger: ['#fecccf', '#36203a', '#3c2339', '#ffffff'],
    skrift: '900 1em Nunito, system-ui, sans-serif',
    visning: 'telefoner',
    bilder: [
      ['varde-idag.webp', 846, 1838, 'Varde viser dagens vakt, forelesning og gjøremål'],
      ['varde-kalender.webp', 846, 1838, 'Ukeskalenderen i Varde'],
    ],
  },
  {
    id: 'smilefjeskartet',
    navn: 'Smilefjeskartet',
    kort: 'Alle smilefjestilsyn på ett kart',
    tekst: 'Alle Mattilsynets smilefjestilsyn på ett kart, med historikken til hvert sted. Nye data hentes hver morgen.',
    tall: [['45 000', 'tilsyn siden 2016'], ['8 700', 'serveringssteder']],
    laget: 'Next.js, TypeScript og MapLibre GL. To modeller anslår hvem som får besøk neste gang.',
    lenker: [
      ['Åpne kartet', 'https://smilefjeskartet.no'],
      ['Se kildekoden', 'https://github.com/JonasW04/smilefjeskart'],
    ],
    farger: ['#fff8ec', '#1e1631', '#ffb21e', '#1e1631'],
    feltfarge: '#1db56c',
    skrift: '900 1em Figtree, system-ui, sans-serif',
    motiv: 'smilefjes',
    visning: 'vindu',
    bilder: [['smil-kart.webp', 1900, 1188, 'Kart over Norge med smilefjes som viser resultatene i hvert område']],
  },
];

export const flereProsjekter = [
  {
    navn: 'Skoleveianalyse',
    tekst: 'Finner de farligste delene av skoleveiene til alle grunnskoler i Norge.',
    laget: 'Python, PostGIS og React',
    // skoleveier.no svarte ikke 23. desember 2026. Legg inn igjen når siden er oppe:
    // lenke: 'https://skoleveier.no',
    farger: ['#1466b8', '#ffffff'],
    motiv: 'gangfelt',
  },
  {
    navn: 'Country fare finder',
    tekst: 'Finner de billigste byene å fly inn til og ut fra i et land.',
    laget: 'TypeScript',
    lenke: 'https://github.com/JonasW04/country-fare-finder',
    farger: ['#bfe3f2', '#12303f'],
    motiv: 'flyrute',
  },
  {
    navn: 'Matte 3',
    tekst: 'Øvingsside for Matematikk 3 med gamle eksamensoppgaver sortert etter tema.',
    laget: 'TypeScript',
    lenke: 'https://github.com/JonasW04/Matte3',
    farger: ['#f6c445', '#2b2206'],
    motiv: 'nivaakurver',
  },
];
