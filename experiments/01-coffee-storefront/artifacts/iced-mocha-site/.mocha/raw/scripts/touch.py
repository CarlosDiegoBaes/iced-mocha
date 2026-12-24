import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); c=b.new_context(viewport={'width':375,'height':812},has_touch=True,is_mobile=True,device_scale_factor=2); g=c.new_page(); g.goto('http://localhost:3002/'); g.wait_for_timeout(500)
    d=c.new_cdp_session(g); q=g.locator('.at-whistle').bounding_box(); x,y=q['x']+q['width']/2,q['y']+q['height']/2; t=g.locator('.at-chime').bounding_box(); X,Y=t['x']+t['width']/2,t['y']+t['height']/2
    T=lambda k,x=None,y=None:d.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':x,'y':y}] if x is not None else []})
    T('touchStart',x,y)
    for i in range(1,16): T('touchMove',x+(X-x)*i/15,y+(Y-y)*i/15); g.wait_for_timeout(16)
    T('touchEnd'); g.wait_for_timeout(500); print('touch drag whistle->chime:',g.evaluate("[document.querySelector('[name=slug]:checked').value,scrollY]"))
    T('touchStart',60,300)
    for i in range(1,16): T('touchMove',60,300-i*15); g.wait_for_timeout(16)
    T('touchEnd'); g.wait_for_timeout(700); print('swipe on empty table scrolls page:',g.evaluate('scrollY')); 
    g.goto('http://localhost:3002/coffee/racket'); g.tap('.buy .btn'); g.wait_for_selector('.toast:not(:empty)'); g.screenshot(path=sys.argv[1]+'/toast-375.png')
    c.close(); b.close()
