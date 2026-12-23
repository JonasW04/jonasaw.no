// Gjør skjermbildene levende når de nærmer seg skjermen. Uten JavaScript blir bildene stående.
const se = new IntersectionObserver(treff => treff.forEach(async t => {
  if (!t.isIntersecting) return;
  se.unobserve(t.target);
  try {
    const { default: start } = await import(`/demo/${t.target.dataset.demo}.js`);
    await start(t.target);
    t.target.classList.add('klar');
  } catch (feil) { console.error('Demoen startet ikke:', feil); }
}), { rootMargin: '600px 0px' });
document.querySelectorAll('[data-demo]').forEach(d => se.observe(d));
