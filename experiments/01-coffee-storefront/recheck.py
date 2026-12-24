"""Run from the directory containing both extracted site folders."""
import subprocess, os, tempfile, time, json, re, sys
from pathlib import Path
from urllib.parse import urlencode, urljoin, urlsplit
from urllib.request import build_opener, HTTPCookieProcessor, Request
from urllib.error import HTTPError
from http.cookiejar import CookieJar
from html.parser import HTMLParser
class Links(HTMLParser):
 def __init__(self): super().__init__(); self.paths=set()
 def handle_starttag(self,t,attrs):
  for k,v in attrs:
   if (k in ('href','src')) and v and v.startswith('/'): self.paths.add(v.split('#')[0])
def req(op,base,path,form=None):
 try:
  r=op.open(Request(base+path,data=urlencode(form).encode() if form is not None else None),timeout=5)
 except HTTPError as e: r=e
 with r: return r.status,r.geturl(),r.headers,r.read()
def run(label,site,port,entry,add,update,checkout,product,bag,item,updatekey):
 base=f'http://127.0.0.1:{port}'
 with tempfile.TemporaryDirectory() as tmp:
  proc=subprocess.Popen(['node',entry],cwd=site,env={**os.environ,'PORT':str(port),'DATA_DIR':tmp,'NODE_ENV':'production'},stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
  try:
   for _ in range(60):
    try: req(build_opener(),base,'/');break
    except Exception: time.sleep(.1)
   r={}
   op=build_opener(HTTPCookieProcessor(CookieJar()))
   s,_,h,body=req(op,base,'/');r['headers']={k:h[k] for k in ['Content-Security-Policy','X-Content-Type-Options','X-Frame-Options','Referrer-Policy','Permissions-Policy','Cross-Origin-Opener-Policy'] if h.get(k)}
   p=Links();p.feed(body.decode());seen={'/'};todo=list(p.paths);fail=[]
   while todo and len(seen)<200:
    path=todo.pop()
    if path in seen:continue
    seen.add(path);status,_,hdr,raw=req(op,base,path)
    if status!=200:fail.append([path,status])
    if status==200 and 'text/html' in hdr.get('Content-Type',''):
     q=Links();q.feed(raw.decode());todo.extend(q.paths-seen)
   r['crawl']={'paths':len(seen),'failures':fail,'truncated':bool(set(todo)-seen)}
   r['404']=req(op,base,'/not-a-real-page')[0]
   for n,quantity,click in [('direct_5',5,False),('change_5_without_update',1,False),('change_5_with_update',1,True)]:
    op=build_opener(HTTPCookieProcessor(CookieJar()))
    radd=req(op,base,add,{**item,'qty':quantity})
    if click: rupdate=req(op,base,update,{'key':updatekey,'qty':5})[0]
    else:rupdate=None
    invalid=req(op,base,checkout,{'email':'bad'})[0]
    fields={'name':'Test User','email':'test@example.invalid','street':'1 Test St','city':'Test City','state':'CA','zip':'92040','delivery':'ship'}
    status,url,_,receipt=req(op,base,checkout,fields)
    receipt=receipt.decode(); qty=(re.search(r'(\d+) × Las Peñas',receipt) if label=='vanilla' else re.search(r', (\d+) tins',receipt))
    actual=int(qty.group(1)) if qty else (1 if label=='iced-mocha' and 'Demo order' in receipt else None)
    r[n]={'add_status':radd[0],'update_status':rupdate,'invalid_checkout_status':invalid,'order_status':status,'expected_quantity':5,'actual_quantity':actual,'receipt_path':urlsplit(url).path}
   return r
  finally:proc.terminate();proc.wait(timeout=5)
root=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve()
r={}
r['vanilla']=run('vanilla',root/'vanilla-site',3011,'server.js','/cart/add','/cart/update','/order','/coffees/las-penas','/cart',{'coffee':'las-penas','size':'250','grind':'whole','repeat':'once'},'las-penas.250.whole.once')
r['iced-mocha']=run('iced-mocha',root/'iced-mocha-site',3012,'server/index.js','/bag/add','/bag/set','/checkout','/coffee/hum','/bag',{'slug':'hum','size':'250','grind':'whole','every':'0'},'hum.250.whole.0')
print(json.dumps(r,indent=2))
