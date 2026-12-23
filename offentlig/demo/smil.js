// Et lite Smilefjeskart: ekte tall per kommune fra kart.json, samme regler for fjesene som på smilefjeskartet.no.
const FARGE = ['#1db56c', '#ffb21e', '#f04e5a'], NAVN = ['Smil', 'Strekmunn', 'Sur munn'];
const norsk = n => n.toLocaleString('nb-NO'), kort = n => n >= 1000 ? `${(n / 1000).toFixed(1).replace('.', ',')}k` : n;
const enkel = s => s.toLowerCase().replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/å/g, 'a').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const slug = s => enkel(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const humor = ([a, b, c]) => { return Math.max(-1, Math.min(1, (a / (a + b + c) - .8) / .15)); };

function fjes(c, f, h) {
  const k = '#1e1631', sw = Math.max(2, .15 * f), ex = .36 * f, ey = c - .22 * f, st = `fill="none" stroke="${k}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"`;
  const y = c + .34 * f - .1 * f * h, bue = `M${c - .42 * f} ${y}Q${c} ${y + .62 * f * h} ${c + .42 * f} ${y}`;
  const par = g => [-1, 1].map(g).join('');
  return par(s => `<circle cx="${c + s * ex}" cy="${ey}" r="${Math.max(1.6, .13 * f)}" fill="${k}"/>`)
    + (h > .75 ? par(s => `<ellipse cx="${c + s * .66 * f}" cy="${c + .16 * f}" rx="${.17 * f}" ry="${.1 * f}" fill="#ff8bc2" opacity=".8"/>`) + `<path d="${bue}Z" fill="${k}" stroke="${k}" stroke-width="${sw * .7}" stroke-linejoin="round"/>`
      : (h < -.6 ? par(s => `<path d="M${c + s * (ex + .22 * f)} ${ey - .5 * f}L${c + s * (ex - .2 * f)} ${ey - .3 * f}" ${st}/>`) : '') + `<path d="${bue}" ${st}/>`);
}
function smultring(t, s) {
  const c = s / 2, r = c - 5, o = 2 * Math.PI * r, n = t[0] + t[1] + t[2]; let fra = 0;
  return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" aria-hidden="true"><circle cx="${c + 2}" cy="${c + 2}" r="${c}" fill="#1e1631"/><circle cx="${c}" cy="${c}" r="${c - 1}" fill="#fff" stroke="#1e1631" stroke-width="2"/>${t.map((v, g) => { const l = v / n * o, b = v ? `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${FARGE[g]}" stroke-width="${s * .13}" stroke-dasharray="${l} ${o - l}" stroke-dashoffset="${-fra}" transform="rotate(-90 ${c} ${c})"/>` : ''; fra += l; return b; }).join('')}${fjes(c, r - s * .09, humor(t))}</svg>`;
}

export default async function start(rot) {
  const vindu = rot.querySelector('.vindu'), svar = await fetch('/demo/kart.json'); if (!svar.ok) throw new Error(`kart.json: ${svar.status}`);
  const data = await svar.json(), K = data.kommuner.map(([nr, navn, fylke, x, y, ...t]) => ({ nr, navn, fylke, x, y, t, sok: enkel(navn) }));
  const like = new Set(K.map(k => k.navn).filter((n, i, a) => a.indexOf(n) !== i)), lenke = k => `https://smilefjeskartet.no/kommune/${slug(like.has(k.navn) ? `${k.navn}-${k.fylke}` : k.navn)}`;
  const el = document.createElement('div'); el.className = 's'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Lite utgave av Smilefjeskartet');
  const [aar, mnd, dag] = data.dato.split('-').map(Number);
  el.innerHTML = `<div class="s-kart"><svg class="s-land" aria-hidden="true"><g><path class="andre" d="${data.andre}"/><path class="norge" d="${data.norge}"/></g></svg><div class="s-fjes"></div></div>
<div class="s-topp"><form class="s-sok" role="search"><input type="search" list="s-kommuner" placeholder="Søk etter kommune" aria-label="Søk etter kommune" autocomplete="off" enterkeyhint="search"><button type="submit">Søk</button><datalist id="s-kommuner">${K.map(k => `<option value="${k.navn}${like.has(k.navn) ? `, ${k.fylke}` : ''}">`).join('')}</datalist></form>
<div class="s-filter" role="group" aria-label="Vis resultater">${NAVN.map((n, g) => `<button type="button" data-g="${g}" aria-pressed="true"><i style="background:${FARGE[g]}"></i>${n} <small>${norsk(K.reduce((s, k) => s + k.t[g], 0))}</small></button>`).join('')}</div></div>
<div class="s-ned"><button type="button" data-gjor="tilfeldig">Overrask meg</button><button type="button" data-gjor="hele" hidden>Hele Norge</button></div>
<div class="s-zoom"><button type="button" data-zoom="1" aria-label="Zoom inn">+</button><button type="button" data-zoom="-1" aria-label="Zoom ut">−</button></div>
<div class="s-info" role="status"></div><p class="s-dato">Dårligste resultat siste tre år. Tall fra ${dag}. ${['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'][mnd - 1]} ${aar}.</p>`;
  vindu.querySelector('.s-plass').replaceWith(el);
  const $ = s => el.querySelector(s), kart = $('.s-kart'), land = $('.s-land g'), lagFjes = $('.s-fjes'), info = $('.s-info'), felt = $('.s-sok input');
  const paa = new Set([0, 1, 2]); let v = { x: 0, y: 0, s: 1 }, B = 1, H = 1, valgt = null, anim = 0, merker = new Map(), hjem;
  const forslag = new Set([...el.querySelectorAll('option')].map(o => o.value));
  const boks = l => { const xs = l.map(k => k.x), ys = l.map(k => k.y); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  const MAKS = 1.1;
  const innenfor = n => { const s = Math.max(hjem ? hjem.s * .85 : 0, Math.min(MAKS, n.s)), hx = B / s / 2, hy = H / s / 2, kl = (a, h, m) => m < 2 * h ? m / 2 : Math.max(h, Math.min(m - h, a)); return { s, x: kl(n.x, hx, data.b), y: kl(n.y, hy, data.h) }; };
  // Plass til søket øverst og knappene nederst når kartet rammer inn noe.
  function ramme([x1, y1, x2, y2], maks = MAKS) {
    const bred = B >= 560, o = bred ? 50 : $('.s-topp').offsetHeight + 34, n = bred ? 50 : 70, b = 48, s = Math.min(maks, (B - 2 * b) / (x2 - x1 || 1), Math.max(60, H - o - n) / (y2 - y1 || 1));
    return { s, x: (x1 + x2) / 2 - (bred ? 60 / s : 0), y: (y1 + y2) / 2 + (n - o) / 2 / s };
  }

  let klynger = [], klyngeS = 0;
  function grupper() {
    const s = v.s, d = (B < 500 ? 44 : 60) / s, sett = K.map(k => ({ k, t: k.t.map((n, g) => paa.has(g) ? n : 0) })).map(q => ({ ...q, n: q.t[0] + q.t[1] + q.t[2] })).filter(q => q.n).sort((a, b) => b.n - a.n);
    klynger = [];
    for (const q of sett) {
      let best = null, ba = d;
      for (const c of klynger) { const a = Math.hypot(c.ax - q.k.x, c.ay - q.k.y); if (a < ba) ba = a, best = c; }
      if (best) { best.l.push(q.k); best.t = best.t.map((n, g) => n + q.t[g]); best.x += (q.k.x - best.x) * q.n / (best.n + q.n); best.y += (q.k.y - best.y) * q.n / (best.n + q.n); best.n += q.n; }
      else klynger.push({ l: [q.k], t: q.t, n: q.n, x: q.k.x, y: q.k.y, ax: q.k.x, ay: q.k.y });
    }
    // Midten flytter seg når kommuner slås sammen, så ta en runde til for dem som havnet for tett.
    for (let i = 0; i < klynger.length; i++) for (let j = i + 1; j < klynger.length; j++) {
      const a = klynger[i], b = klynger[j]; if (Math.hypot(a.x - b.x, a.y - b.y) > d * .85) continue;
      const n = a.n + b.n; Object.assign(a, { l: [...a.l, ...b.l], t: a.t.map((v, g) => v + b.t[g]), x: (a.x * a.n + b.x * b.n) / n, y: (a.y * a.n + b.y * b.n) / n, n }); klynger.splice(j, 1); j = i;
    }
    klyngeS = s;
    const nye = new Map(); lagFjes.replaceChildren(...klynger.map(c => {
      const id = c.l.map(k => k.nr).sort().join() + [...paa]; let b = merker.get(id);
      if (!b) {
        const st = Math.round((c.n >= 500 ? 64 : c.n >= 100 ? 55 : c.n >= 20 ? 48 : 42) * (B < 500 ? .8 : 1)), en = c.l.length === 1;
        b = document.createElement('button'); b.type = 'button'; b.className = 's-merke'; b.style.setProperty('--st', `${st}px`);
        b.setAttribute('aria-label', `${en ? c.l[0].navn : `${c.l.length} kommuner rundt ${c.l[0].navn}`}: ${c.n} steder${c.t[1] ? `, ${c.t[1]} med strekmunn` : ''}${c.t[2] ? `, ${c.t[2]} med sur munn` : ''}`);
        b.innerHTML = `${smultring(c.t, st)}<b>${kort(c.n)}</b>${en ? `<span>${c.l[0].navn}</span>` : ''}`;
      }
      b._c = c; nye.set(id, b); return b;
    })); merker = nye;
  }
  function tegn() {
    if (Math.abs(Math.log(v.s / klyngeS)) > .22) grupper();
    land.setAttribute('transform', `translate(${B / 2 - v.x * v.s} ${H / 2 - v.y * v.s}) scale(${v.s})`);
    for (const b of merker.values()) {
      const c = b._c, x = B / 2 + (c.x - v.x) * v.s, y = H / 2 + (c.y - v.y) * v.s, ute = x < -50 || y < -50 || x > B + 50 || y > H + 50;
      b.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; b.style.display = ute ? 'none' : ''; b.classList.toggle('valgt', c.l.length === 1 && c.l[0] === valgt); b.classList.toggle('navngitt', v.s > .22);
    }
    $('[data-gjor=hele]').hidden = v.s < hjem.s * 1.3; $('[data-zoom="1"]').disabled = v.s >= MAKS * .99; $('[data-zoom="-1"]').disabled = v.s <= hjem.s * .86;
  }
  function til(n) {
    n = innenfor(n); cancelAnimationFrame(anim);
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { v = n; grupper(); return tegn(); }
    const a = { ...v }, l = Math.log(n.s / a.s); let t0;
    anim = requestAnimationFrame(function steg(t) {
      t0 ??= t; const p = Math.min(1, (t - t0) / 650), g = p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2, s = a.s * Math.exp(l * g);
      // Flytt i takt med zoomen, så målet ikke sveiper forbi.
      const f = Math.abs(l) < .02 ? g : (1 / a.s - 1 / s) / (1 / a.s - 1 / n.s); v = { s, x: a.x + (n.x - a.x) * f, y: a.y + (n.y - a.y) * f };
      if (p < 1) anim = requestAnimationFrame(steg); else { v = n; grupper(); } tegn();
    });
  }
  function vis(k) {
    valgt = k; const n = k.t[0] + k.t[1] + k.t[2], pst = Math.round(k.t[0] / n * 100);
    info.innerHTML = `<button type="button" data-gjor="lukk" aria-label="Lukk">×</button><div>${smultring(k.t, 56)}<p><b>${k.navn}</b><small>${k.fylke}</small></p></div><p>${n === 1 ? '1 sted' : `${norsk(n)} steder`}, ${pst} % med smil</p><span class="s-stolpe">${k.t.map((m, g) => m ? `<i style="flex:${m};background:${FARGE[g]}"></i>` : '').join('')}</span><ul>${k.t.map((m, g) => `<li><i style="background:${FARGE[g]}"></i>${NAVN[g]} <b>${norsk(m)}</b></li>`).join('')}</ul><a href="${lenke(k)}">Se stedene på kartet</a>`;
    info.classList.add('vis'); tegn();
  }
  const lukk = () => { valgt = null; info.classList.remove('vis'); info.innerHTML = ''; tegn(); };
  const besok = k => { if (![0, 1, 2].some(g => paa.has(g) && k.t[g])) alleFilter(); vis(k); til({ x: k.x, y: k.y + (B < 560 ? 85 / .85 : 0), s: .85 }); };
  const filter = () => { el.querySelectorAll('[data-g]').forEach(b => b.setAttribute('aria-pressed', paa.has(+b.dataset.g))); grupper(); tegn(); };
  const alleFilter = () => { [0, 1, 2].forEach(g => paa.add(g)); filter(); };

  $('.s-sok').addEventListener('submit', e => {
    e.preventDefault(); const [n, f] = enkel(felt.value).split(',').map(s => s.trim()); if (!n) return;
    const k = K.find(k => k.sok === n && (!f || enkel(k.fylke) === f)) ?? K.find(k => k.sok.startsWith(n)) ?? K.find(k => k.sok.includes(n));
    if (k) { besok(k); felt.blur(); } else { lukk(); info.innerHTML = '<button type="button" data-gjor="lukk" aria-label="Lukk">×</button><p>Fant ingen kommune med det navnet.</p>'; info.classList.add('vis'); }
  });
  felt.addEventListener('input', () => { if (forslag.has(felt.value)) $('.s-sok').requestSubmit(); });
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.type === 'submit') return;
    if (b._c) { if (dratt) return; if (b._c.l.length === 1) return vis(b._c.l[0]); lukk(); const m = ramme(boks(b._c.l)); return til({ ...m, s: Math.max(m.s, v.s * 1.5) }); }
    if (b.dataset.zoom) til({ ...v, s: v.s * (b.dataset.zoom > 0 ? 1.8 : 1 / 1.8) });
    if (b.dataset.g) { // Som i kartet: første trykk viser bare det fjeset.
      const g = +b.dataset.g; if (paa.size === 3) { paa.clear(); paa.add(g); } else if (paa.has(g)) paa.delete(g); else paa.add(g);
      if (!paa.size) [0, 1, 2].forEach(g => paa.add(g)); filter();
    }
    if (b.dataset.gjor === 'lukk') lukk();
    if (b.dataset.gjor === 'hele') { lukk(); til(hjem); }
    if (b.dataset.gjor === 'tilfeldig') { const l = K.filter(k => k !== valgt && k.t[0] + k.t[1] + k.t[2] > 4); besok(l[Math.floor(Math.random() * l.length)]); }
  });

  // Dra med mus eller finger. Loddrette sveip på mobil ruller siden som vanlig (touch-action i demo.css).
  let drag = null, dratt = false;
  kart.addEventListener('pointerdown', e => { if (e.button) return; cancelAnimationFrame(anim); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, v: { ...v } }; dratt = false; });
  kart.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!dratt && Math.hypot(dx, dy) < 5) return; if (!dratt) { dratt = true; kart.setPointerCapture(e.pointerId); kart.classList.add('drar'); }
    v = innenfor({ s: v.s, x: drag.v.x - dx / v.s, y: drag.v.y - dy / v.s }); tegn();
  });
  const slipp = () => { if (!drag) return; drag = null; kart.classList.remove('drar'); if (v.s !== klyngeS) grupper(), tegn(); };
  kart.addEventListener('pointerup', slipp); kart.addEventListener('pointercancel', slipp);
  kart.addEventListener('wheel', e => { // Vanlig rulling flytter siden; knip eller ctrl/cmd zoomer.
    if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); cancelAnimationFrame(anim);
    const r = kart.getBoundingClientRect(), mx = e.clientX - r.left - B / 2, my = e.clientY - r.top - H / 2, s = Math.max(hjem.s * .85, Math.min(MAKS, v.s * Math.exp(-e.deltaY * .01)));
    v = innenfor({ s, x: v.x + mx / v.s - mx / s, y: v.y + my / v.s - my / s }); tegn();
  }, { passive: false });
  el.addEventListener('keydown', e => { if (e.key === 'Escape') lukk(); });

  new ResizeObserver(() => {
    const b = kart.clientWidth, h = kart.clientHeight; if (!b || !h || (b === B && h === H)) return;
    const hjemme = !hjem || Math.abs(v.s - hjem.s) < 1e-6; B = b; H = h; hjem = null; hjem = innenfor(ramme(boks(K))); v = hjemme ? { ...hjem } : innenfor(v); merker = new Map(); grupper(); tegn();
  }).observe(kart);
}
