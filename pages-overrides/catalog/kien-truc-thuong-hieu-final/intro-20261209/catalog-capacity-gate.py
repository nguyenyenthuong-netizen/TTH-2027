"""Browser release gate for the approved section placement and dossier."""
import functools, http.server, json, os, sys, threading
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
service_records=[]
package_records=[]
health_records=[]
architecture_records=[]
registry_records=[]
doctor_records=[]
icon_records=[]
errors=[]
artifacts=Path("artifacts/specialty-catalogue-qa")
artifacts.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(channel="chrome",headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
    for width in [int(x) for x in os.getenv('SP_QA_WIDTHS','1440,390').split(',')]:
        page=browser.new_page(viewport={"width":width,"height":900})
        page.on("pageerror",lambda e: (errors.append((page.url,str(e))),print("SP_RUNTIME_ERROR",str(e),flush=True)))
        def assert_booking_icons(site,route):
            page.wait_for_timeout(200)
            icons=page.evaluate("""()=>[...document.querySelectorAll('[data-specialty-book-icon]')].filter(e=>e.offsetWidth&&e.offsetHeight).map(e=>{const b=getComputedStyle(e,'::before'),a=getComputedStyle(e,'::after');const explicit=[...e.querySelectorAll('svg,img,.icon-calendar,.calendar-icon,[data-lucide=calendar]')].filter(x=>!x.parentElement?.closest('svg,img,.icon-calendar,.calendar-icon,[data-lucide=calendar]')&&getComputedStyle(x).display!=='none'&&x.getClientRects().length).length;return {text:e.innerText.trim().slice(0,80),count:(b.content!=='none'&&b.display!=='none'?1:0)+explicit+(/[📅📆🗓]/u.test(e.innerText)?1:0),arrow:a.content!=='none'&&a.display!=='none'}})""")
            assert icons and all(x["count"]==1 and not x["arrow"] for x in icons),(site,width,route,"duplicate booking icon",icons)
            icon_records.append({"site":site,"width":width,"route":route,"count":len(icons)})
        for site in ["bach","tri","chau","thao","phuc","tam","tth"]:
            print("SP_QA_SITE",site,width,flush=True)
            page.goto(base+f"?site={site}&page=home&lang=vi",wait_until="domcontentloaded",timeout=90000)
            try:
                page.locator("main .sp-offers-home").wait_for(state="visible",timeout=25000)
            except Exception:
                print("SP_LOAD_DIAG",page.title(),page.url,page.locator("body").inner_text()[:1500],flush=True)
                raise
            # Wait for the runtime transformation, not just source HTML.
            page.wait_for_timeout(400)
            assert_booking_icons(site,"home")
            home=page.evaluate("""()=>{const offer=document.querySelector('main .sp-offers-home');
              return {titles:[...document.querySelectorAll('main h2,main h3')].map(e=>e.innerText.trim()),
              capacity:document.querySelectorAll('main [data-about-clinical],main [data-about-hospital],main .sp26-caplinks').length,
              next:offer?.nextElementSibling?.querySelector('h2')?.innerText||''}}""")
            assert not home["capacity"] and not any(t.startswith(("Năng lực y khoa","Năng lực bệnh viện","Năng lực và cơ sở vật chất")) for t in home["titles"]),(site,width,home)
            assert "gói khám" in home["next"].lower(),(site,width,home["next"])
            offer_layout=page.evaluate("""()=>{const grid=document.querySelector('main .sp-offers-home .sp-offer-grid'),g=grid.getBoundingClientRect(),cards=[...grid.querySelectorAll(':scope>.sp-offer-card')];return {count:cards.length,visible:cards.filter(c=>{const b=c.getBoundingClientRect();return b.left>=g.left-2&&b.right<=g.right+2}).length,geometry:cards.map(c=>{const b=c.getBoundingClientRect(),f=c.querySelector('figure').getBoundingClientRect(),t=c.querySelector('.rt-package-body').getBoundingClientRect();return {w:b.width,h:b.height,ratio:f.width/f.height,fullWidth:Math.abs(f.width-b.width)<=4,copyBelow:t.top>=f.bottom-2,copyRight:t.left>=f.right-4,overlapY:Math.min(f.bottom,t.bottom)-Math.max(f.top,t.top)>10,overflow:c.scrollWidth>c.clientWidth+3,fit:getComputedStyle(c.querySelector('img')).objectFit}})}}""")
            assert offer_layout["count"]>=3 and offer_layout["visible"]==1,(site,width,offer_layout)
            assert all(abs(x["ratio"]-16/9)<.03 and x["fit"]=="contain" and not x["overflow"] and (x["copyRight"] and x["overlapY"] if width>740 else x["fullWidth"] and x["copyBelow"]) for x in offer_layout["geometry"]),(site,width,offer_layout)
            assert max(x["h"] for x in offer_layout["geometry"])-min(x["h"] for x in offer_layout["geometry"])<=2,(site,width,"offer cards inconsistent",offer_layout)
            page.locator("main .sp-offers-home").screenshot(path=str(artifacts/f"{site}-{width}-offers.png"),animations="disabled")
            if site=="tth":
                mast=page.locator("main .tth-mast-v3")
                mast.wait_for(state="visible",timeout=25000)
                assert mast.count()==1,(site,width,"duplicate independent hero")
                exact_title=mast.locator("#tth-mast-v3-title").inner_text().strip()
                assert exact_title=="Vì sức khỏe và nụ cười của bạn",(site,width,exact_title)
                assert page.locator("main .sp-offers-home").count()==1,(site,width,"duplicate approved offers")
                titles=page.locator("main h2").evaluate_all("(els)=>els.filter(e=>e.offsetWidth).map(e=>e.innerText.trim())")
                package_titles=[x for x in titles if x.casefold() in ("gói khám và sàng lọc","tư vấn gói khám và sàng lọc")]
                assert len(package_titles)==1 and home["next"].strip().casefold()==package_titles[0].casefold(),(site,width,"package duplicated or out of sequence",package_titles,home["next"])
                spec=page.locator("main .ttclarity-grid>.ttclarity-card")
                assert spec.count()==2,(site,width,"two original specialties lost")
                spec_titles=spec.evaluate_all("(els)=>els.map(e=>e.querySelector('h2').innerText.trim().toLowerCase())")
                assert spec_titles==["răng hàm mặt","phẫu thuật tạo hình thẩm mỹ"],(site,width,spec_titles)

                assert page.locator("main #tt-offer-view, main .ttas-promos.ttprogram").count()==0,(site,width,"legacy offer duplicate")
                stale=page.locator("main h2").evaluate_all("(els)=>els.filter(e=>e.offsetWidth&&/^Chương trình và ưu đãi$|^Chương trình & ưu đãi$/i.test(e.innerText.trim())).length")
                assert stale==0,(site,width,"legacy offer teaser")
                criteria=mast.evaluate("""e=>({before:e.nextElementSibling?.matches('.hero.ttclarity-home'),src:[...e.querySelectorAll('img')].map(x=>x.getAttribute('src')),ratio:getComputedStyle(e.querySelector('.tth-mast-v3-frame')).aspectRatio})""")
                assert criteria["before"] and len(criteria["src"])==3 and all(v in criteria["src"][i] for i,v in enumerate(["tt-hospital-team-archive.webp","tt-dental-consult.webp","tt-consult.webp"])),(site,width,criteria)
                assert criteria["ratio"]=="16 / 9",(site,width,criteria)
                frame=mast.locator(".tth-mast-v3-frame")
                index=frame.get_attribute("data-mast-slide")
                mast.get_by_role("button",name="Ảnh sau",exact=True).click()
                assert frame.get_attribute("data-mast-slide")!=index,(site,width,"hero next ineffective")
                assert page.locator('main a[href="#health-programs"],main a[href*="page=health-programs"]').count()>0,(site,width,"health route missing")

            page.goto(base+f"?site={site}&page=about&lang=vi",wait_until="domcontentloaded",timeout=90000)
            early=page.evaluate("""()=>({route:document.documentElement.dataset.aboutRoute,wrong:[...document.querySelectorAll('header .tth-official-bi[lang=en]')].filter(e=>e.offsetWidth&&e.offsetHeight).length})""")
            assert early["route"]==site and not early["wrong"],(site,width,"early About language/route flash",early)
            page.locator("main [data-about-clinical]").wait_for(state="visible",timeout=25000)
            page.locator("main [data-about-hospital]").wait_for(state="visible",timeout=25000)
            page.locator("body[data-about-route]").wait_for(state="visible",timeout=25000)
            page.wait_for_timeout(300)
            about=page.evaluate("""()=>{const a=document.querySelector('main [data-about-hospital]'),b=document.querySelector('main [data-about-clinical]'),lane=a?.closest('.sp-copy')||a?.closest('main'),rail=document.querySelector('#app [data-tth-rail-owned]');const rect=e=>e?.getBoundingClientRect();const l=rect(lane),r=rect(rail);const intro=document.querySelector('main .about-brand-intro');const ph=a?.querySelector('.ttcapacity-photo');return {hospital:document.querySelectorAll('main [data-about-hospital]').length,clinical:document.querySelectorAll('main [data-about-clinical]').length,mainX:l?.left,capX:[rect(a)?.left,rect(b)?.left],railW:r?.width,railRight:r?.left>=l?.right-3,sticky:!!rail&&[rail,rail.parentElement,rail.parentElement?.parentElement].some(e=>e&&getComputedStyle(e).position==='sticky'),overflow:document.documentElement.scrollWidth>innerWidth+3,photos:document.querySelectorAll('main img').length,intro:!!intro,introImage:!!intro?.querySelector('img'),photoBox:ph?{height:rect(ph).height,img:rect(ph.querySelector('img')).height}:null}}""")
            assert about["hospital"]==1 and about["clinical"]==1 and about["photos"]>=1 and not about["overflow"],(site,width,"about structure",about)
            assert all(abs(x-about["mainX"])<=8 for x in about["capX"]),(site,width,"uneven About margins",about)
            if width==1440:
                assert about["railRight"] and about["sticky"] and abs(about["railW"]-240)<=3,(site,width,"About utility rail width/alignment",about)
            if site in ["tth","phuc"]:
                rail_label=page.locator('#app [data-tth-rail-owned] a').filter(has_text="Thông tin bệnh viện")
                assert rail_label.count()==1,(site,width,"single hospital rail label missing")
                assert page.locator('#app [data-tth-rail-owned] a').filter(has_text="Bệnh viện theo địa phương").count()==0,(site,width,"single hospital listed as chain")
            if site not in ["tth","phuc"]:
                assert about["intro"] and about["introImage"],(site,width,"About illustration",about)
                assert page.locator("main .about-intro-footer .about-intro-actions a").count()==2,(site,width,"intro CTA structure")
            if site=="tth" and about["photoBox"]:
                assert about["photoBox"]["height"]-about["photoBox"]["img"]<=90,(site,width,"TTH photo panel extra whitespace",about)
            page.screenshot(path=str(artifacts/f"{site}-{width}-about.png"),animations="disabled")
            records.append({"site":site,"width":width,"home_capacity":0,"about_both":True,"offers_before_package":True,"about":about})
            # A single service catalogue contains exactly three filters; old list bookmarks
            # open the same catalogue at their relevant filter without changing the detail URLs.
            page.goto(base+f"?site={site}&page=home&lang=vi",wait_until="domcontentloaded",timeout=90000)
            mainmenu=page.locator('header summary a').filter(has_text="Dịch vụ & Gói khám")
            try:
                mainmenu.wait_for(state="attached",timeout=10000)
            except Exception:
                print("SP_MENU_DIAG",site,width,page.locator("header summary a").evaluate_all("(els)=>els.map(a=>[a.innerText,a.textContent,a.getAttribute('href')])"),flush=True)
                raise
            assert mainmenu.count()==1,(site,width,"single catalogue menu missing",mainmenu.count())
            assert "service-catalogue" in (mainmenu.get_attribute("href") or ""),(site,width,"menu route")
            if width==1440:
                mainmenu.click()
            else:
                page.goto(base+f"?site={site}&page=service-catalogue&lang=vi",wait_until="domcontentloaded",timeout=90000)
            svc=page.locator("main [data-service-catalogue]")
            svc.wait_for(state="visible",timeout=25000)
            assert svc.count()==1 and svc.locator("[data-svc-filter]").count()==3,(site,width,"catalogue/filter duplicate")
            page.screenshot(path=str(artifacts/f"{site}-{width}-services.png"),animations="disabled")
            assert svc.get_attribute("data-active-filter")=="medical",(site,width,"wrong initial filter")
            assert svc.locator("[data-svc-panel]:visible").count()==1,(site,width,"multiple visible panels")
            if site=="tth":
                targets=svc.locator("[data-svc-target]").evaluate_all("(els)=>els.map(e=>e.dataset.svcTarget)")
                assert len(targets)==15 and len(targets)==len(set(targets)),(site,width,"medical service duplicates",targets)
                assert page.evaluate("(items)=>items.every(x=>document.getElementById('tpl-'+x))",targets),(site,width,"medical detail route missing")
            elif site=="phuc":
                assert svc.locator("[data-svc-panel=medical] .tth-content-table tbody tr").count()>=4,(site,width,"published fee table lost")
            else:
                assert svc.locator("[data-svc-panel=medical] .unified-clinical-card").count()>0,(site,width,"medical service cards lost")
            svc.locator("[data-svc-filter=packages]").click()
            assert svc.get_attribute("data-active-filter")=="packages" and svc.locator("[data-svc-panel]:visible").count()==1,(site,width,"packages filter ineffective")
            package_cards=svc.locator("[data-svc-panel=packages] .rt-package,[data-svc-panel=packages] .pkg-final-card")
            assert package_cards.count()>=2 and package_cards.first.is_visible(),(site,width,"package cards lost")
            svc.locator("[data-svc-filter=therapy]").click()
            assert svc.get_attribute("data-active-filter")=="therapy" and svc.locator("[data-svc-panel]:visible").count()==1,(site,width,"therapy filter ineffective")
            if site=="phuc":
                assert svc.locator("[data-svc-panel=therapy] a[href='#care-neck-package']").count()==1,(site,width,"confirmed rehabilitation lost")
            else:
                assert svc.locator("[data-svc-panel=therapy] .svc-empty").count()==1,(site,width,"unconfirmed therapy content")
            svc.locator("[data-svc-filter=medical]").click()
            assert svc.locator("[data-svc-panel=medical]").is_visible(),(site,width,"medical filter cannot return")
            page.goto(base+f"?site={site}&page=med-packages&lang=vi",wait_until="domcontentloaded",timeout=90000)
            alias=page.locator("main [data-service-catalogue]")
            alias.wait_for(state="visible",timeout=25000)
            assert alias.get_attribute("data-active-filter")=="packages",(site,width,"legacy package alias broken")
            # Verify each real card has its own matching landing page; legacy URL remains valid.
            pkgs=alias.locator("[data-svc-panel=packages] .rt-package,[data-svc-panel=packages] .pkg-final-card")
            entries=pkgs.evaluate_all("""els=>els.map(c=>({title:c.querySelector('h3').innerText.trim(),route:[...c.querySelectorAll('a[href]')].find(a=>a.getAttribute('href').match(/^#(?:med-package-\d+|care-checkup-(?:person|business)|np-package-review)$/))?.getAttribute('href')}))""")
            assert len(entries)>=2 and all(x["route"] for x in entries) and len({x["route"] for x in entries})==len(entries),(site,width,"package card landing destinations",entries)
            for entry in entries if width==1440 else entries[:1]:
                alias.locator("[data-svc-panel=packages] a[href='"+entry["route"]+"']").first.click()
                page.locator("main h1").wait_for(state="visible",timeout=20000)
                page.wait_for_timeout(150)
                assert "page="+entry["route"][1:] in page.url,(site,width,entry,page.url)
                headings=page.locator("main h1,main h2").evaluate_all("(els)=>els.filter(e=>e.offsetWidth).map(e=>e.innerText.trim())")
                assert entry["title"] in headings,(site,width,entry,headings)
                if site in ["tri","chau","thao","tam","tth"]:
                    assert page.locator("main [data-package-detail]").count()==1,(site,width,"detail body missing",entry)
                package_records.append({"site":site,"width":width,**entry})
                page.goto(base+f"?site={site}&page=med-packages&lang=vi",wait_until="domcontentloaded",timeout=90000)
                alias.wait_for(state="visible",timeout=25000)
            page.goto(base+f"?site={site}&page=health-programs&lang=vi",wait_until="domcontentloaded",timeout=90000)
            page.locator("main a[href^='#health-event-']").first.wait_for(state="visible",timeout=20000)
            events=page.locator("main h3 a[href^='#health-event-']").evaluate_all("(els)=>els.map(a=>({title:a.innerText.trim(),route:a.getAttribute('href').slice(1)}))")
            assert len(events)==(3 if site=="bach" else 7),(site,width,events)
            first_event=events[0]
            page.locator("main h3 a[href='#"+first_event["route"]+"']").click()
            page.locator("main h1").wait_for(state="visible",timeout=20000)
            assert "page="+first_event["route"] in page.url,(site,width,"direct event link",page.url)
            for event in events if width==1440 else events[:1]:
                index=event["route"].split("-")[-1]
                page.goto(base+f"?site={site}&page=med-program-{index}&lang=vi",wait_until="domcontentloaded",timeout=90000)
                page.locator("main h1").wait_for(state="visible",timeout=20000)
                assert "page="+event["route"] in page.url,(site,width,"old event link not canonical",event,page.url)
                assert page.locator("main h1").inner_text().strip()==event["title"],(site,width,event,page.locator("main h1").inner_text())
                health_records.append({"site":site,"width":width,**event})

            if site in ["tth","phuc"]:
                page.goto(base+f"?site={site}&page=treatment&lang=vi",wait_until="domcontentloaded",timeout=90000)
                page.locator("main h2").filter(has_text="Hồ sơ cần mang theo").wait_for(state="visible",timeout=20000)
                assert page.locator("main [data-service-catalogue]").count()==0,(site,width,"patient guidance replaced")

            # Planned project registry: 13 actual branch routes, scope and no intake.
            planned={"bach": {"quang-ngai":"dental,eye,ent","kon-tum":"dental,eye,ent","binh-phuoc":"dental,eye,ent","nam-dinh":"dental,eye,ent","ha-nam":"dental,eye,ent","uong-bi":"dental,eye,ent","tra-vinh":"dental,eye,ent","cao-bang":"dental,eye,ent","binh-thuan":"dental,eye,ent","soc-trang":"dental,eye,ent"},"thao":{"thanh-hoa":"dental,ent","dong-ha":"dental,ent,derm,aesthetic"},"chau":{"dong-ha":"eye,endocrine"}}
            if site in planned:
                page.goto(base+f"?site={site}&page=facilities&lang=vi",wait_until="domcontentloaded",timeout=90000)
                network=page.locator("main .planned-network").first
                network.wait_for(state="visible",timeout=25000)
                cards=network.locator(".planned-grid>.planned-card")
                page.wait_for_timeout(400)
                assert cards.count()==len(planned[site]) and network.locator(".planned-grid>.planned-card:visible").count()==len(planned[site]),(site,width,"unfiltered planned cards missing")
                bounds=cards.evaluate_all("""(els)=>els.map(e=>({w:e.getBoundingClientRect().width,cta:e.querySelector("a.loc-action")?.getBoundingClientRect().width||0}))""")
                assert all(b["w"]>=100 and b["cta"]>=50 for b in bounds),(site,width,"zero-width facility card/action",bounds)
                assert not network.locator(".planned-grid").evaluate("e=>e.scrollWidth>e.clientWidth+3"),(site,width,"facility grid overflow")
                rows=cards.evaluate_all("(els)=>els.map(e=>[e.dataset.projectId,e.dataset.projectScope])")
                assert {k:set(v.split(",")) for k,v in rows}=={k:set(v.split(",")) for k,v in planned[site].items()},(site,width,"wrong project rows",rows)
                page.locator("main .planned-network").first.screenshot(path=str(artifacts/f"{site}-{width}-facilities.png"),animations="disabled")
                if site=="thao":
                    network.locator('[data-project-filter=specialty]').select_option("derm")
                    assert network.locator(".planned-card:visible").count()==1,(site,width,"facility filter")
                    network.locator('[data-project-filter=specialty]').select_option("all")
                for key,scope in planned[site].items():
                    network.locator("[data-project-filter=area]").select_option(key)
                    assert network.locator(".planned-grid>.planned-card:visible").count()==1,(site,width,key,"area filter")
                    card=network.locator(f'.planned-card[data-project-id="{key}"]')
                    path="project-facility-"+site+"-"+key
                    # Actual route from registry, avoid invented link.
                    target=card.locator("a[href^='#project-facility-']").get_attribute("href")
                    assert target,(site,key,"missing project link")
                    card.locator("a[href='"+target+"']").click()
                    detail=page.locator("main [data-project-facility-detail]")
                    detail.wait_for(state="visible",timeout=25000)
                    page.locator("body[data-planned-facility-page=planned]").wait_for(state="visible",timeout=25000)
                    assert detail.locator(".planned-facility-hero img").count()==1,(site,key,"missing facility hero illustration")
                    care=detail.locator("[data-project-care-card]")
                    assert care.count()==len(scope.split(",")) and care.locator("img").count()==care.count(),(site,key,"missing illustrated specialty cards")
                    if key==next(iter(planned[site])):
                        page.screenshot(path=str(artifacts/f"{site}-{width}-project-detail.png"),animations="disabled")
                    assert detail.get_attribute("data-project-state")=="planned",(site,key,"project status")
                    assert set(detail.locator("[data-project-specialty]").evaluate_all("(els)=>els.map(e=>e.dataset.projectSpecialty)"))==set(scope.split(",")),(site,key,"project scope")
                    assert "page="+target[1:] in page.url,(site,key,"wrong project destination",page.url)
                    assert page.locator("body").get_attribute("data-planned-facility-page")=="planned",(site,key,"booking safety absent")
                    assert page.locator('a[href^="tel:"]:visible,a[href*="med-book"]:visible,a[href*="google.com/maps"]:visible').count()==0,(site,key,"inherited contact/booking visible")
                    assert detail.locator('a[href^="tel:"],a[href*="med-book"]').count()==0,(site,key,"unverified real booking")
                    registry_records.append({"site":site,"width":width,"project":key,"scope":scope})
                    page.goto(base+f"?site={site}&page=facilities&lang=vi",wait_until="domcontentloaded",timeout=90000)
                    network.wait_for(state="visible",timeout=25000)

            # Restore every doctor's directory and detail profile, not only a first sample.
            page.goto(base+f"?site={site}&page=doctors&lang=vi",wait_until="domcontentloaded",timeout=90000)
            page.locator("body[data-dr-route=directory]").wait_for(state="visible",timeout=25000)
            roster=page.locator("main .dr-grid:not(.dr-archive)").first
            roster.wait_for(state="visible",timeout=25000)
            page.wait_for_timeout(350)
            cols=roster.evaluate("(e)=>getComputedStyle(e).gridTemplateColumns.split(' ').length")
            assert cols==(4 if width==1440 else 1),(site,width,"doctor grid columns",cols)
            geom=page.evaluate("""()=>{const g=document.querySelector(".dr-grid:not(.dr-archive)"),rail=document.querySelector("[data-tth-rail-owned],.tth-rail-content,.sp-rail");return {rail:!!rail&&!!rail.getClientRects().length,right:!!rail&&rail.getBoundingClientRect().left>=g.getBoundingClientRect().right-3,overflow:document.documentElement.scrollWidth>innerWidth+3}}""")
            assert not geom["overflow"] and (width!=1440 or geom["rail"] and geom["right"]),(site,width,"doctor utility/overflow",geom)
            assert_booking_icons(site,"doctors")
            photos=page.locator("main .dr-card:visible .dr-photo-frame").evaluate_all("(els)=>els.map(e=>({ratio:e.offsetWidth/e.offsetHeight,w:e.offsetWidth,img:e.querySelector('img')?getComputedStyle(e.querySelector('img')).objectFit:null}))")
            assert photos and all(abs(x["ratio"]-.8)<.04 and x["w"]>=90 and (x["img"] in [None,"contain"]) for x in photos),(site,width,"doctor portrait geometry",photos)
            page.screenshot(path=str(artifacts/f"{site}-{width}-doctors.png"),animations="disabled")
            visible_cards=page.locator("main .dr-grid:not(.dr-archive) .dr-card:visible")
            assert visible_cards.count()>0 and visible_cards.locator(".dr-actions a").count()==visible_cards.count()*2,(site,width,"two doctor CTA links missing")
            links=visible_cards.locator(".dr-actions a").all_inner_texts()
            assert sum("Xem hồ sơ" in x for x in links)==visible_cards.count() and sum("Đặt lịch" in x for x in links)==visible_cards.count(),(site,width,"doctor CTA wording")
            profiles=page.locator("main .dr-card .dr-actions a[href^='#med-doctor-']").evaluate_all("(els)=>[...new Set(els.map(e=>e.getAttribute('href')))]")
            count={"bach":3,"tri":2,"chau":2,"thao":2,"phuc":6,"tam":2,"tth":6}[site]
            assert len(profiles)==count,(site,width,"lost doctor profiles",profiles)
            if site=="phuc":
                # Six existing sourced identities: five directory records plus one archive.
                # The sixth record (med-doctor-5) is BS Ngô Đức Dật, mentioned in the
                # hospital's official Cơ xương khớp publication:
                # https://www.benhvienyhctnguyenphuc.vn/tin-tuc/cuoc-thi-giao-luu-van-nghe-trao-giai-co-tuong
                # https://www.benhvienyhctnguyenphuc.vn/tin-tuc/to-chuc-sinh-hoat-khoa-hoc-chuyen-de-thang-102025
                # Do not infer his present role; the card keeps its confirmation caveat.
                expected_phuc={"#med-doctor-0":"Nguyễn Văn Bảo","#med-doctor-1":"Đinh Thanh Thường","#med-doctor-2":"Nguyễn Đức Toàn","#med-doctor-3":"Dương Thị Khánh Linh","#med-doctor-4":"Nguyễn Thị Liên","#med-doctor-5":"Ngô Đức Dật"}
                assert set(profiles)==set(expected_phuc),(site,width,"unexpected doctor identity route",profiles)
                for route,name in expected_phuc.items():
                    name_text=page.locator("main .dr-card .dr-actions a[href='"+route+"']").first.evaluate("a=>a.closest('.dr-card').textContent" if route=="#med-doctor-1" else "a=>a.closest('.dr-card').innerText")
                    assert name in name_text.replace(chr(160)," "),(site,width,route,"doctor identity mismatch",name_text)
                    if route=="#med-doctor-5":
                        assert "tình trạng hiện tại cần xác nhận" in name_text.casefold(),(site,width,route,"unconfirmed status caveat missing",name_text)
            for profile in profiles:
                page.goto(base+f"?site={site}&page={profile[1:]}&lang=vi",wait_until="domcontentloaded",timeout=90000)
                facts=page.locator("main .dr-facts")
                facts.wait_for(state="visible",timeout=25000)
                assert_booking_icons(site,profile)
                assert "Thông tin chuyên môn" not in page.locator("main h1,main h2,main h3").all_inner_texts(),(site,width,profile,"retired heading remains")
                assert facts.get_by_role("heading",name="Chuyên môn và kinh nghiệm",exact=True).count()==1,(site,width,profile,"facts heading")
                related_paths=page.locator("main .dr-resource-card a.dr-link").evaluate_all("(els)=>els.map(e=>e.getAttribute('href'))")
                assert len(related_paths)==len(set(related_paths)) and all(related_paths),(site,width,profile,"repeated related destination",related_paths)
                visible_desc=page.locator("main .dr-resource-desc").all_inner_texts()
                assert not any("Ảnh minh họa AI" in x and "AI-generated illustration" in x for x in visible_desc),(site,width,profile,"mixed language caption",visible_desc)
                if site=="tth":
                    n=int(profile.split("-")[-1])
                    if n==0:
                        assert "học vị đang đối chiếu nguồn" in facts.inner_text() and "Bác sĩ chuyên khoa I" not in facts.inner_text(),(site,width,"Hoàng Tiến Hải conflicting credential not neutral")
                        assert all(x not in page.locator("#app").inner_text() for x in ["BS.CKII Hoàng Tiến Hải","BS.CKI Hoàng Tiến Hải"]),(site,width,"old doctor heading remains")
                    expected=("#care-aesthetics","#med-package-1") if n in [0,4] else (("#care-dermatology","#med-package-1") if n==3 else ("#care-dentistry","#med-package-0"))
                    assert related_paths[:2]==list(expected),(site,width,profile,"wrong specialty resource",related_paths)
                assert page.locator("main .dr-resource-card").count()>=3 and page.locator("main .dr-resource-card img").count()==page.locator("main .dr-resource-card").count(),(site,width,profile,"illustrated related content missing")
                primary_selector={"phuc":"main .np-std-profile-top .dr-photo-frame","tth":"main .thh-profile-top .dr-photo-frame"}.get(site,"main .dr-photo-frame")
                primary=page.locator(primary_selector)
                assert primary.count()==1 and page.locator("main .dr-related").count()==1,(site,width,profile,"primary profile portrait or related content missing")
                photo=primary.evaluate("(e)=>({ratio:e.offsetWidth/e.offsetHeight,img:e.querySelector('img')?getComputedStyle(e.querySelector('img')).objectFit:null,loaded:e.querySelector('img')?e.querySelector('img').complete&&e.querySelector('img').naturalWidth>0:true})")
                assert abs(photo["ratio"]-.8)<.04 and photo["img"] in [None,"contain"],(site,width,profile,"profile deformed photo",photo)
                if site in ["phuc","tth"] and photo["img"] is None:
                    assert site=="phuc" and profile in ("#med-doctor-1","#med-doctor-3","#med-doctor-4","#med-doctor-5") and "Chưa có ảnh xác nhận" in primary.inner_text(),(site,width,profile,"unexpected missing or unlabeled portrait")
                if site in ["phuc","tth"]:
                    assert page.locator("main .np-std-profile-top .dr-created-photo,main .thh-profile-top .dr-created-photo").count()==0,(site,width,profile,"unexpected duplicate/generated primary placeholder")
                if site in ["phuc","tth"] and not (site=="phuc" and profile=="#med-doctor-1"):
                    peer_selector={"phuc":"main .np-std-profile-peers","tth":"main .thh-profile-peers"}[site]
                    peers=page.locator(peer_selector)
                    assert peers.count()==1 and peers.locator("a[href='#doctors']").count()==1,(site,width,profile,"missing related doctors or View all")
                    peer_links=peers.locator("a[href^='#med-doctor-']").evaluate_all("(els)=>els.map(e=>e.getAttribute('href'))")
                    assert len(peer_links)>=1 and len(set(peer_links))==len(peer_links) and profile not in peer_links,(site,width,profile,"invalid related doctor links",peer_links)
                    assert peers.locator("button").count()>=2,(site,width,profile,"related doctor carousel controls missing")
                    assert photo["loaded"],(site,width,profile,"primary portrait failed to load")
                archive=site=="phuc" and profile=="#med-doctor-1"
                schedule=page.locator("main .dr-schedule")
                assert schedule.count()==(0 if archive else 1),(site,width,profile,"duplicate or missing schedule")
                if not archive:
                    assert schedule.locator("[data-dr-time]").count()==3 and schedule.locator("[data-dr-time]").first.is_visible(),(site,width,profile,"initial demo day not visible")
                    before=schedule.locator("[data-dr-time]").all_inner_texts()
                    schedule.locator("button[data-dr-day]").nth(1).click()
                    assert schedule.locator("[data-dr-time]").count()==3 and schedule.locator("[data-dr-time]").all_inner_texts()!=before,(site,width,profile,"time selector does not change")
                    schedule.locator("[data-dr-time]").first.click()
                    assert schedule.locator("form,input,[type=submit]").count()==0,(site,width,profile,"demo must not collect data")
                    assert "Chưa gửi yêu cầu" in schedule.locator(".dr-choice").inner_text(),(site,width,profile,"demo schedule safety")
                doctor_records.append({"site":site,"width":width,"route":profile,"archive":archive})
                if profile==profiles[0]:
                    page.screenshot(path=str(artifacts/f"{site}-{width}-doctor-profile.png"),animations="disabled")

            service_records.append({"site":site,"width":width,"filters":3,"package_alias":True,"distinct_content":True})
        # Group operating scope: paused brands are absent in active clinical/brand/network pages,
        # but all individual catalogue sites remain available.
        paused_names=("Nguyên Bách","Nguyên Trí","Nguyên Châu","Nguyên Thảo","Nguyên Tâm")
        for route in ("clinical-capacity","brands","network","field-specialty"):
            page.goto(base+f"?site=group&page={route}&lang=vi",wait_until="domcontentloaded",timeout=90000)
            page.locator("main h1").wait_for(state="visible",timeout=25000)
            page.wait_for_timeout(300)
            words=page.locator("main").inner_text().replace(chr(160)," ")
            assert not any(x.casefold() in words.casefold() for x in paused_names),(width,route,"paused project in Group operating scope")
            if route=="clinical-capacity":
                assert "Nguyên Phúc" in words and "Thái Thượng Hoàng" in words,(width,route,"active specialist lost")
            assert page.locator("#specialist-layout-lock-2612").count()==1,(width,route,"approved layout lock missing")
        page.goto(base+"?site=catalog&page=home&lang=vi",wait_until="domcontentloaded",timeout=90000)
        page.locator(".cat-card").first.wait_for(state="visible",timeout=25000)
        catalog=page.locator("body").inner_text().replace(chr(160)," ")
        assert all(x.casefold() in catalog.casefold() for x in paused_names+("Viện dưỡng lão Thái Thượng Hoàng",)),(width,"catalogue project missing")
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
        if width==1440:
            for brand in ["bach","tri","chau","thao","phuc","tam","tth"]:
                page.goto(base+f"?site=architecture&page={brand}&lang=vi",wait_until="domcontentloaded",timeout=90000)
                view=page.locator("main #"+brand+".view")
                view.wait_for(state="visible",timeout=25000)
                assert view.get_by_role("heading",name="Kiến trúc danh mục Dịch vụ & Gói khám",exact=True).count()==1,(brand,"dossier category missing")
                assert "Dịch vụ, kỹ thuật y khoa" in view.inner_text() and "Gói khám, tầm soát" in view.inner_text() and "Liệu trình điều trị, chăm sóc" in view.inner_text(),(brand,"dossier filter list")
                architecture_records.append(brand)
        page.close()
    browser.close()
assert not errors,("browser runtime errors",errors)
print("CATALOG_CAPACITY_GATE",json.dumps(records,ensure_ascii=False))
print("CATALOG_DOSSIER_LINK_GATE",json.dumps(dossier_records,ensure_ascii=False))

print("SPECIALTY_SERVICE_FILTER_GATE",json.dumps(service_records,ensure_ascii=False))

print("SPECIALTY_PACKAGE_DETAIL_GATE",json.dumps(package_records,ensure_ascii=False))
print("SPECIALTY_HEALTH_ALIAS_GATE",json.dumps(health_records,ensure_ascii=False))
print("SPECIALTY_ARCHITECTURE_GATE",json.dumps(architecture_records,ensure_ascii=False))

print("SPECIALTY_REGISTRY_GATE",json.dumps(registry_records,ensure_ascii=False))
print("SPECIALTY_DOCTOR_GATE",json.dumps(doctor_records,ensure_ascii=False))
print("SPECIALTY_BOOKING_ICON_GATE",json.dumps(icon_records,ensure_ascii=False))
