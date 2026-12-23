// Alt innhold på jonasaw.no. Endre her, og kjør «node bygg.mjs».
//
// HOVEDPROSJEKTER får hver sin store del og et felt øverst på siden. To til fire ser best ut.
// FLERE PROSJEKTER vises som mindre felt nederst. Der er det plass til så mange du vil.
// Rekkefølgen her er rekkefølgen på siden.

export const meg = {
  navn: 'Jonas Andresen Wiger',
  intro: 'Jeg går andre året på femårig master i datateknologi ved NTNU i Trondheim. Her ligger det jeg lager ved siden av studiene.',
  epost: 'hei@jonasaw.no',
  github: 'https://github.com/JonasW04',
  linkedin: 'https://www.linkedin.com/in/jonas-wiger-30a0322b8/',
};

export const hovedprosjekter = [
  {
    id: 'penna',
    navn: 'Penna',
    kort: 'Notatapp for matte på iPad',
    tekst: 'En notatapp for matte på iPad, med leseversjon på iPhone. Du skriver for hånd, så gjør appen formlene om til pen sats og tegner grafer av likninger.',
    punkter: [
      'Håndskriften leses lokalt på iPaden, uten nett',
      'Sjekker utregninger og markerer mulige feil, men kan overse noe',
      'Du kan søke i håndskrift, formler og PDF-er',
    ],
    laget: 'Jeg har skrevet appen i Swift og SwiftUI, med PencilKit og egne Core ML-modeller. Ute siden desember 2026.',
    lenker: [['Last ned Penna', 'https://apps.apple.com/no/app/penna-maths-notes/id6834843974']],
    merknad: 'Gratis i App Store',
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
    kort: 'Kalender for studier og jobb',
    tekst: 'Kalenderen begynte som en oversikt over øvinger, fordi jeg ville slippe å lete etter frister i Canvas, timeplan i én app og vakter i en annen. Nå er trening med også.',
    punkter: [
      'Timeplan fra 17 læresteder, Canvas-frister og Tidsbanken-vakter',
      'Skriv «øving IT2805 fredag 14», så legger appen det inn',
      'ChatGPT og Claude kan lese og endre kalenderen via MCP',
    ],
    laget: 'App for iPhone og iPad, laget med SwiftUI, Next.js, TypeScript, PostgreSQL og MCP. Kom i App Store i desember 2026.',
    lenker: [['Last ned Varde', 'https://apps.apple.com/no/app/varde-studie-og-trening/id6843937912']],
    merknad: 'Gratis, valgfritt abonnement',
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
    kort: 'Mattilsynets tilsyn siden 2016',
    tekst: 'Et uoffisielt kart over Mattilsynets smilefjestilsyn, med historikk for hvert serveringssted. To modeller anslår hvilke som får besøk snart og hvordan det går.',
    tall: [['45 000', 'tilsyn siden 2016'], ['8 700', 'serveringssteder']],
    laget: 'Oppdateres hver morgen. Laget med Next.js, TypeScript og MapLibre GL. Åpen kildekode.',
    lenker: [
      ['Åpne kartet', 'https://smilefjeskartet.no'],
      ['Koden på GitHub', 'https://github.com/JonasW04/smilefjeskart'],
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
    tekst: 'Bruker åpne data til å finne de farligste delene av skoleveiene til norske grunnskoler.',
    laget: 'Python, PostGIS og React',
    // skoleveier.no svarte ikke 23. desember 2026. Legg inn igjen når siden er oppe:
    // lenke: 'https://skoleveier.no',
    farger: ['#1466b8', '#ffffff'],
    motiv: 'gangfelt',
  },
  {
    navn: 'Country fare finder',
    tekst: 'Oppgi flyplass, land og periode, så får du billigste kombinasjon av inn- og utreiseby.',
    laget: 'TypeScript',
    lenke: 'https://github.com/JonasW04/country-fare-finder',
    farger: ['#bfe3f2', '#12303f'],
    motiv: 'flyrute',
  },
  {
    navn: 'Matte 3',
    tekst: 'Øvingsside jeg laget til Matematikk 3 ved NTNU, med gamle eksamensoppgaver sortert etter tema.',
    laget: 'TypeScript',
    lenke: 'https://github.com/JonasW04/Matte3',
    farger: ['#f6c445', '#2b2206'],
    motiv: 'nivaakurver',
  },
];
