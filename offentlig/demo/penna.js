// Penna: les av grafen, eller skriv på arket. Tegnes i samme mål som skjermbildet under (1300 × 1733).
const NS = 'http://www.w3.org/2000/svg';
const lag = (navn, attr = {}, mor) => { const e = document.createElementNS(NS, navn); for (const k in attr) e.setAttribute(k, attr[k]); mor?.append(e); return e; };
const X = x => 973.5 + x * 44.7, Y = y => 535.5 - y * 5.783, GR = { x: 750, y: 340, b: 447, h: 243 };
// Kortet er større enn på skjermbildet, så det er lett å treffe, også på mobil.
const KORT = { x: 538, y: 424, s: 1.3 };
const R = Math.sqrt(17) / 2;
const KURVER = [
  { f: x => x * x - 2 * x - 3, farge: '#1d4092', navn: 'y = x² − 2x − 3', merker: [[-1, 'Nullpunkt'], [0, 'Skjærer y-aksen'], [1, 'Bunnpunkt'], [3, 'Nullpunkt'], [1.5 - R, 'Skjæringspunkt'], [1.5 + R, 'Skjæringspunkt']] },
  { f: x => x - 1, farge: '#cf5d00', navn: 'y = x − 1', merker: [[0, 'Skjærer y-aksen'], [1, 'Nullpunkt'], [1.5 - R, 'Skjæringspunkt'], [1.5 + R, 'Skjæringspunkt']] },
];
const tall = n => (Math.round(n * 100) / 100).toString().replace('-', '−').replace('.', ',');
const ikon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const VERKTOY = [
  ['penn', 'Penn', '<path d="M12 1.5 9.4 7.6h5.2z" fill="currentColor"/><path d="M9.3 7.6 7.2 15.8M14.7 7.6l2.1 8.2"/><rect x="4.3" y="19.6" width="15.4" height="3.8" rx="1.9" fill="#000" stroke="none"/>', 'Skriv på arket.'],
  ['markor', 'Markør', '<path d="M15.3 1.5 18.6 4.8 10.2 13.2 4.6 14.8 6.9 9.9zM13.1 3.7l3.3 3.3M6.9 9.9l3.3 3.3" stroke-width="1.5"/><path d="m4.6 14.8 1-2.2 1.3 1.5z" fill="currentColor" stroke-width="1"/><path d="M4 17.2h16" stroke-width="1.5"/><rect x="4.6" y="20.3" width="14.8" height="3" rx="1.5" fill="#f8eb9c" stroke="#2b2b28" stroke-width="1"/>', 'Merk det som er viktig.'],
  ['viskelaer', 'Viskelær', '<path d="M13.7 4.7a1.5 1.5 0 0 1 2.1 0l3.7 3.7a1.5 1.5 0 0 1 0 2.1l-8.7 8.7a1.5 1.5 0 0 1-2.1 0L5 15.5a1.5 1.5 0 0 1 0-2.1zM7.1 11.3l5.8 5.8"/>', 'Dra over en strek for å viske den ut.'],
  ['les', 'Les av grafen', '<path d="M12.5 16.7C7.5 16.9 4 14.2 4 10.5 4 6.9 7.5 4 12 4s8 2.9 8 6.5c0 3.5-3.2 6.2-7.2 6.2-1.4 0-2.4-.6-2.4-1.5 0-1 1.2-1.6 2.5-1.6 1.9 0 3.1 1.2 3.1 2.9 0 1.5-.6 2.5-1.7 3.3"/>', 'Dra i punktet for å lese av grafen.'],
];

export default function start(rot) {
  const ramme = rot.querySelector('.ipad'), bilde = ramme.querySelector('img');
  const skjerm = document.createElement('div'); skjerm.className = 'p-skjerm';
  bilde.replaceWith(skjerm); skjerm.append(bilde);
  const svg = lag('svg', { viewBox: '0 0 1300 1733', class: 'p-ark' }, skjerm);

  // Graf: eget kort som dekker det på bildet, så det kan lukkes.
  const dekke = lag('g', {}, svg);
  lag('rect', { x: 688, y: 308, width: 552, height: 408, fill: '#fff' }, dekke);
  for (const y of [331.5, 373, 414.5, 456.5, 498, 540, 581.5, 623.5, 665, 706.5]) lag('path', { d: `M688 ${y}H1240`, stroke: '#b4c2d8', 'stroke-width': 1.5 }, dekke);
  // Blekket ligger under kortet, så grafen aldri tegnes over.
  const streker = lag('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'p-blekk' }, svg);
  const kort = lag('g', { class: 'p-graf', transform: `translate(${KORT.x} ${KORT.y}) scale(${KORT.s}) translate(-697 -316)` }, svg);
  lag('rect', { x: 697, y: 316, width: 536, height: 392, rx: 14, fill: '#fff', stroke: '#c9ccd0', 'stroke-width': 2 }, kort);
  const rute = lag('g', { fill: 'none', stroke: '#e4e6e8', 'stroke-width': 1.5 }, kort);
  for (let x = -5; x <= 5; x++) lag('path', { d: `M${X(x)} 340V583`, opacity: x % 2 ? .5 : 1 }, rute);
  for (let y = -5; y <= 30; y += 5) lag('path', { d: `M750 ${Y(y)}H1197`, opacity: y % 10 ? .5 : 1 }, rute);
  const tekst = (x, y, t, a = 'middle', mor = kort, mer = {}) => { const e = lag('text', { x, y, 'text-anchor': a, ...mer }, mor); e.textContent = t; return e; };
  for (const x of [-4, -2, 0, 2, 4]) { tekst(X(x), 611, tall(x)); lag('path', { d: `M${X(x)} 583v7`, stroke: '#333', 'stroke-width': 2 }, kort); }
  for (const y of [0, 10, 20, 30]) { tekst(737, Y(y) + 7, y, 'end'); lag('path', { d: `M743 ${Y(y)}h7`, stroke: '#333', 'stroke-width': 2 }, kort); }
  lag('path', { d: `M750 535.5H1195m-10-7 11 7-11 7M973.5 583V341m-7 10 7-11 7 11`, fill: 'none', stroke: '#222', 'stroke-width': 3, 'stroke-linejoin': 'round' }, kort);
  const linjer = KURVER.map((k, i) => {
    let d = ''; for (let x = -5; x <= 5.001; x += .1) d += `${d ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(k.f(x)).toFixed(1)}`;
    const y = 642 + i * 34; lag('path', { d: `M714 ${y}h33`, stroke: k.farge, 'stroke-width': 5 }, kort); tekst(760, y + 8, k.navn, 'start', kort, { 'font-size': 23, 'font-style': 'italic' });
    return lag('path', { d, fill: 'none', stroke: k.farge, 'stroke-width': 5, 'stroke-linecap': 'round' }, kort);
  });
  for (const k of KURVER) for (const [x] of k.merker) lag('circle', { cx: X(x), cy: Y(k.f(x)), r: 4.5, fill: '#fff', stroke: '#1a7d67', 'stroke-width': 2 }, kort);
  const lukk = document.createElement('button'), peker = document.createElement('div');
  Object.assign(lukk, { type: 'button', className: 'p-lukk', innerHTML: ikon('<path d="m7 7 10 10M17 7 7 17" stroke-width="3"/>') }); lukk.setAttribute('aria-label', 'Lukk grafen');
  peker.className = 'p-peker'; peker.tabIndex = 0;
  for (const [n, v] of Object.entries({ role: 'slider', 'aria-label': 'Punkt på grafen', 'aria-valuemin': -5, 'aria-valuemax': 5 })) peker.setAttribute(n, v);
  peker.innerHTML = `<i class="p-lodd"></i><i class="p-vann"></i><b class="p-punkt">${ikon('<path d="m4.5 9-3 3 3 3M19.5 9l3 3-3 3" stroke-width="1.5"/>')}</b><div class="p-boble"><span></span><small></small></div>`;
  const pst = (n, av) => `${n / av * 100}%`, paaArk = (x, y) => [KORT.x + (x - 697) * KORT.s, KORT.y + (y - 316) * KORT.s], [ox, oy] = paaArk(GR.x, GR.y), [lx, ly] = paaArk(1200, 349);
  Object.assign(peker.style, { left: pst(ox, 1300), top: pst(oy, 1733), width: pst(GR.b * KORT.s, 1300), height: pst(GR.h * KORT.s, 1733) });
  Object.assign(lukk.style, { left: pst(lx, 1300), top: pst(ly, 1733) });
  skjerm.append(peker, lukk);
  const [lodd, vann, punkt, boble] = peker.children, [bobleTall, bobleNavn] = boble.children;

  // Bare flytting av egne lag her, ingenting som må tegnes på nytt. Høyst én oppdatering per bilde på skjermen.
  let drar = null, kurve = 0, px = -2.2, B = 0, H = 0, venter = 0, rort = false;
  function flytt() {
    venter = 0; if (!B) return;
    const k = KURVER[kurve], m = k.merker.reduce((b, q) => Math.abs(q[0] - px) < Math.abs(b[0] - px) ? q : b), treff = Math.abs(m[0] - px) < .08 ? m : null;
    const vx = treff ? treff[0] : px, vy = k.f(vx), x = (X(vx) - GR.x) / GR.b * B, y = (Y(vy) - GR.y) / GR.h * H;
    lodd.style.transform = `translate3d(${x}px,0,0)`; vann.style.transform = `translate3d(0,${y}px,0)`; punkt.style.transform = `translate3d(${x}px,${y}px,0)`;
    const t = `(${tall(vx)}; ${tall(vy)})`, n = rort && treff ? treff[1] : '';
    if (bobleTall.textContent !== t) bobleTall.textContent = t; if (bobleNavn.textContent !== n) { bobleNavn.textContent = n; boble.classList.toggle('hoy', !!n); }
    // Fast bredde i stil.css, så bobla kan plasseres uten å måle den.
    const halv = BOBLE / 2, bx = Math.max(halv - 14, Math.min(B - halv + 14, x)), opp = y > (n ? 40 : 22);
    boble.style.transform = `translate3d(${bx}px,${y + (opp ? -16 : 16)}px,0) translate(-50%,${opp ? '-100%' : '0'})`;
    if (!drar) si(k, vx, vy, treff);
  }
  // Skjermlesere får verdien når punktet er sluppet, ikke for hvert bilde.
  const si = (k, x, y, treff) => { peker.setAttribute('aria-valuenow', px.toFixed(2)); peker.setAttribute('aria-valuetext', `${k.navn}: (${tall(x)}; ${tall(y)}) ${treff ? treff[1] : ''}`); };
  const BOBLE = 104;
  const vis = (x, i = kurve) => { if (i !== kurve) { linjer.forEach((l, n) => l.setAttribute('stroke-width', n === i ? 6 : 4)); peker.style.setProperty('--f', KURVER[i].farge); } kurve = i; px = Math.max(-5, Math.min(5, x)); venter ||= requestAnimationFrame(flytt); };
  const ta = () => { stopp(); if (!rort) { rort = true; peker.classList.add('rort'); } };
  new ResizeObserver(([e]) => { B = e.contentRect.width; H = e.contentRect.height; flytt(); }).observe(peker);

  // Punktet kan alltid dras, uansett hvilket verktøy som er valgt.
  const tilX = e => (e.clientX - drar.v) / B * GR.b / 44.7 + (GR.x - 973.5) / 44.7;
  peker.addEventListener('pointerdown', e => {
    if (e.button || drar) return; e.preventDefault(); peker.focus({ preventScroll: true }); ta();
    const r = peker.getBoundingClientRect(); drar = { id: e.pointerId, v: r.left }; peker.setPointerCapture(e.pointerId); peker.classList.add('drar');
    const x = tilX(e), y = GR.y + (e.clientY - r.top) / H * GR.h, avst = KURVER.map(k => Math.abs(Y(k.f(x)) - y)), paaPunkt = Math.hypot(X(px) - X(x), Y(KURVER[kurve].f(px)) - y) < 34;
    vis(x, paaPunkt ? kurve : avst[0] < avst[1] ? 0 : 1);
  });
  peker.addEventListener('pointermove', e => { if (drar?.id === e.pointerId) vis(tilX(e)); });
  for (const n of ['pointerup', 'pointercancel']) peker.addEventListener(n, e => { if (drar?.id === e.pointerId) { drar = null; peker.classList.remove('drar'); vis(px); } });

  // Streker og angring. Hvert steg er en kopi av hele arket.
  // Strekene klippes hver for seg ved arkkanten; klippes hele gruppen, slutter markøren å blande seg med teksten under.
  const ARK = { x: 33, y: 101, width: 1234, height: 1632 };
  lag('rect', ARK, lag('clipPath', { id: 'p-arkkant' }, svg));
  let ark = { s: [], graf: true }, fortid = [], fremtid = [], verktoy = 'les', aktiv = null;
  const linje = p => p.length < 3 ? `M${p[0]}L${p.at(-1)[0] + .1} ${p.at(-1)[1]}` : p.slice(1, -1).reduce((d, q, i) => d + `Q${q} ${(q[0] + p[i + 2][0]) / 2} ${(q[1] + p[i + 2][1]) / 2}`, `M${p[0]}`) + `L${p.at(-1)}`;
  const strek = s => lag('path', { d: linje(s.p), 'clip-path': 'url(#p-arkkant)', ...(s.m ? { stroke: '#f6d44a', 'stroke-width': 30, style: 'mix-blend-mode:multiply', opacity: .75 } : { stroke: '#16181b', 'stroke-width': 6 }) }, streker);
  function tegn() {
    streker.replaceChildren(); ark.s.forEach(strek); kort.style.display = ark.graf ? '' : 'none'; peker.hidden = lukk.hidden = !ark.graf;
    el('angre').disabled = !fortid.length; el('gjenta').disabled = !fremtid.length;
  }
  const lagre = ny => { fortid.push(ark); fremtid = []; ark = ny; tegn(); };

  const linjal = document.createElement('div'); linjal.className = 'p-linje'; linjal.setAttribute('role', 'toolbar'); linjal.setAttribute('aria-label', 'Verktøy i Penna');
  linjal.innerHTML = `<div class="p-valg">${VERKTOY.map(([id, navn, d]) => `<button type="button" data-v="${id}" aria-label="${navn}" title="${navn}">${ikon(d)}</button>`).join('')}</div><span></span><button type="button" data-v="angre" aria-label="Angre" title="Angre">${ikon('<path d="M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3"/>')}</button><button type="button" data-v="gjenta" aria-label="Gjør om" title="Gjør om">${ikon('<path d="m15 5 5 5-5 5M20 10H10a5 5 0 0 0 0 10h3"/>')}</button>`;
  skjerm.append(linjal);
  const el = v => linjal.querySelector(`[data-v=${v}]`);
  function velg(v) {
    verktoy = v; skjerm.dataset.verktoy = v;
    VERKTOY.forEach(([id, , , hint]) => { el(id).setAttribute('aria-pressed', id === v); if (id === v) linjal.querySelector('span').textContent = hint; });
    if (v === 'les' && !ark.graf) lagre({ ...ark, graf: true });
  }
  linjal.addEventListener('click', e => {
    const v = e.target.closest('button')?.dataset.v; if (!v) return; stopp();
    if (v === 'angre') { if (fortid.length) { fremtid.push(ark); ark = fortid.pop(); tegn(); } }
    else if (v === 'gjenta') { if (fremtid.length) { fortid.push(ark); ark = fremtid.pop(); tegn(); } }
    else velg(v);
  });

  const sted = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10]; };
  const visk = ([x, y]) => { const s = ark.s.filter(s => !s.p.some((p, i) => { const q = s.p[i + 1] ?? p, dx = q[0] - p[0], dy = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] + t * dx - x, p[1] + t * dy - y) < (s.m ? 30 : 22); })); if (s.length < ark.s.length) { if (aktiv.viska) { ark = { ...ark, s }; tegn(); } else { aktiv.viska = true; lagre({ ...ark, s }); } } };
  svg.addEventListener('pointerdown', e => {
    if (e.button || aktiv) return; stopp();
    const p = sted(e);
    if (verktoy === 'les' || e.target.closest('.p-graf') || p[0] < ARK.x || p[0] > ARK.x + ARK.width || p[1] < ARK.y) return;
      e.preventDefault(); aktiv = { id: e.pointerId, s: { p: [p], m: verktoy === 'markor' } };
      if (verktoy === 'viskelaer') visk(p); else aktiv.el = strek(aktiv.s);
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener('pointermove', e => {
    if (aktiv?.id !== e.pointerId) return;
    for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
      const p = sted(q); if (verktoy === 'viskelaer') { visk(p); continue; }
      const f = aktiv.s.p.at(-1); if (Math.hypot(p[0] - f[0], p[1] - f[1]) > 2.5) aktiv.s.p.push(p);
    }
    aktiv.el?.setAttribute('d', linje(aktiv.s.p));
  });
  const slipp = e => { if (aktiv?.id !== e.pointerId) return; const a = aktiv; aktiv = null; if (a.el) lagre({ ...ark, s: [...ark.s, a.s] }); };
  svg.addEventListener('pointerup', slipp); svg.addEventListener('pointercancel', slipp);
  lukk.addEventListener('click', () => { lagre({ ...ark, graf: false }); el('angre').focus({ preventScroll: true }); });
  peker.addEventListener('keydown', e => {
    const steg = { ArrowLeft: -.1, ArrowRight: .1 }[e.key], bytt = e.key === 'ArrowUp' || e.key === 'ArrowDown';
    if (!steg && !bytt) return; e.preventDefault(); ta(); if (steg) vis(Math.round((px + steg) * 10) / 10); else vis(px, 1 - kurve);
  });

  // Ett lite dytt første gang grafen vises, ikke mer. De små pilene ved punktet står til noen har dratt i det.
  let sveip = 0; const stopp = () => { if (sveip > 0) cancelAnimationFrame(sveip); sveip = -1; };
  linjer[0].setAttribute('stroke-width', 6); linjer[1].setAttribute('stroke-width', 4); velg('les'); tegn(); vis(-2.2);
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const se = new IntersectionObserver(([t]) => {
      if (!t.isIntersecting) return; se.disconnect(); if (rort) return;
      let t0; const steg = n => { t0 ??= n; const p = Math.min(1, (n - t0) / 1100); px = -2.2 + Math.sin(p * Math.PI) ** 2 * .7; sveip = p < 1 ? requestAnimationFrame(steg) : -1; flytt(); };
      sveip = requestAnimationFrame(steg);
    }, { threshold: .9 });
    se.observe(peker);
  }
}
