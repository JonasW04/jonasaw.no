"""Lager en selvstendig kopi av dist/index.html til bildevisning: forhandsvis.py <bredde> <høyde>"""
import re,sys,pathlib
rot=pathlib.Path(__file__).resolve().parent.parent;d=rot/'dist'
b,h=map(int,sys.argv[1:])
s=(d/'index.html').read_text();css=(d/'stil.css').read_text()
css=re.sub(r'@font-face \{.*?\}','',css,flags=re.S)
G='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400..900&family=Nunito:wght@900&family=STIX+Two+Text:wght@600&display=swap">'
s=s.replace('<link rel="stylesheet" href="/stil.css">',G+'<style>'+css+'html{padding:0!important}</style>')
for m in('img','skrift'): s=re.sub(rf'(["(])/{m}/',lambda x:f'{x[1]}{d}/{m}/',s)
s=re.sub(r'(\d+)s?vh',lambda m:f'{int(m[1])*h/100:.0f}px',s).replace(' loading="lazy"','').replace(' decoding="async"','')
(rot/'.tmp'/f'side-{b}.html').write_text(s)
