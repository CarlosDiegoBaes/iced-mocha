# Worst-case font timing: delay each font by a set time, then read layout shift. Phone, tablet and desktop.
from playwright.sync_api import sync_playwright
import time
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for w,h in((375,812),(768,1024),(1440,900)):
        for slow in('app.js','anybody','both'):
            o=[]
            for u in('/','/coffee','/coffee/hum','/brew/pour-over'):
                c=b.new_context(viewport={'width':w,'height':h}); g=c.new_page()
                g.route(lambda u:'woff2' in u or 'app.js' in u,lambda r:(time.sleep(.7) if (slow=='both') or slow in r.request.url else None,r.continue_()))
                g.add_init_script("window.cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)cls+=e.value}).observe({type:'layout-shift',buffered:true})")
                g.goto('http://localhost:3002'+u); g.wait_for_timeout(1300); o.append(f"{u} {g.evaluate('cls'):.3f}"); c.close()
            print(w,'slow',slow,o)
    b.close()
