// En egen nedtrekksliste. Piltaster, Home, End, Enter, Escape og skriving virker som i en vanlig liste.
const HAKE = '<svg class="hake" viewBox="0 0 24 24" aria-hidden="true"><path d="m5.5 12.5 4.3 4.3 8.7-9.3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let teller = 0;

/** valg(): [{ id, tekst, html }], valgt(): id, knapp(): HTML-en på knappen, velg(id): kalles når noen velger noe nytt. */
export function velger(rot, { navn, valg, valgt, knapp, velg }) {
  const nr = `velger-${++teller}`; rot.classList.add('velger');
  rot.innerHTML = `<button type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="${nr}"><span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.5 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><ul id="${nr}" role="listbox" aria-label="${navn}" tabindex="-1" hidden></ul>`;
  const [apner, liste] = rot.children; let rader = [], aktiv = 0, skrevet = '', sist = 0;
  const marker = (i, rull = true) => {
    aktiv = Math.max(0, Math.min(rader.length - 1, i)); [...liste.children].forEach((r, j) => r.classList.toggle('aktiv', j === aktiv));
    liste.setAttribute('aria-activedescendant', `${nr}-${aktiv}`);
    if (rull) { const r = liste.children[aktiv]; if (r.offsetTop < liste.scrollTop) liste.scrollTop = r.offsetTop - 6; else if (r.offsetTop + r.offsetHeight > liste.scrollTop + liste.clientHeight) liste.scrollTop = r.offsetTop + r.offsetHeight - liste.clientHeight + 6; }
  };
  const apne = () => {
    rader = valg(); const na = valgt();
    liste.innerHTML = rader.map((r, i) => `<li id="${nr}-${i}" role="option" aria-selected="${r.id === na}" style="--i:${i}">${r.html}${HAKE}</li>`).join('');
    liste.hidden = false; apner.setAttribute('aria-expanded', 'true'); liste.focus({ preventScroll: true }); marker(Math.max(0, rader.findIndex(r => r.id === na)));
    document.addEventListener('pointerdown', utenfor, true);
  };
  const lukk = (fokus = true) => { if (liste.hidden) return; liste.hidden = true; apner.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', utenfor, true); if (fokus) apner.focus({ preventScroll: true }); };
  const utenfor = e => { if (!rot.contains(e.target)) lukk(false); };
  const ta = i => { const r = rader[i]; lukk(); if (r && r.id !== valgt()) velg(r.id); };
  apner.addEventListener('click', () => liste.hidden ? apne() : lukk());
  apner.addEventListener('keydown', e => { if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && liste.hidden) { e.preventDefault(); apne(); } });
  liste.addEventListener('click', e => { const r = e.target.closest('li'); if (r) ta([...liste.children].indexOf(r)); });
  liste.addEventListener('pointermove', e => { const r = e.target.closest('li'); if (r) { const i = [...liste.children].indexOf(r); if (i !== aktiv) marker(i, false); } });
  liste.addEventListener('focusout', e => { if (!rot.contains(e.relatedTarget)) lukk(false); });
  liste.addEventListener('keydown', e => {
    const flytt = { ArrowDown: aktiv + 1, ArrowUp: aktiv - 1, Home: 0, End: rader.length - 1, PageDown: aktiv + 5, PageUp: aktiv - 5 }[e.key];
    if (flytt !== undefined) { e.preventDefault(); marker(flytt); }
    else if (e.key === 'Enter' || (e.key === ' ' && Date.now() - sist > 700)) { e.preventDefault(); ta(aktiv); }
    else if (e.key === 'Escape') { e.preventDefault(); lukk(); }
    else if (e.key === 'Tab') lukk();
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault(); skrevet = Date.now() - sist > 700 ? e.key : skrevet + e.key; sist = Date.now(); const q = skrevet.toLowerCase(), fra = q.length === 1 ? aktiv + 1 : aktiv;
      const i = rader.map((_, j) => (fra + j) % rader.length).find(j => rader[j].tekst.toLowerCase().startsWith(q)); if (i !== undefined) marker(i);
    }
  });
  const oppdater = () => { const t = knapp(); if (apner.firstChild.innerHTML !== t) apner.firstChild.innerHTML = t; apner.setAttribute('aria-label', `${navn}: ${apner.firstChild.textContent}`); };
  oppdater(); return { oppdater };
}
