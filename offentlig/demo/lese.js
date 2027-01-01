// En liten utgave av leseplasser.no: ekte steder og åpningstider i de seks største byene.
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
function perioder(sted, dato, passer) {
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
  for (let d = 0; d <= 14; d++) {
    const dag = flyttDato(o.dato, d);
    const starter = Object.entries(tiderFor(sted, dag) ?? {}).filter(([a]) => passer(a)).flatMap(([, t]) => lesTider(t)[ukedag(dag)].map(([a]) => a + d * DOGN)).filter(a => a > o.min);
    if (starter.length) return Math.min(...starter);
  }
  return null;
}
const kl = min => { const m = ((min % DOGN) + DOGN) % DOGN; return min === DOGN ? '24.00' : `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`; };
const klKort = min => { const t = min === DOGN ? 24 : Math.floor((min % DOGN) / 60), m = min % 60; return m ? `${t}.${String(m).padStart(2, '0')}` : String(t); };
function narApner(min, o) {
  const dager = Math.floor(min / 1440), t = klKort(min % 1440);
  return dager === 0 ? `kl. ${t}` : dager === 1 ? `i morgen kl. ${t}` : `${DAGNAVN[ukedag(flyttDato(o.dato, dager))]} kl. ${t}`;
}

function apentVed(sted, o, kort) {
  const ved = p => treff(p, o.min);
  const mine = perioder(sted, o.dato, a => a === 'alle' || kort.has(a));
  const naa = ved(mine), alle = ved(perioder(sted, o.dato, a => a === 'alle')), alt = ved(perioder(sted, o.dato, () => true));
  const krever = [...new Set([...Object.keys(tiderFor(sted, o.dato) ?? {}), ...Object.keys(tiderFor(sted, flyttDato(o.dato, -1)) ?? {})])]
    .filter(a => a !== 'alle' && ved(perioder(sted, o.dato, x => x === a)));
  return {
    apent: !!alt, inn: !!naa, til: naa ? naa[1] : 0, dognapent: !!naa && naa[1] - naa[0] >= 3 * DOGN,
    forAlle: !!alle, alleTil: alle ? alle[1] : 0, krever,
    apner: naa ? null : (mine.find(([a]) => a > o.min && a < DOGN)?.[0] ?? null),
    nesteForDeg: naa ? null : nesteApning(sted, o, a => a === 'alle' || kort.has(a)),
    nesteForNoen: alt ? null : nesteApning(sted, o, () => true),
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

export default async function start(rot) {
  const vindu = rot.querySelector('.vindu'), svar = await fetch('/demo/leseplasser.json');
  if (!svar.ok) throw new Error(`leseplasser.json: ${svar.status}`);
  const data = await svar.json();
  const el = document.createElement('div'); el.className = 'l'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Lite utgave av leseplasser.no');
  el.innerHTML = `<header class="l-topp"><p class="l-logo"><svg width="18" height="20" viewBox="0 0 32 35" aria-hidden="true"><path d="M16 1.5C8.5 1.5 2.5 7.3 2.5 14.6c0 8.6 8.6 14 12.1 18.7.7.95 2.1.95 2.8 0C20.9 28.6 29.5 23.2 29.5 14.6 29.5 7.3 23.5 1.5 16 1.5Z" fill="#1d2433"/><path d="M15.1 10.2C12.9 8.7 10.2 8.3 7.6 8.7v10.6c2.6-.4 5.3 0 7.5 1.5ZM16.9 10.2c2.2-1.5 4.9-1.9 7.5-1.5v10.6c-2.6-.4-5.3 0-7.5 1.5Z" fill="#fff"/></svg>leseplasser.no</p>
<label>By<select class="l-by">${data.byer.map(b => `<option value="${b.slug}"${b.slug === 'trondheim' ? ' selected' : ''}>${esc(b.navn)}</option>`).join('')}</select></label>
<label>Kort<select class="l-kort"></select></label></header>
<form class="l-sok" role="search"><input type="search" placeholder="Søk etter sted eller område" aria-label="Søk etter sted eller område" autocomplete="off" enterkeyhint="search"></form>
<div class="l-filter" role="group" aria-label="Type sted">${TYPER.map(([id, n], i) => `<button type="button" data-type="${id}" aria-pressed="${i === 0}">${n}</button>`).join('')}</div>
<p class="l-tall" role="status"></p><ul class="l-liste"></ul>
<div class="l-info" hidden></div>
<p class="l-fot">Seks byer i demoen. Alle 53 ligger på <a href="https://leseplasser.no">leseplasser.no</a>.</p>`;
  vindu.querySelector('.l-plass').replaceWith(el);

  const $ = s => el.querySelector(s), byFelt = $('.l-by'), kortFelt = $('.l-kort'), sok = $('.l-sok input'), liste = $('.l-liste'), tall = $('.l-tall'), info = $('.l-info');
  let by = data.byer.find(b => b.slug === 'trondheim'), kort = new Set([by.standard]), type = 'alle', valgt = null;

  const fyllKort = () => {
    kortFelt.innerHTML = `<option value="">Uten kort</option>${by.kort.map(([id, n]) => `<option value="${id}">${esc(n)}</option>`).join('')}`;
    kortFelt.value = [...kort][0] ?? '';
  };
  const rader = () => {
    const o = iOslo(), q = enkel(sok.value.trim());
    return by.steder.map(sted => ({ sted, a: apentVed(sted, o, kort), o }))
      .filter(({ sted }) => (type === 'alle' || sted.type === type) && (!q || enkel(`${sted.navn} ${sted.fulltNavn ?? ''} ${sted.omrade ?? ''} ${sted.adresse ?? ''}`).includes(q)))
      .sort((x, y) => gruppe(x.sted, x.a) - gruppe(y.sted, y.a) || x.sted.navn.localeCompare(y.sted.navn, 'nb'));
  };
  function tegn() {
    const r = rader(), o = iOslo(), apne = r.filter(x => x.a.inn && !x.sted.tidUkjent).length;
    tall.textContent = r.length ? `${apne} ${apne === 1 ? 'sted' : 'steder'} åpne for deg nå · ${r.length} i listen` : 'Ingen steder passer søket.';
    liste.innerHTML = r.map(({ sted, a }) => `<li><button type="button" data-id="${sted.id}" class="${sted.tidUkjent ? 'ukjent' : a.inn ? 'inn' : a.apent ? 'kort' : 'stengt'}"><i></i><span><b>${esc(sted.navn)}</b><small>${esc(statusTekst(sted, a, o))}${sted.omrade ? ` · ${esc(sted.omrade)}` : ''}</small></span><em>${esc(hoyre(sted, a, o))}</em></button></li>`).join('');
    if (valgt) vis(valgt);
  }
  function vis(id) {
    const sted = by.steder.find(s => s.id === id); if (!sted) return lukk();
    valgt = id; const o = iOslo(), a = apentVed(sted, o, kort);
    const tider = Object.entries(tiderFor(sted, o.dato) ?? {}).map(([k, t]) => `<li><b>${k === 'alle' ? 'Uten kort' : esc(by.kort.find(x => x[0] === k)?.[1] ?? krav(k))}</b> ${esc(t)}</li>`).join('') || '<li>Stengt i dag.</li>';
    info.hidden = false;
    info.innerHTML = `<button type="button" class="l-lukk" aria-label="Lukk">×</button>
<p class="l-type">${esc(TYPE[sted.type] ?? sted.type)}${sted.omrade ? ` · ${esc(sted.omrade)}` : ''}</p>
<h3>${esc(sted.fulltNavn ?? sted.navn)}</h3>
<p class="l-status">${esc(statusTekst(sted, a, o))}</p>
${a.notat ? `<p class="l-notat">${esc(a.notat)}</p>` : ''}
${sted.plasser ? `<p>${esc(sted.plasser)}</p>` : ''}${sted.fakta ? `<p>${esc(sted.fakta)}</p>` : ''}
${sted.adresse ? `<p class="l-adr">${esc(sted.adresse)}</p>` : ''}
<ul class="l-tider">${tider}</ul>
<a href="https://leseplasser.no/${by.slug}/${sted.id}">Åpne på leseplasser.no</a>`;
  }
  const lukk = () => { valgt = null; info.hidden = true; info.innerHTML = ''; };

  fyllKort(); tegn();
  byFelt.addEventListener('change', () => { by = data.byer.find(b => b.slug === byFelt.value); kort = new Set(by.standard ? [by.standard] : []); lukk(); fyllKort(); tegn(); });
  kortFelt.addEventListener('change', () => { kort = new Set(kortFelt.value ? [kortFelt.value] : []); tegn(); });
  sok.addEventListener('input', tegn);
  $('.l-sok').addEventListener('submit', e => e.preventDefault());
  el.addEventListener('click', e => {
    const t = e.target.closest('[data-type]'); if (t) { type = t.dataset.type; el.querySelectorAll('[data-type]').forEach(b => b.setAttribute('aria-pressed', b === t)); return tegn(); }
    const rad = e.target.closest('[data-id]'); if (rad) return vis(rad.dataset.id);
    if (e.target.closest('.l-lukk')) lukk();
  });
  el.addEventListener('keydown', e => { if (e.key === 'Escape') lukk(); });
  setInterval(tegn, 60_000);
}
