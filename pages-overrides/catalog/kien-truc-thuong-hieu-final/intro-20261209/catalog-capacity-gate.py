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
dossier_records=[]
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
        # The three dossier cards must be tested through actual clicks, not just matching hrefs.
        for label,route in [("Kiến trúc & hành trình","home"),("Dữ liệu & vận hành","data"),("Kiểm soát y khoa & pháp lý","legal")]:
            page.goto(base+"?site=catalog&page=home&lang=vi",wait_until="domcontentloaded",timeout=90000)
            card=page.locator(".cat-card").filter(has_text=label)
            card.get_by_role("button",name="Mở hồ sơ",exact=True).click()
            page.locator("main #"+route+".view").wait_for(state="visible",timeout=25000)
            assert ("page="+route) in page.url,(width,label,route,page.url)
            visible_views=page.locator("main .view:visible").evaluate_all("(els)=>els.map(e=>e.id)")
            assert visible_views == [route],(width,label,route,visible_views)
            dossier_records.append({"width":width,"label":label,"route":route})
        page.close()
    browser.close()
print("CATALOG_CAPACITY_GATE",json.dumps(records,ensure_ascii=False))
print("CATALOG_DOSSIER_LINK_GATE",json.dumps(dossier_records,ensure_ascii=False))
