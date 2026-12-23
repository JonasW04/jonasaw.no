// Bygger siden til dist/. Ingen avhengigheter: node bygg.mjs
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { meg, hovedprosjekter, flereProsjekter } from './prosjekter.mjs';
import { motiver } from './motiver.mjs';
import { telefon } from './offentlig/demo/varde.js';

const rot = new URL('.', import.meta.url).pathname;
const url = 'https://jonasaw.no';

// Bilder, skrifter og demoer havner i /v/<sum av innholdet>/ og kan mellomlagres for alltid. Skriv stiene som /img/…, /skrift/… og /demo/….
const MAPPER = ['demo', 'img', 'skrift'];
const sum = createHash('sha256');
for (const m of MAPPER) for (const f of readdirSync(`${rot}offentlig/${m}`, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => `${f.parentPath}/${f.name}`).sort()) sum.update(f.slice(rot.length)).update(readFileSync(f));
const versjon = `/v/${sum.digest('hex').slice(0, 10)}`;
const stier = s => s.replace(/(["'(`])\/(demo|img|skrift)\//g, `$1${versjon}/$2/`);
const css = f => readFileSync(`${rot}offentlig/${f}`, 'utf8').trim();
const h = s => String(s).replace(/[&<>"]/g, t => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[t]).replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0');
const motiv = p => {
  if (p.motiv && !motiver[p.motiv]) throw new Error(`${p.navn}: fant ikke motivet «${p.motiv}» i motiver.mjs`);
  return motiver[p.motiv] ?? `<span class="motiv bokstav" aria-hidden="true">${h(p.navn[0])}</span>`;
};
const bilde = ([fil, b, hoyde, alt], forst) => {
  if (!existsSync(`${rot}offentlig/img/${fil}`)) throw new Error(`Bildet offentlig/img/${fil} finnes ikke`);
  return `<img src="/img/${fil}" width="${b}" height="${hoyde}" alt="${h(alt)}"${forst ? '' : ' loading="lazy"'} decoding="async">`;
};
const farger = ([bg, ink, knapp, knappInk], ekstra = '') => `--bg:${bg};--ink:${ink}${knapp ? `;--knapp:${knapp};--knappink:${knappInk}` : ''}${ekstra}`;

const felt = p => `<a class="felt ${p.id}" href="#${p.id}" style="${farger([p.feltfarge ?? p.farger[0], p.farger[1]], `;--skrift:${h(p.skrift)}`)}">${motiv(p)}<b>${h(p.navn)}</b><span>${h(p.kort)}</span></a>`;

const visning = p => {
  // Disse demoene tegner alt selv, så skjermbildene lastes ikke.
  if (p.demo?.[0] === 'varde') return `<div class="telefoner">${['idag', 'kalender'].map(f => `<div class="iphone">${telefon(f)}</div>`).join('')}</div>`;
  if (p.demo?.[0] === 'smil') return `<div class="vindu"><div class="s-plass"></div><noscript>${bilde(p.bilder[0])}</noscript></div>`;
  const b = p.bilder.map(x => bilde(x, p.demo));
  if (p.visning === 'telefoner') return `<div class="telefoner">${b.map(x => `<div class="iphone">${x}</div>`).join('')}</div>`;
  if (p.visning === 'ipad' || p.visning === 'vindu') return `<div class="${p.visning}">${b[0]}</div>`;
  throw new Error(`${p.navn}: ukjent visning «${p.visning}»`);
};

// p.demo: [navn på filen i offentlig/demo, hint over demoen]. Bildene vises til demoen er klar.
const demo = p => p.demo ? `<div class="demo" data-demo="${p.demo[0]}"><p class="prov">${h(p.demo[1])}</p>${visning(p)}</div>` : visning(p);

const stor = p => `<section class="stor ${p.id}" id="${p.id}" style="${farger(p.farger, `;--skrift:${h(p.skrift)}`)}"><div class="rad"><div class="tekst"><h2>${h(p.navn)}</h2><p class="inn">${h(p.tekst)}</p>
${p.punkter ? `<ul>${p.punkter.map(x => `<li>${h(x)}</li>`).join('')}</ul>` : ''}${p.tall ? `<div class="tall">${p.tall.map(([t, n]) => `<p><b>${h(t)}</b>${h(n)}</p>`).join('')}</div>` : ''}
<p class="laget">${h(p.laget)}</p><p class="knapper">${p.lenker.map(([t, l]) => `<a href="${h(l)}">${h(t)}</a>`).join('')}${p.merknad ? `<span>${h(p.merknad)}</span>` : ''}</p></div>
${demo(p)}</div></section>`;

const liten = p => {
  const inni = `${motiv(p)}<div><h3>${h(p.navn)}</h3><p>${h(p.tekst)}</p><p class="laget">${h(p.laget)}</p></div>`;
  return `<li style="${farger(p.farger)}">${p.lenke ? `<a href="${h(p.lenke)}">${inni}</a>` : `<div class="u">${inni}</div>`}</li>`;
};

const lenker = `<a href="${meg.github}">GitHub</a><a href="${meg.linkedin}">LinkedIn</a><a href="mailto:${meg.epost}">${meg.epost}</a>`;
const beskrivelse = `${meg.navn} lager apper og nettjenester: ${hovedprosjekter.map(p => p.navn).join(', ').replace(/, ([^,]*)$/, ' og $1')}.`;
const person = { '@context': 'https://schema.org', '@type': 'Person', name: meg.navn, url, email: `mailto:${meg.epost}`, sameAs: [meg.github, meg.linkedin], affiliation: { '@type': 'CollegeOrUniversity', name: 'NTNU' } };
const hode = (tittel, ekstra = '') => `<!DOCTYPE html>
<html lang="nb"><head><meta charset="utf-8"><title>${h(tittel)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#ffffff"><meta name="color-scheme" content="light">
<link rel="icon" href="/ikon.svg" type="image/svg+xml">${['figtree', 'nunito', 'stix-two-text'].map(f => `<link rel="preload" href="/skrift/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('')}<style>${css('stil.css')}</style>${ekstra}</head>`;

const side = `${hode(meg.navn, `${hovedprosjekter.some(p => p.demo) ? `<style>${css('demo/demo.css')}</style><script type="module" src="/demo/start.js"></script>${[...hovedprosjekter.filter(p => p.demo).map(p => p.demo[0]), 'varde-tolk'].map(d => `<link rel="modulepreload" href="/demo/${d}.js" fetchpriority="low">`).join('')}` : ''}
<meta name="description" content="${h(beskrivelse)}"><link rel="canonical" href="${url}/">
<meta property="og:type" content="website"><meta property="og:locale" content="nb_NO"><meta property="og:url" content="${url}/"><meta property="og:title" content="${h(meg.navn)}"><meta property="og:description" content="${h(beskrivelse)}"><meta property="og:image" content="${url}/deling.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`)}
<body><div class="topp"><header><div><h1>${h(meg.navn)}</h1><p>${h(meg.intro)}</p></div><nav aria-label="Kontakt">${lenker}</nav></header>
<nav class="felter" aria-label="Hovedprosjekter">${hovedprosjekter.map(felt).join('')}</nav></div>
<main>${hovedprosjekter.map(stor).join('\n')}
${flereProsjekter.length ? `<section class="flere" id="flere"><div class="bredde"><h2>Flere prosjekter</h2><ul>${flereProsjekter.map(liten).join('\n')}</ul></div></section>` : ''}</main>
<footer id="kontakt"><div class="bredde"><h2>Kontakt</h2><p>${lenker}</p></div></footer></body></html>`;

rmSync(`${rot}dist`, { recursive: true, force: true });
mkdirSync(`${rot}dist`);
for (const f of ['ikon.svg', 'deling.png']) cpSync(`${rot}offentlig/${f}`, `${rot}dist/${f}`);
for (const m of MAPPER) cpSync(`${rot}offentlig/${m}`, `${rot}dist${versjon}/${m}`, { recursive: true });
rmSync(`${rot}dist${versjon}/demo/demo.css`);
for (const f of readdirSync(`${rot}offentlig/demo`).filter(f => f.endsWith('.js'))) writeFileSync(`${rot}dist${versjon}/demo/${f}`, stier(readFileSync(`${rot}offentlig/demo/${f}`, 'utf8')));
writeFileSync(`${rot}dist/index.html`, stier(side));
writeFileSync(`${rot}dist/404.html`, stier(`${hode('Fant ikke siden')}<body class="mangler"><main><h1>Denne siden finnes ikke</h1><p><a href="/">Til forsiden</a></p></main></body></html>`));
writeFileSync(`${rot}dist/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${url}/sitemap.xml\n`);
writeFileSync(`${rot}dist/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url}/</loc></url></urlset>`);
console.log(`Bygget: ${hovedprosjekter.length} hovedprosjekter, ${flereProsjekter.length} mindre`);
