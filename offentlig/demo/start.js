// Starter demoene så snart siden er lastet, i rekkefølge ovenfra. Ruller noen dit først, starter den med en gang.
const startet = new Set();
async function start(d) {
  if (startet.has(d)) return; startet.add(d); se.unobserve(d);
  try {
    await (await import(`/demo/${d.dataset.demo}.js`)).default(d);
    d.classList.add('klar');
  } catch (feil) { console.error('Demoen startet ikke:', feil); }
}
const se = new IntersectionObserver(treff => treff.forEach(t => t.isIntersecting && start(t.target)), { rootMargin: '400px 0px' });
const alle = [...document.querySelectorAll('[data-demo]')], ro = () => new Promise(f => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 400 }) : setTimeout(f, 50));
alle.forEach(d => se.observe(d));
const resten = async () => { for (const d of alle) { await ro(); await start(d); } };
if (document.readyState === 'complete') resten(); else addEventListener('load', resten, { once: true });
