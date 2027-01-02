// Alt innhold på jonasaw.no. Endre her, og kjør «node bygg.mjs».
//
// HOVEDPROSJEKTER får hver sin store del og et felt øverst på siden. To til fire ser best ut.
// FLERE PROSJEKTER vises som mindre felt nederst. Der er det plass til så mange du vil.
// Rekkefølgen her er rekkefølgen på siden.

export const meg = {
  // Overskriften, fanen og det som vises i søk og når siden deles. «navn» er selskapet, og brukes i strukturerte data.
  overskrift: 'Jonas Andresen Wiger',
  navn: 'Wiger Software',
  intro: 'Lager apper og nettsider. Her er tre av dem.',
  epost: 'hei@jonasaw.no',
  // Står nederst på siden. Foretaket er et ENK og ikke MVA-registrert, så ikke skriv AS eller MVA.
  foretak: 'Wiger Software, enkeltpersonforetak. Org.nr. 939 188 983, ikke mva-registrert. Prinsens Gate 61, 7011 Trondheim.',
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
    tekst: 'Slipp å lete etter frister i Canvas, timeplanen i én app og vakter i en annen. Varde samler alt på ett sted, trening også.',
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
    id: 'leseplasser',
    navn: 'leseplasser.no',
    kort: 'Finn et sted å lese',
    tekst: 'Lesesaler, biblioteker og kafeer i 53 studiebyer. Se hva som er åpent, hvem som slipper inn, og hvor fullt det er der vi har tall.',
    tall: [['857', 'steder'], ['53', 'byer']],
    laget: 'Startet i Trondheim. Laget med Next.js, TypeScript og MapLibre GL.',
    lenker: [['Åpne leseplasser.no', 'https://leseplasser.no']],
    farger: ['#f5f4ef', '#1d2433', '#1d2433', '#ffffff'],
    feltfarge: '#dcecc8',
    skrift: '800 1em Figtree, system-ui, sans-serif',
    motiv: 'leseplasser',
    visning: 'vindu',
    demo: ['lese', 'Dra i klokka og se stedene fylles opp. Trykk på et sted for å fly dit.'],
    bilder: [['leseplasser.png', 1200, 900, 'Liste over leseplasser i Trondheim med åpningstid og adgang']],
  },
];

// Mindre prosjekter vises som små kort under de store. Er lista tom, vises ikke seksjonen.
// { navn, tekst, laget, lenke, farger: ['#bakgrunn', '#tekst'], motiv }
export const flereProsjekter = [];
