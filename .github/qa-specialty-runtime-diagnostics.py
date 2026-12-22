"""Branch-only comparison of exact baseline and candidate runtime observer errors."""
import functools,http.server,sys,threading,re,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve();label=sys.argv[2]
html=(root/'index.html').read_text('utf-8')
starts=[0]
for m in re.finditer('\n',html): starts.append(m.end())
def script_excerpt(stack):
 m=re.search(r'http://127\.0\.0\.1:\d+/[^\s)]*?:(\d+):(\d+)',stack or '')
 if not m:return {}
 ln,col=map(int,m.groups())
 if ln<1 or ln>len(starts):return {"line":ln,"column":col}
 off=starts[ln-1]+col-1
 pos=html.rfind('<script',0,off);end=html.find('>',pos)
 return {"line":ln,"column":col,"script":html[pos:end+1][:180],"code":html[max(0,off-100):off+130]}
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}/"
with sync_playwright() as p:
 b=p.chromium.launch(channel="chrome",headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
 for site,pagekey in [('bach','home'),('phuc','home'),('tth','home'),('architecture','home'),('catalog','home')]:
  page=b.new_page(viewport={'width':1440,'height':900})
  errors=[]
  def record(e):
   stack=str(getattr(e,'stack',''));errors.append({'message':str(e),'stack':stack.splitlines()[:3],**script_excerpt(stack)})
  page.on('pageerror',record)
  page.goto(base+f"?site={site}&page={pagekey}&lang=vi",wait_until='domcontentloaded',timeout=90000)
  page.wait_for_timeout(1200)
  print("SPECIALTY_RUNTIME_COMPARE",json.dumps({'release':label,'site':site,'page':pagekey,'errors':errors},ensure_ascii=False),flush=True)
  page.close()
 b.close()
