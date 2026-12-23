// En liten utgave av tolkningen i Varde: finner dag, klokkeslett, emne og sted i en vanlig setning.
const DAGER = ['søndag', 'mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag'];
const MND = ['jan', 'feb', 'mar', 'apr', 'mai', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'des'];
export const pluss = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const nokkel = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const kl = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const F = '(?<![\\p{L}\\d])', E = '(?![\\p{L}\\d])';

export function tolk(tekst, idag, naa) {
  let s = ` ${tekst} `, dag = null, fra = null, til = null, emne = null, sted = null, m;
  const ta = (re, bruk) => { const t = s.match(new RegExp(re, 'iu')); if (t && bruk(t) !== false) s = s.replace(t[0], ' ¤ '); };
  const oppgave = /^\s*(husk( å)?|gjøremål|frist)(?=\s)/i.test(s);
  s = s.replace(/^\s*(husk( å)?|gjøremål)(?=\s)/i, ' ');

  let ukedag = false;
  ta(`${F}(?:på\\s+)?(i dag|i kveld|i overmorgen|i morgen)${E}`, t => { dag = pluss(idag, { 'i morgen': 1, 'i overmorgen': 2 }[t[1].toLowerCase()] ?? 0); });
  if (!dag) ta(`${F}(?:på\\s+|førstkommende\\s+)?(søndag|mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søn|man|tirs?|ons|tors?|fre|lør)${E}\\.?`, t => {
    const i = DAGER.findIndex(d => d.startsWith(t[1].toLowerCase()));
    dag = pluss(idag, (i - idag.getDay() + 7) % 7); ukedag = true;
  });
  if (!dag) ta(`${F}(?:den\\s+)?(\\d{1,2})\\.\\s?(?:(\\d{1,2})${E}\\.?|(jan|feb|mar|apr|mai|jun|jul|aug|sep|okt|nov|des)\\p{L}*)`, t => {
    const mnd = t[2] ? t[2] - 1 : MND.indexOf(t[3].toLowerCase());
    if (mnd > 11 || t[1] < 1 || t[1] > 31) return false;
    dag = new Date(idag.getFullYear(), mnd, +t[1]);
    if (dag < idag) dag = new Date(idag.getFullYear() + 1, mnd, +t[1]);
  });

  const min = (t, m) => +t < 24 && +(m ?? 0) < 60 ? t * 60 + +(m ?? 0) : null;
  ta(`${F}(?:kl\\.?\\s*|fra\\s+)?(\\d{1,2})(?:[:.](\\d{2}))?\\s*(?:-|–|til)\\s*(?:kl\\.?\\s*)?(\\d{1,2})(?:[:.](\\d{2}))?${E}`, t => {
    fra = min(t[1], t[2]); til = min(t[3], t[4]);
    if (fra === null || til === null) return fra = til = null, false;
  });
  if (fra === null) ta(`${F}kl\\.?\\s*(\\d{1,2})(?:[:.](\\d{2}))?${E}`, t => (fra = min(t[1], t[2])) !== null);
  if (fra === null) ta(`${F}(\\d{1,2})[:.](\\d{2})${E}`, t => (fra = min(t[1], t[2])) !== null);
  // «fredag 14»: et tall rett etter dagen er et klokkeslett.
  if (fra === null && dag) ta(`¤\\s+(\\d{1,2})${E}`, t => (fra = min(t[1])) !== null);
  if (fra !== null && til === null) ta(`${F}i\\s+(\\d+|en|to|tre)\\s+(timer?|min(?:utter)?)${E}`, t => { til = fra + ({ en: 1, to: 2, tre: 3 }[t[1].toLowerCase()] ?? +t[1]) * (/^t/i.test(t[2]) ? 60 : 1); });
  if (fra !== null) {
    if (til === null || til <= fra) til = fra + 60;
    if (!dag) dag = fra > naa ? idag : pluss(idag, 1);
    else if (ukedag && nokkel(dag) === nokkel(idag) && fra <= naa) dag = pluss(dag, 7);
  }

  ta(`${F}(\\p{L}{2,4}\\d{4})${E}`, t => { emne = t[1].toUpperCase(); });
  ta(`\\s(?:på|i)\\s+((?:\\p{Lu}|rom\\s|lesesal)[^¤,]*)(?=[\\s¤]*$)`, t => {
    if (!/^(\p{Lu}|rom\s|lesesal)/u.test(t[1])) return false;
    sted = t[1].trim();
  });

  let tittel = s.replace(/¤/g, ' ').replace(/\s+/g, ' ').trim().replace(/^[,.\s]+|[,\s]+$/g, '').replace(/\s+(på|i|kl|den)$/i, '');
  tittel = tittel ? tittel[0].toUpperCase() + tittel.slice(1) : emne ? 'Forelesning' : '';
  return { type: fra === null || oppgave ? 'gjoremal' : 'hendelse', tittel, dag, fra, til, emne, sted };
}
