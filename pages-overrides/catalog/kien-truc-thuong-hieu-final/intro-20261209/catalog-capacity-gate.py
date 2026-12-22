"""Browser release gate for the approved section placement and dossier."""
import functools, http.server, json, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve()
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}/"
records=[]
with sync_playwright() as p:
    browser=p.chromium.launch(channel="chrome",headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
    for width in [1440,390]:
        page=browser.new_page(viewport={"width":width,"height":900})
        for site in ["bach","tri","chau","thao","phuc","tam","tth"]:
            page.goto(base+f"?site={site}&page=home&lang=vi",wait_until="domcontentloaded",timeout=90000)
            page.locator("main .sp-offers-home").wait_for(state="visible",timeout=25000)
            # Wait for the runtime transformation, not just source HTML.
            page.wait_for_timeout(400)
            home=page.evaluate("""()=>{const offer=document.querySelector('main .sp-offers-home');
              return {titles:[...document.querySelectorAll('main h2,main h3')].map(e=>e.innerText.trim()),
              capacity:document.querySelectorAll('main [data-about-clinical],main [data-about-hospital],main .sp26-caplinks').length,
              next:offer?.nextElementSibling?.querySelector('h2')?.innerText||''}}""")
            assert not home["capacity"] and not any(t.startswith(("Năng lực y khoa","Năng lực bệnh viện","Năng lực và cơ sở vật chất")) for t in home["titles"]),(site,width,home)
            assert "gói khám" in home["next"].lower(),(site,width,home["next"])
            page.goto(base+f"?site={site}&page=about&lang=vi",wait_until="domcontentloaded",timeout=90000)
            page.locator("main [data-about-clinical]").wait_for(state="visible",timeout=25000)
            page.locator("main [data-about-hospital]").wait_for(state="visible",timeout=25000)
            records.append({"site":site,"width":width,"home_capacity":0,"about_both":True,"offers_before_package":True})
        page.close()
    browser.close()
print("CATALOG_CAPACITY_GATE",json.dumps(records,ensure_ascii=False))
