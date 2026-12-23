// Penna: les av grafen, eller skriv på arket. Tegnes i samme mål som skjermbildet under (1300 × 1733).
const NS = 'http://www.w3.org/2000/svg';
const lag = (navn, attr = {}, mor) => { const e = document.createElementNS(NS, navn); for (const k in attr) e.setAttribute(k, attr[k]); mor?.append(e); return e; };
const X = x => 973.5 + x * 44.7, Y = y => 535.5 - y * 5.783, GR = { x: 750, y: 340, b: 447, h: 243 };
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
  ['les', 'Les av grafen', '<path d="M12.5 16.7C7.5 16.9 4 14.2 4 10.5 4 6.9 7.5 4 12 4s8 2.9 8 6.5c0 3.5-3.2 6.2-7.2 6.2-1.4 0-2.4-.6-2.4-1.5 0-1 1.2-1.6 2.5-1.6 1.9 0 3.1 1.2 3.1 2.9 0 1.5-.6 2.5-1.7 3.3"/>', 'Dra langs en kurve for å lese av punkter.'],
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
  const kort = lag('g', { class: 'p-graf' }, svg);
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
  const sikte = lag('path', { fill: 'none', stroke: '#1a7d67', 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, kort);
  const punkt = lag('circle', { r: 8, stroke: '#fff', 'stroke-width': 2.5 }, kort);
  const boble = lag('g', { class: 'p-boble' }, kort), bobleBoks = lag('rect', { rx: 15, fill: '#fffaf1', 'stroke-width': 1.5 }, boble), bobleTall = tekst(0, 0, '', 'middle', boble), bobleNavn = tekst(0, 0, '', 'middle', boble, { class: 'navn' });
  const flate = lag('rect', { ...{ x: GR.x - 12, y: GR.y - 10, width: GR.b + 24, height: GR.h + 20 }, fill: '#0000', class: 'p-flate', tabindex: 0, role: 'slider', 'aria-label': 'Punkt på grafen', 'aria-valuemin': -5, 'aria-valuemax': 5 }, kort);
  const lukk = lag('g', { class: 'p-lukk', role: 'button', tabindex: 0, 'aria-label': 'Lukk grafen' }, kort);
  lag('circle', { cx: 1200, cy: 349, r: 34, fill: '#0000' }, lukk); lag('circle', { cx: 1200, cy: 349, r: 18, fill: '#222' }, lukk); lag('path', { d: 'm1193 342 14 14m0-14-14 14', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round' }, lukk);

  let kurve = 1, px = .53;
  function vis(x, i = kurve) {
    kurve = i; px = Math.max(-5, Math.min(5, x));
    const k = KURVER[i], m = k.merker.reduce((b, q) => Math.abs(q[0] - px) < Math.abs((b?.[0] ?? 99) - px) ? q : b, null), treff = m && Math.abs(m[0] - px) < .13 ? m : null;
    const vx = treff ? treff[0] : px, vy = k.f(vx), sx = X(vx), sy = Y(vy);
    sikte.setAttribute('d', `M${sx} 340V583M750 ${sy}H1197`); punkt.setAttribute('cx', sx); punkt.setAttribute('cy', sy); punkt.setAttribute('fill', k.farge);
    bobleTall.textContent = `(${tall(vx)}, ${tall(vy)})`.replace(', ', '; '); bobleNavn.textContent = treff ? treff[1] : '';
    const b = treff ? 176 : 156, hoyde = treff ? 52 : 30, bx = Math.max(752, Math.min(1192 - b, sx + 14)), oppe = sy - hoyde - 14 > 338, by = oppe ? sy - hoyde - 14 : sy + 14;
    for (const [n, v] of Object.entries({ x: bx, y: by, width: b, height: hoyde, stroke: k.farge })) bobleBoks.setAttribute(n, v);
    bobleTall.setAttribute('x', bx + b / 2); bobleTall.setAttribute('y', by + 21); bobleNavn.setAttribute('x', bx + b / 2); bobleNavn.setAttribute('y', by + 42);
    linjer.forEach((l, n) => l.setAttribute('stroke-width', n === i ? 6 : 4));
    flate.setAttribute('aria-valuenow', px.toFixed(2)); flate.setAttribute('aria-valuetext', `${k.navn}: ${bobleTall.textContent} ${bobleNavn.textContent}`);
  }

  // Streker og angring. Hvert steg er en kopi av hele arket.
  // Strekene klippes hver for seg ved arkkanten; klippes hele gruppen, slutter markøren å blande seg med teksten under.
  const ARK = { x: 33, y: 101, width: 1234, height: 1632 };
  lag('rect', ARK, lag('clipPath', { id: 'p-arkkant' }, svg));
  const streker = lag('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
  let ark = { s: [], graf: true }, fortid = [], fremtid = [], verktoy = 'les', aktiv = null;
  const linje = p => p.length < 3 ? `M${p[0]}L${p.at(-1)[0] + .1} ${p.at(-1)[1]}` : p.slice(1, -1).reduce((d, q, i) => d + `Q${q} ${(q[0] + p[i + 2][0]) / 2} ${(q[1] + p[i + 2][1]) / 2}`, `M${p[0]}`) + `L${p.at(-1)}`;
  const strek = s => lag('path', { d: linje(s.p), 'clip-path': 'url(#p-arkkant)', ...(s.m ? { stroke: '#f6d44a', 'stroke-width': 30, style: 'mix-blend-mode:multiply', opacity: .75 } : { stroke: '#16181b', 'stroke-width': 6 }) }, streker);
  function tegn() {
    streker.replaceChildren(); ark.s.forEach(strek); kort.style.display = ark.graf ? '' : 'none';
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
    if (verktoy === 'les') {
      if (e.target !== flate) return;
      const x = (p[0] - 973.5) / 44.7, avst = KURVER.map(k => Math.abs(Y(k.f(x)) - p[1]));
      aktiv = { id: e.pointerId, les: true }; vis(x, avst[0] < avst[1] ? 0 : 1);
    } else {
      if (e.target.closest('.p-lukk') || p[0] < ARK.x || p[0] > ARK.x + ARK.width || p[1] < ARK.y) return;
      e.preventDefault(); aktiv = { id: e.pointerId, s: { p: [p], m: verktoy === 'markor' } };
      if (verktoy === 'viskelaer') visk(p); else aktiv.el = strek(aktiv.s);
    }
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener('pointermove', e => {
    if (aktiv?.id !== e.pointerId) return;
    if (aktiv.les) return vis((sted(e)[0] - 973.5) / 44.7);
    for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
      const p = sted(q); if (verktoy === 'viskelaer') { visk(p); continue; }
      const f = aktiv.s.p.at(-1); if (Math.hypot(p[0] - f[0], p[1] - f[1]) > 2.5) aktiv.s.p.push(p);
    }
    aktiv.el?.setAttribute('d', linje(aktiv.s.p));
  });
  const slipp = e => { if (aktiv?.id !== e.pointerId) return; const a = aktiv; aktiv = null; if (a.el) lagre({ ...ark, s: [...ark.s, a.s] }); };
  svg.addEventListener('pointerup', slipp); svg.addEventListener('pointercancel', slipp);
  const lukkGraf = () => { lagre({ ...ark, graf: false }); };
  lukk.addEventListener('click', lukkGraf); lukk.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lukkGraf(); el('angre').focus(); } });
  flate.addEventListener('keydown', e => {
    const s = { ArrowLeft: -.1, ArrowRight: .1 }[e.key];
    if (s) { e.preventDefault(); stopp(); vis(Math.round((px + s) * 10) / 10); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); stopp(); vis(px, 1 - kurve); }
  });

  // Et lite sveip langs parabelen første gang den vises, så man ser at den lever.
  let sveip = 0; const stopp = () => { cancelAnimationFrame(sveip); sveip = -1; };
  vis(.53, 1); velg('les'); tegn();
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const se = new IntersectionObserver(([t]) => {
      if (!t.isIntersecting) return; se.disconnect(); if (sveip < 0) return;
      let t0; const steg = n => { t0 ??= n; const p = Math.min(1, (n - t0) / 2600), g = p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2; vis(-3.4 + g * 4.4, 0); if (p < 1 && sveip >= 0) sveip = requestAnimationFrame(steg); };
      sveip = requestAnimationFrame(steg);
    }, { threshold: .9 });
    se.observe(flate);
  }
}
