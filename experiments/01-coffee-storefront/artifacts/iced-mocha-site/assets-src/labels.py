# Draws the wraparound tin labels. Usage: python labels.py <outdir>
import sys, json, os
from playwright.sync_api import sync_playwright
C=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'coffees.json')))
here=os.path.dirname(os.path.abspath(__file__)); out=sys.argv[1]
JS='''c=>{const t=(c.loud-1)/9,l=document.getElementById('l');l.style.background=c.tin;l.style.color=c.ink;
l.innerHTML=`<div class=s style="top:90px"><span>Loudspoon</span><span>${c.loud}/10</span></div><div class=n>${c.name}</div><div class=s style="bottom:90px"><span>${c.country}</span><span>250 g</span></div>`;
const n=l.querySelector('.n');n.style.fontStretch=(50+t*100)+'%';n.style.fontWeight=300+t*600;let f=200;n.style.fontSize=f+'px';f=Math.min(470,f*960/n.offsetWidth);n.style.fontSize=f+'px';n.style.top=(520-f*.52)+'px'}'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=b.new_page(viewport={'width':3000,'height':1060}); g.goto('file://'+here+'/labels.html')
    for c in C:
        g.evaluate(JS,c); g.wait_for_timeout(250); g.evaluate(JS,c); g.screenshot(path=f"{out}/label-{c['slug']}.png")
    b.close()
