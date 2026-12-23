// Alt innhold på jonasaw.no. Endre her, og kjør «node bygg.mjs».
//
// HOVEDPROSJEKTER får hver sin store del og et felt øverst på siden. To til fire ser best ut.
// FLERE PROSJEKTER vises som mindre felt nederst. Der er det plass til så mange du vil.
// Rekkefølgen her er rekkefølgen på siden.

export const meg = {
  navn: 'Jonas Andresen Wiger',
  intro: 'Jeg studerer datateknologi på NTNU, og lager apper og nettsider. Her er tre av dem.',
  epost: 'hei@jonasaw.no',
  github: 'https://github.com/JonasW04',
  linkedin: 'https://www.linkedin.com/in/jonas-wiger-30a0322b8/',
};

export const hovedprosjekter = [
  {
    id: 'penna',
    navn: 'Penna',
    kort: 'Notatapp for matte på iPad',
    tekst: 'Skriv matte for hånd, så gjør Penna formlene pene, tegner grafene og ser over utregningen. Håndskriften leses på iPaden, uten nett.',
    punkter: [
      'Viser hvor det kan ha gått galt, men fanger ikke alt',
      'Søker i håndskrift og PDF-er',
      'Notatene kan leses på iPhone',
    ],
    laget: 'Laget med Swift, SwiftUI, PencilKit og egne Core ML-modeller. Desember 2026.',
    lenker: [['Last ned Penna', 'https://apps.apple.com/no/app/penna-maths-notes/id6834843974']],
    merknad: 'Gratis i App Store',
    // Farger: bakgrunn, tekst, knapp, tekst på knapp
    farger: ['#f3eee3', '#22302c', '#1f7a68', '#ffffff'],
    skrift: '600 1em "STIX Two Text", Georgia, serif',
    motiv: 'integral',
    // visning: 'ipad' (ett bilde), 'telefoner' (to bilder) eller 'vindu' (ett bilde)
    visning: 'ipad',
    demo: ['penna', 'Dra i punktet på grafen, eller velg pennen og skriv.'],
    bilder: [['penna-ipad-1.webp', 1300, 1733, 'Penna på iPad med en likning, grafen til den og en utregning steg for steg']],
  },
  {
    id: 'varde',
    navn: 'Varde',
    kort: 'Kalender for studier og jobb',
    tekst: 'Jeg ville slippe å lete etter frister i Canvas, timeplanen i én app og vakter i en annen. Varde samler alt på ett sted, trening også.',
    punkter: [
      'Timeplaner fra 17 universiteter og høyskoler',
      'Henter frister fra Canvas og vakter fra Tidsbanken',
      'Skriv «øving IT2805 fredag 14», så havner det i kalenderen',
      'ChatGPT og Claude kan lese og endre kalenderen',
    ],
    laget: 'For iPhone og iPad. Laget med SwiftUI, Next.js, TypeScript og PostgreSQL. Desember 2026.',
    lenker: [['Last ned Varde', 'https://apps.apple.com/no/app/varde-studie-og-trening/id6843937912']],
    merknad: 'Gratis, valgfritt abonnement',
    farger: ['#fecccf', '#36203a', '#3c2339', '#ffffff'],
    skrift: '900 1em Nunito, system-ui, sans-serif',
    motiv: 'varde',
    visning: 'telefoner',
    // demo: [navn på filen i offentlig/demo, hint over demoen]. Uten demo vises bare bildene.
    demo: ['varde', 'Appen virker. Skriv noe nederst, eller trykk rundt.'],
    bilder: [
      ['varde-idag.webp', 846, 1838, 'Varde viser dagens vakt, forelesning og gjøremål'],
      ['varde-kalender.webp', 846, 1838, 'Ukeskalenderen i Varde'],
    ],
  },
  {
    id: 'smilefjeskartet',
    navn: 'Smilefjeskartet',
    kort: 'Mattilsynets smilefjes på kart',
    tekst: 'Et uoffisielt kart over Mattilsynets smilefjestilsyn. Søk opp et spisested og se hvordan det har gått, og hva to modeller tror om neste besøk.',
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
    demo: ['smil', 'Trykk på et fjes, dra i kartet eller søk opp kommunen din.'],
    bilder: [['smil-kart.webp', 1900, 1188, 'Kart over Norge med smilefjes som viser resultatene i hvert område']],
  },
];

// Mindre prosjekter vises som små kort under de store. Er lista tom, vises ikke seksjonen.
// { navn, tekst, laget, lenke, farger: ['#bakgrunn', '#tekst'], motiv }
export const flereProsjekter = [];
