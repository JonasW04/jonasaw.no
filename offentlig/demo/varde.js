// To små utgaver av Varde som deler kalender: legger du inn noe i den ene, står det i den andre.
import { tolk, pluss, nokkel, kl } from './varde-tolk.js';

const IDAG = new Date(2026, 11, 16), NAA = 14 * 60 + 55, EKSEMPEL = 'øving IT2805 fredag 14';
const UKE = ['søndag', 'mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag'];
const MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
const stor = s => s[0].toUpperCase() + s.slice(1);
const esc = s => String(s).replace(/[&<>"]/g, t => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[t]);
const ukenr = d => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7)); return Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7); };
const dato = d => `${d.getDate()}. ${MND[d.getMonth()]}`, kortDato = d => `${d.getDate()}. ${MND[d.getMonth()].slice(0, 3)}`;
const varighet = m => [m >= 60 && `${Math.floor(m / 60)} t`, m % 60 && `${m % 60} min`].filter(Boolean).join(' ');
const FARGE = { TDT4160: '#a855f5', TDT4120: '#3f6df4', IT2805: '#0f8a74' }, ANDRE = ['#c2410c', '#be185d', '#0e7490', '#6d7f0c'];
const emneFarge = e => FARGE[e] ??= ANDRE[(Object.keys(FARGE).length - 3) % ANDRE.length];

let id = 0;
const h = (dag, fra, til, tittel, mer = {}) => ({ id: ++id, dag: nokkel(pluss(IDAG, dag)), fra, til, tittel, ...mer });
const vakt = { vakt: true, sted: 'Butikk', med: 'Maja Lind, Henrik Solberg' };
const lager = {
  hendelser: [
    h(0, 495, 600, 'Forelesning', { emne: 'IT2805', sted: 'R7, Realfagbygget' }), h(0, 600, 960, 'Dagvakt', vakt),
    h(0, 855, 960, 'Forelesning', { emne: 'TDT4160', sted: 'EL5, Elektrobygget' }), h(0, 1080, 1125, 'Rolig joggetur langs Nidelva', { sted: 'Elgeseter bru', farge: '#13a383' }),
    h(0, 1170, 1275, 'Lesesal: øving 7', { emne: 'TDT4120', sted: 'Lesesal R50, Realfagbygget' }),
    h(1, 615, 720, 'Øvingstime', { emne: 'IT2805', sted: 'Realfagbygget' }), h(1, 960, 1260, 'Kveldsvakt', { vakt: true, sted: 'Butikk' }),
    h(2, 735, 840, 'Forelesning', { emne: 'TDT4120', sted: 'F1, Gamle fysikk' }), h(4, 660, 750, 'Langtur i Bymarka', { farge: '#13a383' }),
    h(5, 540, 900, 'Dagvakt', { vakt: true, sted: 'Butikk' }), h(6, 615, 720, 'Lab', { emne: 'TDT4160', sted: 'Elektrobygget' }),
  ],
  gjoremal: [
    { id: ++id, tittel: 'Forberede lab 3', under: 'TDT4160', forfalt: true, farge: '#8a55c8' }, { id: ++id, tittel: 'Betale husleie', under: 'Personlig', farge: '#8a55c8' },
    { id: ++id, tittel: 'Gruppemøte om prosjektet', under: 'IT2805', farge: '#0f8a74' }, { id: ++id, tittel: 'Ringe hjem', under: 'Personlig', farge: '#8a55c8' },
  ],
  valgt: IDAG, ny: null, brukt: false,
};
const tlfer = [];
const oppdater = () => tlfer.forEach(t => t.tegn());

const i = (d, ekstra = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${ekstra}>${d}</svg>`;
const IK = {
  pluss: i('<path d="M12 5v14M5 12h14"/>'), hoyre: i('<path d="m9 5 7 7-7 7"/>'), venstre: i('<path d="m15 5-7 7 7 7"/>'), ned: i('<path d="m5 9 7 7 7-7"/>'),
  nal: i('<circle cx="12" cy="6" r="3" fill="currentColor"/><path d="M12 9v11"/>'), folk: i('<circle cx="9" cy="8" r="3.2"/><circle cx="17" cy="9" r="2.4"/><path d="M3 19c0-4 3-5.5 6-5.5s6 1.5 6 5.5zM17 14c3 0 4.5 1.5 4.5 4.5H18"/>'),
  mik: i('<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11v1a6 6 0 0 0 12 0v-1M12 18v3M9 21h6"/>', 'stroke-width="1.6"'), send: i('<path d="M12 19V5M6 11l6-6 6 6"/>'),
  sol: i('<path d="M2 18h20M7 18a5 5 0 0 1 10 0M12 6v3M4.5 9.5l2 2M19.5 9.5l-2 2"/>'), kal: i('<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 7.5h18" stroke-width="4"/><path d="M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01"/>'),
  hake: i('<circle cx="12" cy="12" r="9.5"/><path d="m8 12.5 3 3 5-6.5"/>'), rute: i('<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>'),
  sok: i('<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>'),
};
const folkFylt = '<svg viewBox="0 0 32 24" fill="currentColor" aria-hidden="true"><circle cx="11" cy="7" r="4.5"/><path d="M2 21c0-5.5 4-8 9-8s9 2.5 9 8z"/><circle cx="22" cy="6" r="4.5"/><path d="M21.5 21c0-4-1.3-6.3-3.5-8 6-2.5 12.500.5 12.5 8z"/></svg>';

const dagens = k => lager.hendelser.filter(x => x.dag === k).sort((a, b) => a.fra - b.fra);
const farge = x => x.farge ?? (x.vakt ? '#9b6a3d' : x.emne ? emneFarge(x.emne) : '#536963');
const merke = x => x.vakt || x.emne ? `<span class="v-merke" style="--f:${farge(x)}">${x.vakt ? 'Vakt' : esc(x.emne)}</span>` : '';
const sted = x => `${x.sted ? `<small>${IK.nal}${esc(x.sted)}</small>` : ''}${x.med ? `<small>${IK.folk}Med ${esc(x.med)}</small>` : ''}`;
const pagar = x => x.dag === nokkel(IDAG) && x.fra <= NAA && x.til > NAA;
const rad = (x, k) => `<button type="button" class="v-rad${pagar(x) && !x.vakt ? ' naa' : ''}${lager.ny === x.id ? ' ny' : ''}" data-hendelse="${x.id}" style="--f:${farge(x)}"><time>${kl(x.fra)}<i>${kl(x.til)}</i></time><span class="v-strek"></span><span class="v-om"><b>${merke(x)} ${esc(x.tittel)}</b>${sted(x)}${k && pagar(x) && !x.vakt ? `<em>Pågår · ${varighet(x.til - NAA)} igjen<q>Nå ${kl(NAA)}</q></em><span class="v-tid" style="--p:${(NAA - x.fra) / (x.til - x.fra) * 100}%"></span>` : ''}</span></button>`;
const oppgave = g => `<label class="v-gj${lager.ny === g.id ? ' ny' : ''}" style="--f:${g.farge}"><input type="checkbox" data-gj="${g.id}"${g.ferdig ? ' checked' : ''}><span><b>${esc(g.tittel)}</b><small>${esc(g.under)}${g.forfalt && !g.ferdig ? ' · <strong>Forfalt i går</strong>' : ''}</small></span></label>`;
const tell = () => { const n = lager.gjoremal.filter(g => !g.ferdig); return `${n.length ? `${n.length} igjen` : 'Alt gjort'}${n.some(g => g.forfalt) ? ' · <strong>1 forfalt</strong>' : ''}`; };

const VISNINGER = {
  idag(t) {
    const alle = dagens(nokkel(IDAG)), naa = alle.filter(pagar), senere = alle.filter(x => x.fra > NAA), forst = naa[0];
    const rest = [...naa.slice(1), ...senere], synlig = t.alle ? rest : rest.slice(0, 1);
    return `<div class="v-dag"><h4>Onsdag</h4><p>16. desember</p><small>Uke 51 · Høst 2026 · Demo</small></div>
<div class="v-kort">${forst ? `<button type="button" class="v-naa" data-hendelse="${forst.id}" style="--f:${farge(forst)}"><span class="v-topp"><span>Nå · ${varighet(forst.til - NAA)} igjen</span><time>${kl(forst.fra)}–${kl(forst.til)}</time></span><span class="v-om"><b>${merke(forst)} ${esc(forst.tittel)}</b>${sted(forst)}</span></button><span class="v-tid hel" style="--p:${(NAA - forst.fra) / (forst.til - forst.fra) * 100}%"></span>` : ''}
${synlig.map(x => rad(x)).join('')}<div class="v-fot">${rest.length > 1 ? `<button type="button" data-gjor="alle">${t.alle ? 'Vis færre' : `Vis ${rest.length - 1} avtale${rest.length > 2 ? 'r' : ''} til`}<span class="${t.alle ? 'opp' : ''}">${IK.ned}</span></button>` : '<span></span>'}<button type="button" data-gjor="skriv">${IK.pluss}Ny hendelse</button></div></div>
<h5>Gjøremål <small>${tell()}</small></h5><div class="v-kort v-liste">${lager.gjoremal.map(oppgave).join('')}</div>`;
  },
  kalender(t) {
    const d = lager.valgt, k = nokkel(d), alle = dagens(k), idag = k === nokkel(IDAG), tidl = idag ? alle.filter(x => x.til <= NAA) : [], vis = t.tidl ? alle : alle.filter(x => !tidl.includes(x));
    const start = pluss(IDAG, Math.floor(Math.round((d - IDAG) / 864e5) / 7) * 7), slutt = pluss(start, 6), [u1, u2] = [ukenr(start), ukenr(slutt)];
    const [o, u] = t.modus === 'dag' ? [stor(UKE[d.getDay()]), dato(d)] : t.modus === 'uke' ? [`Uke ${u1}${u1 === u2 ? '' : `–${u2}`}`, `${kortDato(start)} – ${kortDato(slutt)}`] : [stor(MND[d.getMonth()]), d.getFullYear()];
    const knapp = (x, kort) => { const n = nokkel(x); return `<button type="button" data-dag="${n}" class="${n === k ? 'valgt' : ''}${n === nokkel(IDAG) ? ' idag' : ''}" aria-pressed="${n === k}" aria-label="${UKE[x.getDay()]} ${dato(x)}">${kort ? `<i>${stor(UKE[x.getDay()].slice(0, 3))}</i>` : ''}<b>${x.getDate()}</b><span class="${dagens(n).length ? 'har' : ''}"></span></button>`; };
    const en = new Date(d.getFullYear(), d.getMonth(), 1), tomme = (en.getDay() + 6) % 7, siste = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    const vakter = alle.filter(x => x.vakt).length, hend = alle.length - vakter;
    return `<div class="v-seg" role="group" aria-label="Visning">${['dag', 'uke', 'måned'].map(m => `<button type="button" data-modus="${m}" aria-pressed="${t.modus === m}">${stor(m)}</button>`).join('')}</div>
<div class="v-bla"><button type="button" data-bla="-1" aria-label="Forrige">${IK.venstre}</button><p><b>${o}</b>${u}</p><button type="button" data-bla="1" aria-label="Neste">${IK.hoyre}</button></div>
${t.modus === 'uke' ? `<div class="v-uke">${Array.from({ length: 7 }, (_, n) => knapp(pluss(start, n), true)).join('')}</div>` : t.modus === 'måned' ? `<div class="v-mnd">${['m', 't', 'o', 't', 'f', 'l', 's'].map(x => `<i>${x}</i>`).join('')}${'<span></span>'.repeat(tomme)}${Array.from({ length: siste }, (_, n) => knapp(pluss(en, n))).join('')}</div>` : ''}
<p class="v-dagen"><span>${stor(UKE[d.getDay()].slice(0, 3))}</span><b class="${idag ? 'idag' : ''}">${d.getDate()}</b><small>${[hend && `${hend} hendelse${hend > 1 ? 'r' : ''}`, vakter && `${vakter} vakt${vakter > 1 ? 'er' : ''}`].filter(Boolean).join(' · ') || 'Ingenting planlagt'}</small><button type="button" data-gjor="skriv" aria-label="Ny hendelse denne dagen">${IK.pluss}</button></p>
${tidl.length ? `<button type="button" class="v-tidl" data-gjor="tidl">Tidligere i dag (${tidl.length})<span class="${t.tidl ? 'opp' : ''}">${IK.ned}</span></button>` : ''}
${vis.length ? `<div class="v-kort v-kal">${vis.map(x => rad(x, true)).join('')}</div>` : '<p class="v-tomt">Fri. Nyt det mens det varer.</p>'}`;
  },
  gjoremal: () => `<div class="v-tittel stor">Gjøremål <small>${tell()}</small></div><div class="v-kort v-liste">${lager.gjoremal.map(oppgave).join('')}</div>`,
  sok: () => '<div class="v-tittel stor">Søk</div><input class="v-sok" type="search" placeholder="Søk i kalenderen" aria-label="Søk i kalenderen" autocomplete="off"><div class="v-treff"></div>',
  mer: () => '<div class="v-tittel stor">Mer</div><div class="v-kort v-mer"><p>Trening, vaktbytte, Canvas og innstillinger ligger i den ekte appen.</p><a href="https://apps.apple.com/no/app/varde-studie-og-trening/id6843937912">Last ned Varde</a></div>',
};

function lagTlf(ramme, fane) {
  const el = document.createElement('div'); el.className = 'tlf';
  el.innerHTML = `<div class="v"><div class="v-himmel"></div><div class="v-status" aria-hidden="true"><b>14:55</b><i></i><svg viewBox="0 0 86 16" fill="currentColor"><rect x="0" y="10" width="4" height="5" rx="1"/><rect x="6" y="7" width="4" height="8" rx="1"/><rect x="12" y="4" width="4" height="11" rx="1"/><rect x="18" y="1" width="4" height="14" rx="1"/><path d="M40 15l3-3.5a4.5 4.5 0 0 0-6 0zM33.5 7.7l2 2.2a7 7 0 0 1 9 0l2-2.2a10 10 0 0 0-13 0zM30 4l2 2.2a12 12 0 0 1 16 0L50 4a15 15 0 0 0-20 0z"/><rect x="57" y="1" width="26" height="14" rx="4.5" fill="#34c759"/><rect x="84" y="5.5" width="2" height="5" rx="1" fill="#34c759"/></svg></div>
<div class="v-merkevare" aria-hidden="true"><svg viewBox="0 0 20 20"><g fill="#0f6b5c"><rect x="1" y="15.5" width="18" height="4" rx="2" opacity=".5"/><rect x="3.5" y="10.5" width="13" height="4" rx="2" opacity=".7"/><rect x="6" y="5.5" width="8.5" height="4" rx="2"/></g><circle cx="10.3" cy="2.5" r="1.9" fill="#d99a1c"/></svg>Varde</div><div class="v-tittel" aria-hidden="true">Kalender</div><div class="v-folk" aria-hidden="true">${folkFylt}<b>3</b></div>
<div class="v-innhold" tabindex="-1"></div><div class="v-bunn"><button type="button" class="v-prov" data-gjor="eksempel">Prøv «${EKSEMPEL}»</button><div class="v-brikker" hidden></div>
<form class="v-skriv"><button type="button" data-gjor="skriv" aria-label="Skriv noe nytt">${IK.pluss}</button><input type="text" placeholder="Skriv eller si noe …" aria-label="Legg til hendelse eller gjøremål" autocomplete="off" autocapitalize="off" enterkeyhint="done" maxlength="90"><button type="button" class="v-send" data-gjor="eksempel" aria-label="Vis et eksempel">${IK.mik}</button></form>
<div class="v-faner" role="navigation" aria-label="Faner i Varde">${[['idag', 'I dag', IK.sol], ['kalender', 'Kalender', IK.kal], ['gjoremal', 'Gjøremål', IK.hake], ['mer', 'Mer', IK.rute]].map(([f, n, s]) => `<button type="button" data-fane="${f}">${s}${n}</button>`).join('')}</div><button type="button" class="v-lupe" data-fane="sok" aria-label="Søk">${IK.sok}</button></div>
<div class="v-ark" hidden></div><p class="v-beskjed" role="status"></p></div>`;
  ramme.append(el);
  const $ = s => el.querySelector(s), innhold = $('.v-innhold'), felt = $('.v-skriv input'), send = $('.v-send'), brikker = $('.v-brikker'), ark = $('.v-ark'), beskjed = $('.v-beskjed');
  const t = { fane, modus: 'uke', alle: false, tidl: false, tegn };
  let skriver = 0, borte;

  function tegn() {
    el.dataset.fane = t.fane;
    el.querySelectorAll('[data-fane]').forEach(b => b.tagName === 'BUTTON' && b.setAttribute('aria-current', b.dataset.fane === t.fane ? 'page' : 'false'));
    const q = $('.v-sok')?.value, y = innhold.scrollTop;
    // Behold tastaturfokus når innholdet tegnes på nytt.
    const a = innhold.contains(document.activeElement) ? document.activeElement : null, data = a && Object.entries(a.dataset)[0];
    innhold.innerHTML = VISNINGER[t.fane](t); innhold.scrollTop = y;
    if (q !== undefined && $('.v-sok')) { $('.v-sok').value = q; sok(); }
    if (data) innhold.querySelector(`[data-${data[0]}="${CSS.escape(data[1])}"]`)?.focus({ preventScroll: true });
    $('.v-prov').hidden = lager.brukt || !!felt.value;
  }
  const tilFane = f => { t.fane = f; innhold.scrollTop = 0; tegn(); };
  const si = tekst => { beskjed.textContent = tekst; beskjed.classList.add('vis'); clearTimeout(borte); borte = setTimeout(() => beskjed.classList.remove('vis'), 3200); };
  function sok() {
    const q = $('.v-sok').value.trim().toLowerCase(), treff = q ? lager.hendelser.filter(x => [x.tittel, x.emne, x.sted, x.vakt && 'vakt'].join(' ').toLowerCase().includes(q)).sort((a, b) => a.dag.localeCompare(b.dag) || a.fra - b.fra) : [];
    $('.v-treff').innerHTML = !q ? '' : treff.length ? `<div class="v-kort v-kal">${treff.map(x => { const [, m, d] = x.dag.split('-'); return `<p class="v-naar">${d}.${m}</p>${rad(x)}`; }).join('')}</div>` : '<p class="v-tomt">Ingen treff.</p>';
  }
  function forhandsvis() {
    const tom = !felt.value.trim(), r = tolk(felt.value, IDAG, NAA);
    send.innerHTML = tom ? IK.mik : IK.send; send.dataset.gjor = tom ? 'eksempel' : 'send'; send.classList.toggle('klar', !tom); send.setAttribute('aria-label', tom ? 'Vis et eksempel' : 'Legg til');
    const b = [r.type === 'gjoremal' ? 'Gjøremål' : 'Hendelse', r.emne, r.dag && `${stor(UKE[r.dag.getDay()].slice(0, 3))} ${kortDato(r.dag)}`, r.fra !== null && `${kl(r.fra)}–${kl(r.til)}`, r.sted].filter(Boolean);
    brikker.innerHTML = b.map(x => `<span>${esc(x)}</span>`).join(''); brikker.hidden = tom; $('.v-prov').hidden = !tom || lager.brukt;
  }
  function leggTil() {
    const r = tolk(felt.value, IDAG, NAA); if (!r.tittel && !r.emne && r.fra === null) return;
    skriver++; lager.brukt = true; felt.value = ''; felt.readOnly = false; forhandsvis();
    if (r.type === 'gjoremal') {
      const g = { id: ++id, tittel: r.tittel || 'Nytt gjøremål', under: [r.emne ?? 'Personlig', r.dag && `Frist ${kortDato(r.dag)}`].filter(Boolean).join(' · '), farge: r.emne ? emneFarge(r.emne) : '#8a55c8' };
      lager.gjoremal.unshift(g); lager.ny = g.id; si(`La til gjøremålet «${g.tittel}»`);
      if (t.fane !== 'idag') t.fane = 'gjoremal';
    } else {
      const x = { id: ++id, dag: nokkel(r.dag), fra: r.fra, til: r.til, tittel: r.tittel || 'Hendelse', emne: r.emne, sted: r.sted };
      lager.hendelser.push(x); lager.ny = x.id; lager.valgt = r.dag; si(`Lagt til ${UKE[r.dag.getDay()]} ${dato(r.dag)} kl. ${kl(r.fra)}`);
      // Vises kalenderen i den andre telefonen, kan denne bli stående.
      if (!tlfer.some(a => a !== t && a.fane === 'kalender' && a.el.offsetParent)) t.fane = 'kalender';
    }
    oppdater();
    tlfer.forEach(a => a.el.querySelector('.ny')?.scrollIntoView && a.rull());
    setTimeout(() => { lager.ny = null; }, 1500);
  }
  t.el = el; t.rull = () => { const n = innhold.querySelector('.ny'); if (n) innhold.scrollTo({ top: n.offsetTop - innhold.clientHeight * .35, behavior: 'smooth' }); };
  async function eksempel() {
    const n = ++skriver; felt.value = ''; felt.readOnly = true;
    for (const c of EKSEMPEL) { felt.value += c; forhandsvis(); await new Promise(r => setTimeout(r, 55)); if (n !== skriver) return; }
    await new Promise(r => setTimeout(r, 700)); if (n === skriver) leggTil();
  }
  const lukk = () => { ark.hidden = true; ark.innerHTML = ''; };
  function apne(x) {
    const [y, m, d] = x.dag.split('-').map(Number);
    ark.innerHTML = `<div role="dialog" aria-label="${esc(x.tittel)}"><button type="button" class="v-lukk" data-ark="lukk" aria-label="Lukk">${i('<path d="m6 6 12 12M18 6 6 18"/>')}</button>${merke(x)}<h4>${esc(x.tittel)}</h4><p>${stor(UKE[new Date(y, m - 1, d).getDay()])} ${d}. ${MND[m - 1]}<br>${kl(x.fra)}–${kl(x.til)} · ${varighet(x.til - x.fra)}</p>${sted(x)}<div class="v-fot"><button type="button" data-ark="flytt">Flytt til dagen etter</button><button type="button" data-ark="slett">Slett</button></div></div>`;
    ark.dataset.id = x.id; ark.hidden = false; ark.querySelector('.v-lukk').focus({ preventScroll: true });
  }

  $('.v-skriv').addEventListener('submit', e => { e.preventDefault(); leggTil(); });
  felt.addEventListener('input', forhandsvis);
  felt.addEventListener('pointerdown', () => { if (felt.readOnly) { skriver++; felt.readOnly = false; felt.value = ''; forhandsvis(); } });
  el.addEventListener('input', e => e.target.matches('.v-sok') && sok());
  el.addEventListener('keydown', e => e.key === 'Escape' && !ark.hidden && lukk());
  el.addEventListener('change', e => {
    const g = lager.gjoremal.find(g => g.id === +e.target.dataset.gj); if (!g) return;
    g.ferdig = e.target.checked; lager.ny = null; oppdater(); if (g.ferdig && lager.gjoremal.every(g => g.ferdig)) si('Alt gjort. Ta deg en pause.');
  });
  el.addEventListener('click', e => {
    if (e.target === ark) return lukk();
    const b = e.target.closest('button'); if (!b) return;
    const { fane, gjor, modus, bla, dag, hendelse, ark: a } = b.dataset;
    if (fane) tilFane(fane);
    else if (modus) { t.modus = modus; tegn(); }
    else if (dag) { const [y, m, d] = dag.split('-'); lager.valgt = new Date(y, m - 1, d); oppdater(); }
    else if (bla) { const d = lager.valgt; lager.valgt = t.modus === 'måned' ? new Date(d.getFullYear(), d.getMonth() + +bla, 1) : pluss(d, bla * (t.modus === 'uke' ? 7 : 1)); oppdater(); }
    else if (hendelse) apne(lager.hendelser.find(x => x.id === +hendelse));
    else if (gjor === 'alle' || gjor === 'tidl') { t[gjor] = !t[gjor]; tegn(); }
    else if (gjor === 'skriv') { if (t.fane === 'kalender' && b.closest('.v-dagen') && !felt.value) { felt.value = ` ${kortDato(lager.valgt)} kl `; forhandsvis(); felt.focus({ preventScroll: true }); felt.setSelectionRange(0, 0); } else felt.focus({ preventScroll: true }); }
    else if (gjor === 'eksempel') eksempel();
    else if (gjor === 'send') leggTil();
    else if (a) {
      const x = lager.hendelser.find(x => x.id === +ark.dataset.id);
      if (a === 'slett') { lager.hendelser = lager.hendelser.filter(y => y !== x); si(`Slettet «${x.tittel}»`); }
      if (a === 'flytt') { const [y, m, d] = x.dag.split('-'), n = pluss(new Date(y, m - 1, d), 1); x.dag = nokkel(n); lager.valgt = n; lager.ny = x.id; si(`Flyttet til ${UKE[n.getDay()]} ${dato(n)}`); setTimeout(() => { lager.ny = null; }, 1500); }
      lukk(); if (a !== 'lukk') oppdater();
    }
  });
  tlfer.push(t); tegn(); forhandsvis();
}

export default function start(rot) {
  [...rot.querySelectorAll('.iphone')].forEach((r, n) => { lagTlf(r, n ? 'kalender' : 'idag'); r.classList.add('levende'); });
}
