import sys,json,os
from playwright.sync_api import sync_playwright
out=sys.argv[1]; os.makedirs(out,exist_ok=True); B='http://localhost:3002'
axe=open(os.path.dirname(os.path.abspath(__file__))+'/node_modules/axe-core/axe.min.js').read()
pages=['/','/coffee','/coffee?brew=espresso&taste=fruit','/coffee/hush','/coffee/brass','/coffee/racket','/subscribe','/brew','/brew/pour-over','/brew/espresso','/brew/pour-over?coffee=chime','/roastery','/delivery','/contact','/contact?sent=1','/bag','/checkout','/nope']
R={'axe':{},'console':[],'overflow':[],'journeys':{},'small_targets':{}}
def J(k,v): R['journeys'][k]=v; print(k,'->',v)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for w,h in((375,812),(768,1024),(1440,900)):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=w<1000,bypass_csp=True); g=c.new_page(); cur=['']
        g.on('console',lambda m:R['console'].append([w,cur[0],m.type,m.text]) if m.type in('error','warning') else None); g.on('pageerror',lambda e:R['console'].append([w,cur[0],'exception',str(e)]))
        g.goto(B+'/coffee/hum'); g.click('.buy .btn'); g.wait_for_selector('.toast:not(:empty)')
        for u in pages:
            cur[0]=u; g.goto(B+u); g.wait_for_timeout(250)
            o=g.evaluate('document.documentElement.scrollWidth-innerWidth')
            if o>0:R['overflow'].append([w,u,o])
            g.evaluate(axe); r=g.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']})")
            R['axe'][f'{w} {u}']=[[v['id'],v['impact'],len(v['nodes']),v['nodes'][0]['html'][:140],v['nodes'][0].get('failureSummary','')[:220]] for v in r['violations']]
        c.close()
    # keyboard only, desktop
    c=b.new_context(viewport={'width':1440,'height':900}); g=c.new_page(); g.goto(B+'/')
    def tab_to(sel,n=80):
        for i in range(n):
            g.keyboard.press('Tab')
            if g.evaluate('s=>document.activeElement.matches(s)',sel): return True
        return False
    ok=tab_to('[name=slug]'); g.keyboard.press('ArrowRight'); chosen=g.evaluate("document.querySelector('[name=slug]:checked').value"); vis=g.locator('.answer:visible').count()
    ok2=tab_to('.answers button'); g.keyboard.press('Enter'); g.wait_for_selector('.toast:not(:empty)'); J('kbd choose+add',[ok,chosen,vis,ok2,g.inner_text('.toast')])
    g.goto(B+'/bag'); ok=tab_to('.summary .btn'); g.keyboard.press('Enter'); g.wait_for_url('**/checkout')
    ok3=tab_to('form.stack .btn'); g.keyboard.press('Enter'); g.wait_for_selector('.formerr'); J('kbd empty checkout',[ok,ok3,g.inner_text('.formerr p'),g.evaluate("document.activeElement.className")])
    for s,v in(('#email','a@example.com'),('#name','Ana Cruz'),('#street','1 Test St'),('#city','Lakeside')): g.focus(s); g.keyboard.type(v)
    g.focus('#state'); g.keyboard.type('CA'); g.focus('#zip'); g.keyboard.type('92040'); g.keyboard.press('Enter'); g.wait_for_url('**/order/*'); J('kbd order',[g.inner_text('h1'),g.inner_text('[data-count]')]); g.screenshot(path=out+'/order-1440.png',full_page=True); c.close()
    # touch, phone
    c=b.new_context(viewport={'width':375,'height':812},has_touch=True,is_mobile=True,device_scale_factor=2); g=c.new_page(); g.goto(B+'/'); g.wait_for_timeout(400)
    miss=[]; S=['hush','murmur','chime','hum','whistle','doorbell','brass','racket']
    for a in S:
        for t in S:
            if a==t: continue
            g.evaluate("a=>{document.querySelector(`[value=${a}]`).checked=true}",a); g.evaluate("t=>document.querySelector(`.at-${t}`).scrollIntoView({block:'center'})",t); g.wait_for_timeout(500 if a!=S[0] else 550)
            q=g.locator('.at-'+t).bounding_box(); g.touchscreen.tap(q['x']+q['width']/2,q['y']+q['height']/2); 
            if g.evaluate("document.querySelector('[name=slug]:checked').value")!=t: miss.append(a+'>'+t)
    J('phone taps missed (of 56)',miss)
    J('phone link to coffee page from answer',g.locator('.answer:visible a:visible').count())
    g.tap('.answers button'); g.wait_for_selector('.toast:not(:empty)'); g.tap('.toast a'); g.wait_for_url('**/bag'); g.wait_for_timeout(300); g.screenshot(path=out+'/bag-375.png',full_page=True); g.tap('.summary .btn'); g.wait_for_url('**/checkout'); g.tap('form.stack .btn'); g.wait_for_selector('.formerr'); g.screenshot(path=out+'/checkout-375.png',full_page=True)
    for s,v in(('#email','a@example.com'),('#name','Ana Cruz'),('#street','1 Test St'),('#city','Lakeside'),('#zip','92040')): g.fill(s,v)
    g.select_option('#state','CA'); g.tap('form.stack .btn'); g.wait_for_url('**/order/*'); g.screenshot(path=out+'/order-375.png',full_page=True); J('phone order',g.inner_text('h1')); c.close()
    # drag, timer, live total, no JS, zoom text, reduced motion
    c=b.new_context(viewport={'width':1440,'height':900}); g=c.new_page(); g.goto(B+'/'); g.wait_for_timeout(500)
    q=g.locator('.bowl.at-whistle').bounding_box(); t=g.locator('.bowl.at-racket').bounding_box(); g.mouse.move(q['x']+q['width']/2,q['y']+q['height']/2); g.mouse.down(); g.mouse.move(t['x'],t['y']+60,steps=20); g.screenshot(path=out+'/drag-1440.png'); g.mouse.up(); g.wait_for_timeout(600); J('drag to racket',[g.evaluate("document.querySelector('[name=slug]:checked').value"),g.locator('.answer:visible .aname').inner_text()])
    g.goto(B+'/coffee/hum'); g.check('[name=size][value="1000"]',force=True); g.select_option('[name=every]','2'); g.check('[name=grind][value=espresso]',force=True); J('live total 1kg sub',[g.inner_text('[data-total]'),g.locator('[data-ground]').is_visible()])
    g.fill('[name=qty]','99'); J('html qty guard',g.evaluate("document.querySelector('form[data-price]').checkValidity()"))
    g.goto(B+'/brew/aeropress'); g.evaluate("()=>{let o=performance.now.bind(performance),s=o();performance.now=()=>s+(o()-s)*20}"); g.fill('#dose','18'); g.click('[data-start]'); g.wait_for_timeout(1500); g.screenshot(path=out+'/timer-1440.png',full_page=True); mid=[g.inner_text('[data-clock]'),g.inner_text('.now h2')]; g.click('[data-start]'); a=g.inner_text('[data-clock]'); g.wait_for_timeout(500); J('timer',[g.inner_text('[data-water]'),mid,'paused',a==g.inner_text('[data-clock]')]); g.click('[data-start]'); g.wait_for_timeout(8000); J('timer end',[g.inner_text('[data-clock]'),g.inner_text('.now h2')]); c.close()
    c=b.new_context(viewport={'width':1440,'height':900},java_script_enabled=False); g=c.new_page(); g.goto(B+'/'); g.locator('[value=brass]').check(force=True); v=g.locator('.answer:visible .aname').inner_text(); g.click('.answers button'); J('no JS',[v,g.url,g.inner_text('.lines h2')]); c.close()
    c=b.new_context(viewport={'width':720,'height':450},reduced_motion='reduce'); g=c.new_page(); o=[]
    for u in pages: 
        g.goto(B+u); d=g.evaluate('document.documentElement.scrollWidth-innerWidth'); 
        if d>0:o.append([u,d])
    g.goto(B+'/'); J('200% zoom overflow',o); J('reduced motion spoon transition',g.evaluate("getComputedStyle(document.querySelector('.spoon')).transitionDuration")); g.set_viewport_size({'width':320,'height':640}); o=[]
    for u in pages:
        g.goto(B+u); d=g.evaluate('document.documentElement.scrollWidth-innerWidth')
        if d>0:o.append([u,d])
    J('320px overflow',o); c.close(); b.close()
json.dump(R,open(out+'/audit.json','w'),indent=1)
print('overflow',R['overflow']); print('console',[x for x in R['console']])
s={}
for k,v in R['axe'].items():
    for x in v: s.setdefault(x[0]+' '+str(x[1]),[]).append(k); s[x[0]+' '+str(x[1])+' eg']=x[3:]
for k,v in s.items(): print('axe',k,v if k.endswith('eg') else (len(v),v[:4]))
