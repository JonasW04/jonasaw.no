// En liten utgave av leseplasser.no: ekte steder og åpningstider i de seks største byene, med byene i 3D (by3d.js).
import { hentBy, lagScene, solen } from './by3d.js';
import { velger } from './velger.js';
// Midten av hver bymodell (samme som i verktoy/bykart.py) og hvor kameraet står når byen åpnes.
export const SENTRUM = {
  trondheim: { lat: 63.4245, lon: 10.3975, x: 130, y: -30, avstand: 2850, retning: .3, tilt: .60 },
  oslo: { lat: 59.9175, lon: 10.74, x: 0, y: -350, avstand: 2850, retning: -.25, tilt: .60 },
  bergen: { lat: 60.389, lon: 5.329, x: 0, y: 150, avstand: 2850, retning: .45, tilt: .54 },
  stavanger: { lat: 58.97, lon: 5.733, x: 0, y: 50, avstand: 2850, retning: .2, tilt: .60 },
  kristiansand: { lat: 58.149, lon: 7.999, x: -150, y: -150, avstand: 2850, retning: -.5, tilt: .60 },
  tromso: { lat: 69.652, lon: 18.956, x: 480, y: 0, avstand: 2950, retning: 1.15, tilt: .54 },
};
const DAGER = ['man', 'tir', 'ons', 'tor', 'fre', 'lør', 'søn'], DAGNAVN = ['mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag', 'søndag'];
const TYPER = [['alle', 'Alle'], ['bibliotek', 'Bibliotek'], ['lesesal', 'Lesesal'], ['kafe', 'Kafé']];
const KRAV = { ntnu: 'NTNU-kort', bi: 'BI-kort', dmmh: 'DMMH-kort', sonans: 'Sonans-kort', thyf: 'kort fra fagskolen', olav: 'St. Olavs-kort', laan: 'lånekort med meråpentavtale', uio: 'UiO-kort', oslomet: 'OsloMet-kort', kristiania: 'Kristiania-kort', uib: 'UiB-kort', hvl: 'HVL-kort', nhh: 'NHH-kort', nla: 'NLA-kort', uis: 'UiS-kort', vid: 'VID-kort', uia: 'UiA-kort', ansgar: 'Ansgar-kort', noroff: 'Noroff-kort', uit: 'UiT-kort', fagskole: 'kort fra fagskolen', sykehus: 'adgangskort til sykehuset', mf: 'MF-kort', nih: 'NIH-kort', nmh: 'NMH-kort', khio: 'KHiO-kort', phs: 'PHS-kort', fhs: 'FHS-kort', hlt: 'HLT-kort', fjellhaug: 'Fjellhaug-kort', onh: 'ONH-kort', student: 'studentbevis' };
const DOGN = 1440, TYPE = { bibliotek: 'Bibliotek', lesesal: 'Lesesal', campus: 'Lesested på campus', kafe: 'Kafé', annet: 'Annet lesested' };
const oslo = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Oslo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const enkel = s => s.toLowerCase().replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/å/g, 'a').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const esc = s => String(s).replace(/[&<>"]/g, t => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[t]);
const krav = k => KRAV[k] ?? `${k}-kort`;
const kravTekst = liste => liste.length ? `krever ${liste.length > 1 ? `${liste.slice(0, -1).map(krav).join(', ')} eller ${krav(liste.at(-1))}` : krav(liste[0])}` : '';

function iOslo(ms = Date.now()) {
  const p = Object.fromEntries(oslo.formatToParts(ms).map(d => [d.type, d.value]));
  return { dato: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
}
const flyttDato = (dato, dager) => new Date(Date.parse(dato + 'T00:00:00Z') + dager * 864e5).toISOString().slice(0, 10);
const ukedag = dato => (new Date(dato + 'T00:00:00Z').getUTCDay() + 6) % 7;
function klokke(tekst) {
  const m = /^(\d{1,2})(?:\.(\d{2}))?$/.exec(tekst.trim());
  if (!m) throw new Error(tekst);
  return +m[1] * 60 + +(m[2] ?? 0);
}
function dagliste(tekst) {
  const [a, b] = tekst.split('-').map(d => DAGER.indexOf(d));
  return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
}
const lest = new Map();
function lesTider(tekst) {
  const ferdig = lest.get(tekst); if (ferdig) return ferdig;
  const uke = DAGER.map(() => []);
  for (const del of tekst.split(';').map(d => d.trim()).filter(Boolean)) {
    const m = /^([a-zæøå]{3}(?:-[a-zæøå]{3})?)\s+(.+)$/.exec(del);
    const dager = m ? dagliste(m[1]) : DAGER.map((_, i) => i);
    for (const periode of (m ? m[2] : del).split(',')) {
      const [fra, til] = periode.split('-'), a = klokke(fra), b = klokke(til);
      for (const d of dager) uke[d].push([a, b <= a ? b + DOGN : b]);
    }
  }
  return lest.set(tekst, uke), uke;
}
const tiderFor = (sted, dato) => sted.unntak?.find(u => u.fra <= dato && dato <= u.til)?.tider ?? sted.tider;
// Hvem en åpningstid gjelder for. Nøkkelen gjør at svarene kan huskes mens klokka går.
const ALLE = Object.assign(a => a === 'alle', { nokkel: 'alle' }), NOEN = Object.assign(() => true, { nokkel: '*' });
const medKort = kort => Object.assign(a => a === 'alle' || kort.has(a), { nokkel: `+${[...kort]}` }), bareMed = k => Object.assign(a => a === k, { nokkel: `=${k}` });
const husket = new WeakMap();
function husk(sted, nokkel, lag) { let m = husket.get(sted); if (!m) husket.set(sted, m = new Map()); if (!m.has(nokkel)) m.set(nokkel, lag()); return m.get(nokkel); }
const perioder = (sted, dato, passer) => husk(sted, `${dato}${passer.nokkel}`, () => finnPerioder(sted, dato, passer));
function finnPerioder(sted, dato, passer) {
  const alle = [];
  for (let d = -1; d <= 2; d++) {
    const dag = flyttDato(dato, d);
    for (const [adgang, tekst] of Object.entries(tiderFor(sted, dag) ?? {}))
      if (passer(adgang)) for (const [a, b] of lesTider(tekst)[ukedag(dag)]) alle.push([a + d * DOGN, b + d * DOGN]);
  }
  alle.sort((x, y) => x[0] - y[0]);
  const samlet = [];
  for (const p of alle) {
    const siste = samlet.at(-1);
    if (siste && p[0] <= siste[1]) siste[1] = Math.max(siste[1], p[1]); else samlet.push([...p]);
  }
  return samlet;
}
const treff = (p, min) => p.find(([a, b]) => a <= min && min < b);
function nesteApning(sted, o, passer) {
  const starter = husk(sted, `neste${o.dato}${passer.nokkel}`, () => Array.from({ length: 15 }, (_, d) => {
    const dag = flyttDato(o.dato, d);
    return Object.entries(tiderFor(sted, dag) ?? {}).filter(([a]) => passer(a)).flatMap(([, t]) => lesTider(t)[ukedag(dag)].map(([a]) => a + d * DOGN));
  }).flat().sort((x, y) => x - y));
  return starter.find(a => a > o.min) ?? null;
}
const kl = min => { const m = ((min % DOGN) + DOGN) % DOGN; return min === DOGN ? '24.00' : `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`; };
const klKort = min => { const t = min === DOGN ? 24 : Math.floor((min % DOGN) / 60), m = min % 60; return m ? `${t}.${String(m).padStart(2, '0')}` : String(t); };
function narApner(min, o) {
  const dager = Math.floor(min / 1440), t = klKort(min % 1440);
  return dager === 0 ? `kl. ${t}` : dager === 1 ? `i morgen kl. ${t}` : `${DAGNAVN[ukedag(flyttDato(o.dato, dager))]} kl. ${t}`;
}

function apentVed(sted, o, kort) {
  const ved = p => treff(p, o.min), meg = medKort(kort);
  const mine = perioder(sted, o.dato, meg);
  const naa = ved(mine), alle = ved(perioder(sted, o.dato, ALLE)), alt = ved(perioder(sted, o.dato, NOEN));
  const krever = [...new Set([...Object.keys(tiderFor(sted, o.dato) ?? {}), ...Object.keys(tiderFor(sted, flyttDato(o.dato, -1)) ?? {})])]
    .filter(a => a !== 'alle' && ved(perioder(sted, o.dato, bareMed(a))));
  return {
    apent: !!alt, inn: !!naa, til: naa ? naa[1] : 0, belegg: sted.tidUkjent ? 0 : belegg(sted, o.min, naa), dognapent: !!naa && naa[1] - naa[0] >= 3 * DOGN,
    forAlle: !!alle, alleTil: alle ? alle[1] : 0, krever,
    apner: naa ? null : (mine.find(([a]) => a > o.min && a < DOGN)?.[0] ?? null),
    nesteForDeg: naa ? null : nesteApning(sted, o, meg),
    nesteForNoen: alt ? null : nesteApning(sted, o, NOEN),
    notat: sted.unntak?.find(u => u.fra <= o.dato && o.dato <= u.til)?.notat,
  };
}

function statusTekst(sted, a, o) {
  if (sted.tidUkjent) return 'Åpningstid ikke bekreftet';
  if (sted.anbefaltLesetid) return a.inn ? `Anbefalt for lesing til ${kl(a.til)}` : 'Utenfor anbefalt lesetid';
  if (!a.apent) {
    if (a.nesteForDeg !== null) return `Stengt · åpner ${narApner(a.nesteForDeg, o)}`;
    if (a.nesteForNoen !== null) return `Stengt for deg · åpner ${narApner(a.nesteForNoen, o)} med annet kort`;
    return 'Stengt';
  }
  if (a.forAlle && !(a.inn && a.til > a.alleTil)) return sted.adgangUsikker ? `Åpent til ${kl(a.alleTil)} · adgang ikke bekreftet` : a.dognapent ? 'Døgnåpent for alle' : `Åpent for alle til ${kl(a.alleTil)}`;
  if (a.forAlle) return `Åpent for alle til ${kl(a.alleTil)}, og for deg ${a.dognapent ? 'hele døgnet' : `til ${kl(a.til)}`}`;
  return a.inn ? `${a.dognapent ? 'Døgnåpent' : `Åpent til ${kl(a.til)}`} · ${kravTekst(a.krever)}` : `Åpent nå · ${kravTekst(a.krever)}`;
}
function hoyre(sted, a, o) {
  if (sted.tidUkjent) return 'tid ukjent';
  if (sted.anbefaltLesetid) return a.inn ? `les til ${kl(a.til)}` : a.apner !== null ? `les fra ${kl(a.apner)}` : 'utenfor lesetid';
  if (!a.inn) return a.nesteForDeg !== null ? `åpner ${narApner(a.nesteForDeg, o)}` : a.apent || a.nesteForNoen !== null ? 'annet kort' : 'stengt';
  return a.dognapent ? 'døgnåpent' : `til ${kl(a.til)}`;
}
const gruppe = (sted, a) => sted.tidUkjent ? 3 : a.inn ? 0 : a.apent ? 1 : 2;

// Grønt, gult og rødt betyr hvor fullt det er, som på leseplasser.no.
const TONER = { kort: [.60, .64, .74, .3], stengt: [.66, .67, .70, .3], ukjent: [.66, .67, .70, .3] }, TRINN = [[.10, .63, .38], [.96, .72, .16], [.86, .29, .21]];
const tone = n => { const t = Math.min(1.999, Math.max(0, (n - .35) / .27)), i = Math.floor(t); return TRINN[i].map((v, k) => v + (TRINN[i + 1][k] - v) * (t - i)); };
const css = n => `--n:${n.toFixed(3)};--t:rgb(${tone(n).map(v => Math.round(v * 255)).join(' ')})`;
/** Oppdiktet belegg, 0 til 1, så demoen kan vise hvordan stedene fylles opp. Hvert sted får sin egen, faste døgnrytme. */
const TOPPER = { bibliotek: [[11, 2.1, .68], [14.3, 2, .66], [18.5, 2, .48]], kafe: [[12.2, 1.6, .72], [15.5, 1.8, .62], [19, 1.8, .34]], annet: [[11.5, 2.2, .66], [14.5, 2.2, .62], [18.8, 2.4, .62]] };
function belegg(sted, min, periode) {
  if (!periode) return 0;
  let h = 7; for (const t of sted.id) h = (h * 31 + t.charCodeAt(0)) % 9973; const a = h / 9973, b = h * 7 % 101 / 101, time = min / 60 + (b - .5) * 1.8;
  const sum = (TOPPER[sted.type] ?? TOPPER.annet).reduce((s, [midt, bredde, hoyde]) => s + hoyde * Math.exp(-(((time - midt) / bredde) ** 2)), .05);
  return Math.min(.99, sum * (.55 + .62 * a)) * Math.min(1, (min - periode[0] + 8) / 70) * Math.min(1, (periode[1] - min + 12) / 50);
}
const fullt = n => n >= .85 ? 'Nesten fullt' : n >= .55 ? 'Begynner å bli fullt' : 'God plass';
const prosent = n => `${Math.round(n * 100)} %`;
const tilstand = (sted, a) => sted.tidUkjent ? 'ukjent' : a.inn ? 'apen' : a.apent ? 'kort' : 'stengt';
const antallApne = (by, kort, o) => by.steder.filter(s => !s.tidUkjent && treff(perioder(s, o.dato, medKort(kort)), o.min)).length;
const steder = n => `${n} ${n === 1 ? 'sted' : 'steder'}`;
const tiderTekst = t => esc(t).split(';').map(d => d.trim().replace(/-/g, '–').replace(/,(?=\S)/g, ', ')).join('<br>');
const NAL = '<svg width="18" height="20" viewBox="0 0 32 35" aria-hidden="true"><path d="M16 1.5C8.5 1.5 2.5 7.3 2.5 14.6c0 8.6 8.6 14 12.1 18.7.7.95 2.1.95 2.8 0C20.9 28.6 29.5 23.2 29.5 14.6 29.5 7.3 23.5 1.5 16 1.5Z" fill="currentColor"/><path d="M15.1 10.2C12.9 8.7 10.2 8.3 7.6 8.7v10.6c2.6-.4 5.3 0 7.5 1.5ZM16.9 10.2c2.2-1.5 4.9-1.9 7.5-1.5v10.6c-2.6-.4-5.3 0-7.5 1.5Z" fill="var(--flate)"/></svg>';
const SPILL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 6v12M15.5 6v12" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>';
const PIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export default async function start(rot) {
  const svar = await fetch('/demo/leseplasser.json');
  if (!svar.ok) throw new Error(`leseplasser.json: ${svar.status}`);
  const data = await svar.json(), rolig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const el = document.createElement('div'); el.className = 'l'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Lite utgave av leseplasser.no');
  el.innerHTML = `<div class="l-scene"><canvas aria-hidden="true"></canvas><div class="l-lapper" aria-hidden="true"></div></div>
<div class="l-topp"><div class="l-by"></div><div class="l-kort"></div><p class="l-tall" role="status"></p></div>
<div class="l-tid"><div class="l-klokke"><button type="button" class="l-spill"></button><output></output><button type="button" class="l-na" hidden>Tilbake til nå</button></div>
<div class="l-skala"><div class="l-soyler" aria-hidden="true">${'<i></i>'.repeat(48)}</div><b aria-hidden="true"></b><input type="range" min="0" max="1435" step="5" aria-label="Klokkeslett"></div>
<div class="l-timer" aria-hidden="true"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div></div>
<p class="l-tegn"><span><i style="${css(.25)}"></i>God plass</span><span><i style="${css(.62)}"></i>Fylles opp</span><span><i style="${css(.95)}"></i>Nesten fullt</span><em>Belegget er eksempeltall</em></p>
<div class="l-panel"><div class="l-alle"><div class="l-verktoy"><form role="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><input type="search" placeholder="Søk etter sted eller område" aria-label="Søk etter sted eller område" autocomplete="off" enterkeyhint="search"></form>
<div class="l-filter" role="group" aria-label="Type sted">${TYPER.map(([id, n], i) => `<button type="button" data-type="${id}" aria-pressed="${i === 0}">${n}</button>`).join('')}</div></div>
<ul class="l-liste"></ul><p class="l-tomt" hidden>Ingen steder passer søket.</p></div><div class="l-info" hidden></div></div>
<p class="l-fot"><a href="https://leseplasser.no">${NAL}Se alle 53 byene på leseplasser.no</a><small>Kart: © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, Overture Maps. Høyder: Mapzen, Kartverket.</small></p>`;
  rot.querySelector('.l-plass').replaceWith(el);

  const $ = s => el.querySelector(s), sceneEl = $('.l-scene'), lerret = $('canvas'), lapper = $('.l-lapper'), sok = $('.l-verktoy input'), liste = $('.l-liste'), tall = $('.l-tall'), info = $('.l-info'), alle = $('.l-alle'), tid = $('.l-tid input'), ut = $('output'), tilNa = $('.l-na'), spill = $('.l-spill');
  let by = data.byer.find(b => b.slug === 'trondheim'), kort = new Set([by.standard]), type = 'alle', valgt = null, flyttet = rolig ? null : 360, rader = [], paKartet = [], scene = null, klar = false, spiller = !rolig, iBildet = false, neste = 0;
  const naa = () => { const o = iOslo(); return flyttet === null ? o : { dato: o.dato, min: flyttet }; };
  const nar = () => flyttet === null ? 'nå' : `kl. ${kl(flyttet)}`;

  const byvelger = velger($('.l-by'), {
    navn: 'By', valg: () => data.byer.map(b => ({ id: b.slug, tekst: b.navn, html: `<img src="/demo/by/${b.slug}-liten.webp" width="72" height="48" alt="" loading="lazy"><span><b>${esc(b.navn)}</b><small>${antallApne(b, b === by ? kort : new Set([b.standard]), naa())} av ${b.steder.length} åpne ${nar()}</small></span>` })),
    valgt: () => by.slug, knapp: () => esc(by.navn), velg: byttBy,
  });
  const kortvelger = velger($('.l-kort'), {
    navn: 'Kort', valg: () => [['', 'Uten kort'], ...by.kort].map(([id, n]) => ({ id, tekst: n, html: `<span><b>${esc(n)}</b></span><em>${(x => `${x} ${x === 1 ? 'åpent' : 'åpne'}`)(antallApne(by, new Set(id ? [id] : []), naa()))}</em>` })),
    valgt: () => [...kort][0] ?? '', knapp: () => esc(by.kort.find(k => kort.has(k[0]))?.[1] ?? 'Uten kort'), velg: id => { kort = new Set(id ? [id] : []); tegn(); },
  });

  const radene = new Map();
  const passer = sted => { const q = enkel(sok.value.trim()); return (type === 'alle' || sted.type === type) && (!q || enkel(`${sted.navn} ${sted.fulltNavn ?? ''} ${sted.omrade ?? ''} ${sted.adresse ?? ''}`).includes(q)); };
  /** Alt som avhenger av klokka, kortet eller søket. */
  function tegn() {
    const o = naa();
    rader = by.steder.filter(passer).map(sted => ({ sted, a: apentVed(sted, o, kort) })).sort((x, y) => gruppe(x.sted, x.a) - gruppe(y.sted, y.a) || x.sted.navn.localeCompare(y.sted.navn, 'nb'));
    const inne = rader.filter(x => x.a.inn && !x.sted.tidUkjent), apne = inne.length, fulle = inne.filter(x => x.a.belegg >= .85).length;
    const nyTall = `<b>${apne}</b> av ${steder(rader.length)} åpne ${nar()}${fulle ? ` · ${fulle} nesten ${fulle === 1 ? 'fullt' : 'fulle'}` : ''}`; tall.setAttribute('aria-live', spiller ? 'off' : 'polite'); tall.innerHTML = nyTall;
    const nye = rader.map(({ sted, a }) => {
      const t = tilstand(sted, a); let rad = radene.get(sted.id);
      if (!rad) { rad = document.createElement('li'); rad.innerHTML = `<button type="button" data-id="${sted.id}"><i></i><span><b>${esc(sted.navn)}</b><small>${esc([TYPE[sted.type], sted.omrade].filter(Boolean).join(' · '))}</small></span><em></em></button>`; radene.set(sted.id, rad); }
      const k = rad.firstChild, h = `${t === 'apen' ? `<b>${prosent(a.belegg)} fullt</b>` : ''}${esc(hoyre(sted, a, o))}`;
      k.className = t; k.style.cssText = t === 'apen' ? css(a.belegg) : ''; if (rad.hoyre !== h) k.lastChild.innerHTML = rad.hoyre = h; return rad;
    });
    if (nye.length !== liste.children.length || nye.some((r, i) => r !== liste.children[i])) { const r = liste.scrollTop; liste.replaceChildren(...nye); liste.scrollTop = r; }
    liste.hidden = !rader.length; $('.l-tomt').hidden = !!rader.length;
    byvelger.oppdater(); kortvelger.oppdater(); soyler(o); lys(o); farger(); if (valgt) vis(valgt);
  }
  function soyler(o) {
    const p = by.steder.filter(s => passer(s) && !s.tidUkjent).map(s => [s, perioder(s, o.dato, medKort(kort))]);
    const n = Array.from({ length: 48 }, (_, i) => p.map(([s, x]) => [s, treff(x, i * 30 + 15)]).filter(x => x[1])), topp = Math.max(1, ...n.map(x => x.length));
    el.querySelectorAll('.l-soyler i').forEach((s, i) => { const snitt = n[i].reduce((sum, [s, per]) => sum + belegg(s, i * 30 + 15, per), 0) / (n[i].length || 1); s.style.cssText = `height:${8 + 92 * n[i].length / topp}%;${css(snitt * 1.2)}`; s.classList.toggle('er', Math.floor(o.min / 30) === i); });
    tid.value = o.min; el.style.setProperty('--tid', o.min / DOGN); ut.textContent = flyttet === null ? `Nå, ${kl(o.min)}` : kl(o.min); tilNa.hidden = flyttet === null;
    tid.setAttribute('aria-valuetext', `Klokka ${kl(o.min)}, ${steder(p.filter(x => treff(x[1], o.min)).length)} åpne`);
  }
  /** Bare byen skifter lys, resten av siden er lik hele døgnet. Kvelden kommer gradvis mens sola går fra 4 grader over til 6 under horisonten. */
  function lys(o) {
    const c = SENTRUM[by.slug], s = solen(Date.now() + (o.min - iOslo().min) * 6e4, c.lat, c.lon), g = s.hoyde * 180 / Math.PI, t = Math.min(1, Math.max(0, (4 - g) / 10));
    const natt = t * t * (3 - 2 * t);
    // Under horisonten kommer lyset fra månen, som vi har satt i sør.
    scene?.gli({ natt, varme: Math.max(0, 1 - Math.abs(g - 3) / 9), solH: g < -3 ? .9 : s.hoyde, solR: g < -3 ? 3.6 : s.retning }, klar ? (spiller ? 130 : flyttet === null ? 700 : 260) : 0, spiller);
  }
  function farger() {
    const paa = new Map(rader.map(r => [r.sted.id, r]));
    paKartet.forEach(k => { const r = paa.get(k.sted.id), s = r && tilstand(r.sted, r.a); k.tilstand = s; k.belegg = r?.a.belegg ?? 0; k.lapp.firstChild.style.cssText = s === 'apen' ? css(k.belegg) : ''; k.lapp.hidden = !s; k.lapp.className = `l-lapp ${s ?? ''}${k.sted.id === valgt ? ' valgt' : ''}`; });
    if (klar) { scene.fargelegg(paKartet.map(k => k.tilstand && (k.tilstand === 'apen' ? [...tone(k.belegg), 1, k.belegg] : TONER[k.tilstand]))); scene.velg(paKartet.findIndex(k => k.sted.id === valgt)); }
  }

  /** Flytter prikkene med byen. Navnene som får plass, vises når kameraet står stille. */
  function flyttLapper(s) {
    const b = lerret.clientWidth, h = lerret.clientHeight, still = Math.abs(s.verdi.vekst - 1) < .01;
    const plasser = []; lapper.classList.toggle('klar', still);
    paKartet.forEach((k, i) => {
      if (!k.tilstand) return; const p = s.plass(i), inne = p && p[0] > 12 && p[0] < b - 12 && p[1] > 90 && p[1] < h - 105; k.lapp.style.visibility = inne ? '' : 'hidden'; if (!inne) return;
      k.lapp.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`; plasser.push([k, p]);
    });
    const tatt = [], vekt = k => k.sted.id === valgt ? 1e6 : k.tilstand === 'apen' ? 1e3 + (parseInt((k.sted.plasser ?? '').replace(/\D*(\d[\d ]*).*/, '$1').replace(/ /g, '')) || 0) : 0;
    let navn = 0; const maks = b < 480 ? 4 : 7;
    plasser.sort((x, y) => vekt(y[0]) - vekt(x[0])).forEach(([k, p]) => {
      const br = k.bredde ??= k.lapp.lastChild.offsetWidth + 14, x0 = p[0] - br / 2, x1 = p[0] + br / 2, y0 = p[1] - 38, y1 = p[1] - 4;
      const ok = vekt(k) >= 1e3 && navn < maks && (k.sted.id === valgt || (x0 > 4 && x1 < b - 4)) && !tatt.some(t => x0 < t[1] && x1 > t[0] && y0 < t[3] && y1 > t[2]);
      k.lapp.classList.toggle('navn', ok); if (ok) { navn++; tatt.push([x0, x1, y0, y1]); }
    });
  }
  async function visByen() {
    if (!scene) return planlegg();
    klar = false; paKartet = []; lapper.replaceChildren(); const slug = by.slug;
    const nye = by.steder.filter(s => s.kart).map(sted => { const lapp = document.createElement('button'); lapp.type = 'button'; lapp.tabIndex = -1; lapp.dataset.id = sted.id; lapp.innerHTML = `<i></i><span>${esc(sted.navn)}</span>`; return { sted, lapp }; });
    try { if (!await scene.vis(slug, nye.map(k => ({ x: k.sted.kart[0], y: k.sted.kart[1], hus: k.sted.kart[2] })))) return; } catch (feil) { console.error('Kartet lastet ikke:', feil); el.classList.add('uten-kart'); return planlegg(); }
    el.classList.remove('uten-kart'); paKartet = nye; lapper.append(...nye.map(k => k.lapp)); klar = true; clearTimeout(neste); neste = setTimeout(planlegg, rolig ? 0 : 1700);
    const u = utsikt(); scene.gli({ ...u, avstand: u.avstand * 1.25, retning: u.retning - .55 }, 0); hjem(1900); farger(); if (valgt) flyTil();
  }
  const utsikt = () => { const { x, y, avstand, retning, tilt } = SENTRUM[by.slug]; return { x, y, avstand: avstand * (lerret.clientWidth < 560 ? 1.14 : 1), retning, tilt }; };
  const hjem = ms => scene?.gli(utsikt(), ms);
  const flyTil = () => { const k = paKartet.find(k => k.sted.id === valgt); if (k && klar) scene.gli({ x: k.sted.kart[0], y: k.sted.kart[1], avstand: 1150, tilt: .52, retning: scene.verdi.retning + .35 }, 1300); else if (klar) hjem(1000); };
  function byttBy(slug) {
    radene.clear(); clearTimeout(neste);
    by = data.byer.find(b => b.slug === slug); kort = new Set(by.standard ? [by.standard] : []); sok.value = ''; valgt = null; info.hidden = true; alle.hidden = false; liste.scrollTop = 0; paKartet = []; tegn(); visByen();
  }

  /** Kurven for hele dagen på ett sted. */
  function dagen(sted, a, o) {
    if (sted.tidUkjent) return ''; const p = perioder(sted, o.dato, medKort(kort)), n = Array.from({ length: 24 }, (_, i) => belegg(sted, i * 60 + 30, treff(p, i * 60 + 30)));
    if (!n.some(Boolean)) return '';
    return `<div class="l-dagen" style="${css(a.belegg)}"><p><b>${a.inn ? `${prosent(a.belegg)} fullt` : 'Slik fylles det opp'}</b><small>${a.inn ? `${fullt(a.belegg)}. ` : ''}Eksempeltall</small></p><div aria-hidden="true">${n.map((v, i) => `<i${Math.floor(o.min / 60) === i ? ' class="er"' : ''} style="height:${Math.max(3, v * 100)}%;${css(v)}"></i>`).join('')}</div></div>`;
  }
  function vis(id) {
    const sted = by.steder.find(s => s.id === id); if (!sted) return; const o = naa(), a = apentVed(sted, o, kort);
    const tider = Object.entries(tiderFor(sted, o.dato) ?? {}).map(([k, t]) => `<div><dt>${k === 'alle' ? 'Uten kort' : esc(by.kort.find(x => x[0] === k)?.[1] ?? krav(k))}</dt><dd>${tiderTekst(t)}</dd></div>`).join('') || '<div><dt>I dag</dt><dd>Stengt</dd></div>';
    const fast = [id, by.slug, a.notat, tider, !!scene].join('|');
    if (info.fast !== fast) { info.fast = fast; info.innerHTML = `<button type="button" class="l-tilbake">${PIL}Alle steder</button>
<h3>${esc(sted.fulltNavn ?? sted.navn)}</h3><p class="l-status"></p>
<p class="l-dus">${esc([TYPE[sted.type] ?? sted.type, sted.omrade, sted.adresse, sted.plasser].filter(Boolean).join(' · '))}</p>
<div class="l-dagplass"></div>
${a.notat ? `<p>${esc(a.notat)}</p>` : ''}${sted.fakta ? `<p>${esc(sted.fakta)}</p>` : ''}
<dl>${tider}</dl>${scene && !sted.kart ? '<p class="l-dus">Stedet ligger utenfor kartet i demoen.</p>' : ''}
<a href="https://leseplasser.no/${by.slug}/${sted.id}">Åpne på leseplasser.no</a>`; }
    const st = $('.l-status'); st.className = `l-status ${tilstand(sted, a)}`; st.style.cssText = a.inn ? css(a.belegg) : ''; st.innerHTML = `<i></i>${esc(statusTekst(sted, a, o))}`; $('.l-dagplass').innerHTML = dagen(sted, a, o);
  }
  function apne(id) { valgt = id; vis(id); alle.hidden = true; info.hidden = false; info.scrollTop = 0; farger(); flyTil(); scene?.be(); }
  function lukk() { const id = valgt; if (!id) return; valgt = null; info.hidden = true; alle.hidden = false; farger(); if (klar) hjem(1000); liste.querySelector(`[data-id="${CSS.escape(id)}"]`)?.focus({ preventScroll: true }); }

  sok.addEventListener('input', () => { if (valgt) lukk(); tegn(); });
  $('.l-verktoy form').addEventListener('submit', e => e.preventDefault());
  // Døgnet går av seg selv, en time i sekundet, så lenge demoen er i bildet. Det venter mens noen leser i listen eller velger by og kort.
  const opptatt = () => alle.matches(':hover,:focus-within') || !!el.querySelector('.velger [aria-expanded=true]');
  const planlegg = () => { clearTimeout(neste); if (spiller && iBildet && (klar || (vist && el.classList.contains('uten-kart')))) neste = setTimeout(steg, 83); };
  // Går det tregt på en enhet, hopper klokka lenger, så tempoet er det samme.
  let sist = 0;
  function steg() {
    const na = performance.now(), gatt = na - sist > 1000 ? 83 : na - sist; sist = na;
    if (!opptatt() && !document.hidden) { flyttet = ((flyttet ?? iOslo().min) + Math.max(1, Math.round(gatt / 83)) * 5) % DOGN; tegn(); } planlegg();
  }
  const spillAv = ja => { spiller = ja; spill.innerHTML = ja ? PAUSE : SPILL; spill.setAttribute('aria-label', ja ? 'Stopp klokka' : 'La døgnet gå'); el.classList.toggle('spiller', ja); planlegg(); };
  spill.addEventListener('click', () => { spillAv(!spiller); tegn(); });
  $('.l-panel').addEventListener('touchstart', () => { if (spiller && !alle.hidden) { spillAv(false); tegn(); } }, { passive: true });
  tid.addEventListener('input', () => { if (spiller) spillAv(false); flyttet = +tid.value; tegn(); });
  tilNa.addEventListener('click', () => { spillAv(false); flyttet = null; tegn(); tid.focus({ preventScroll: true }); });
  let dratt = false;
  el.addEventListener('click', e => {
    const t = e.target.closest('[data-type]'); if (t) { type = t.dataset.type; el.querySelectorAll('[data-type]').forEach(b => b.setAttribute('aria-pressed', b === t)); liste.scrollTop = 0; return tegn(); }
    const rad = e.target.closest('[data-id]'); if (rad) { if (dratt) return; apne(rad.dataset.id); if (rad.closest('.l-liste')) $('.l-tilbake').focus({ preventScroll: true }); return; }
    if (e.target.closest('.l-tilbake')) lukk();
  });
  el.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented) lukk(); });

  // Det du tar i, følger fingeren: øverst på kartet snur byen med klokka når du drar mot høyre, nederst mot klokka. Med to fingre vrir du den.
  // På mobil ruller loddrette drag med én finger siden som vanlig.
  const fingre = new Map(); let drag = null;
  const vinkel = () => { const [a, b] = fingre.values(); return Math.atan2(b.y - a.y, b.x - a.x); };
  const grip = () => {
    const [f] = fingre.values(); if (!f) { drag = null; return sceneEl.classList.remove('drar'); }
    const boks = sceneEl.getBoundingClientRect(); drag = { ...f, r: scene.verdi.retning, t: scene.verdi.tilt, side: f.y < boks.top + boks.height / 2 ? -1 : 1, vinkel: fingre.size === 2 ? vinkel() : 0 };
  };
  sceneEl.addEventListener('pointerdown', e => { if (!klar || e.button) return; if (e.isPrimary) { dratt = false; fingre.clear(); } if (fingre.size < 2) { fingre.set(e.pointerId, { x: e.clientX, y: e.clientY }); grip(); } });
  sceneEl.addEventListener('pointermove', e => {
    if (!drag || !klar || !fingre.has(e.pointerId)) return; fingre.set(e.pointerId, { x: e.clientX, y: e.clientY }); const to = fingre.size === 2;
    const [f] = fingre.values(), dx = f.x - drag.x, dy = f.y - drag.y;
    if (!dratt) { if (!to && Math.hypot(dx, dy) < 6) return; dratt = true; sceneEl.classList.add('drar'); }
    sceneEl.setPointerCapture(e.pointerId);
    if (to) { const v = vinkel(), d = Math.atan2(Math.sin(v - drag.vinkel), Math.cos(v - drag.vinkel)); drag.vinkel = v; drag.r -= d; return scene.gli({ retning: drag.r }, 0); }
    scene.gli({ retning: drag.r + drag.side * dx * .006, ...(e.pointerType === 'mouse' && { tilt: Math.min(1.35, Math.max(.35, drag.t + dy * .004)) }) }, 0);
  });
  for (const h of ['pointerup', 'pointercancel']) sceneEl.addEventListener(h, e => { if (fingre.delete(e.pointerId)) grip(); });
  // Uten dette tar nettleseren over og ruller siden når to fingre vrir.
  for (const h of ['touchstart', 'touchmove']) sceneEl.addEventListener(h, e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });

  let vist = false;
  spillAv(spiller); tegn();
  // Byen hentes når noen nærmer seg, men reiser seg først når den er i bildet.
  const startKart = () => {
    try { scene = lagScene(lerret, { tegnet: flyttLapper, rolig }); } catch (feil) { console.error('3D virker ikke her:', feil); }
    if (!scene) return el.classList.add('uten-kart');
    lerret.addEventListener('tapt', () => { scene = null; klar = false; el.classList.add('uten-kart'); });
    new ResizeObserver(() => scene?.storrelse()).observe(lerret); scene.storrelse(); tegn(); hentBy(by.slug).catch(() => {});
    new IntersectionObserver(t => scene?.synlig(t.at(-1).isIntersecting)).observe(lerret);
  };
  const naer = new IntersectionObserver(t => { if (t.some(x => x.isIntersecting)) { naer.disconnect(); startKart(); } }, { rootMargin: '500px 0px' }); naer.observe(el);
  new IntersectionObserver(t => {
    iBildet = t.at(-1).intersectionRatio >= .5;
    if (iBildet && !vist) { vist = true; if (!scene && !el.classList.contains('uten-kart')) { naer.disconnect(); startKart(); } visByen(); }
    planlegg();
  }, { threshold: [0, .5] }).observe(sceneEl);
  setInterval(() => { if (flyttet === null) tegn(); }, 60_000);
}
