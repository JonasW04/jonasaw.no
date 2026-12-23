// Alt innhold på jonasaw.no. Endre her, og kjør «node bygg.mjs».
//
// HOVEDPROSJEKTER får hver sin store del og et felt øverst på siden. To til fire ser best ut.
// FLERE PROSJEKTER vises som mindre felt nederst. Der er det plass til så mange du vil.
// Rekkefølgen her er rekkefølgen på siden.

export const meg = {
  navn: 'Jonas Andresen Wiger',
  intro: 'Noen ganger er det raskere å lage en app enn å bare leve med problemet. Sjelden, egentlig, men her er resultatet. Andre året på datateknologi ved NTNU.',
  epost: 'hei@jonasaw.no',
  github: 'https://github.com/JonasW04',
  linkedin: 'https://www.linkedin.com/in/jonas-wiger-30a0322b8/',
};

export const hovedprosjekter = [
  {
    id: 'penna',
    navn: 'Penna',
    kort: 'iPad-notater som skjønner matte',
    tekst: 'Papir er supert for matte, helt til du vil søke i det eller finne ut hvor du regnet feil. Penna er en notatapp på iPad som leser håndskriften, gjør formlene pene og tegner grafene.',
    punkter: [
      'Håndskriften leses lokalt på iPaden, helt uten nett',
      'Markerer mulige feil steg for steg, men kan overse noe',
      'Søker i både kråkete håndskrift og PDF-er',
    ],
    laget: 'Med leseversjon på iPhone. Skrevet i Swift og SwiftUI med PencilKit og egne Core ML-modeller. Ute siden desember 2026.',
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
    kort: 'Én kalender i stedet for tre',
    tekst: '«Kan du ta vakta på torsdag» burde ikke kreve at du sjekker tre steder først. Varde samler timeplan, øvingsfrister, jobbvakter og trening i én kalender. Startet som min egen øvingsoversikt.',
    punkter: [
      'Timeplan fra 17 læresteder, Canvas-frister og Tidsbanken-vakter',
      'Skriv «øving IT2805 fredag 14» i stedet for å fylle ut skjema',
      'ChatGPT og Claude kan lese og endre uka direkte via MCP',
    ],
    laget: 'Til iPhone og iPad. Bygget med SwiftUI, Next.js, TypeScript, PostgreSQL og MCP. Ute siden desember 2026.',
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
    kort: 'Kjøkkenhistorikken før du bestiller',
    tekst: 'Smilefjeset i vinduet viser hvordan det gikk sist. Dette uoffisielle kartet samler Mattilsynets smilefjestilsyn med historikk per serveringssted, pluss to modeller som anslår neste besøk og hvordan det går.',
    punkter: [
      '85 % av ordinære tilsyn gir smil, 14 % strekmunn, 1 % sur munn',
      'Oppdateres hver morgen med ferske tall fra Mattilsynet',
    ],
    tall: [['45 000', 'tilsyn siden 2016'], ['8 700', 'steder å sjekke']],
    laget: 'Bygget med Next.js, TypeScript og MapLibre GL. Åpen kildekode.',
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
    tekst: 'Peker ut de farligste strekningene på vei til norske grunnskoler, basert på åpne data fremfor synsing.',
    laget: 'Python, PostGIS og React',
    // skoleveier.no svarte ikke 23. desember 2026. Legg inn igjen når siden er oppe:
    // lenke: 'https://skoleveier.no',
    farger: ['#1466b8', '#ffffff'],
    motiv: 'gangfelt',
  },
];
