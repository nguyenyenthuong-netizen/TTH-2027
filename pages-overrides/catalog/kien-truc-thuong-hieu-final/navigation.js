/* Navigation contracts and contextual navigation for the catalogue portals. */
(function () {
  'use strict';
  const VERSION = '2026-12-03.2';
  const contextKeys = ['intent', 'from', 'object', 'facility', 'specialty', 'field', 'topic'];
  const medical = new Set(['bach','tri','chau','thao','phuc','tam','tth']);
  const state = { context: {}, errors: [], records: new Map() };
  const page = () => String(currentHash || '#home').slice(1);
  const locale = () => tthLocale === 'en' ? 'en' : 'vi';
  const tr = (vi,en) => locale() === 'en' ? en : vi;
  const validKey = x => /^[a-z0-9-]{1,100}$/.test(x || '');
  const formPage = p => ['contact','guide','med-book','med-program-register','apply'].includes(p);
  const parseContext = () => {
    const q = new URL(location.href).searchParams, c = {};
    for (const k of contextKeys) { const v = q.get('nav_'+k); if (validKey(v)) c[k] = v; }
    return c;
  };
  function url(site, dest, ctx = {}, lang = locale()) {
    const u = new URL(location.href); u.hash = '';
    for (const k of contextKeys) u.searchParams.delete('nav_'+k);
    if (site === 'catalog') for (const k of ['site','page','lang']) u.searchParams.delete(k);
    else { u.searchParams.set('site',site);u.searchParams.set('page',dest);u.searchParams.set('lang',lang); }
    if (formPage(dest)) for (const k of contextKeys) if (validKey(ctx[k])) u.searchParams.set('nav_'+k,ctx[k]);
    return u.href;
  }
  function field(p) {
    if (/media|news|press|article|gallery|video/.test(p)) return 'media';
    if (/career|job|apply|recruit|benefit/.test(p)) return 'careers';
    if (/esg|community|sustainab/.test(p)) return 'community';
    if (/field-|member-|partner|investment/.test(p)) return p;
    return p;
  }
  function objectContext(p) {
    const c = {from:p,object:p,field:field(p)};
    const m=/^med-(doctor|service|package|program)-(\d+)$/.exec(p), d=NORMALIZED[active];
    if(m&&d){
      const r=d[m[1]==='package'?'packages':m[1]+'s']?.[Number(m[2])];
      if(r){const f=m[1]==='doctor'?r.facility:r.facilities?.length===1?r.facilities[0]:undefined;
        if(Number.isInteger(f))c.facility=String(f);
        if(r.spec?.length===1)c.specialty=String(r.spec[0]);}
    }
    const clinical=/^clinical-(\d+)$/.exec(p);
    if(clinical&&d){const i=+clinical[1];const sp=active==='bach'?i:active==='tth'?(i<=4?2:i<=6?4:undefined):d.services[0]?.spec[0];if(Number.isInteger(sp))c.specialty=String(sp);}
    let i=d?.facilities?.findIndex(x=>x.route===p)??-1;
    const routeIndex=/^med-facility-(\d+)$/.exec(p);
    if(i<0&&routeIndex&&d?.facilities?.[Number(routeIndex[1])])i=Number(routeIndex[1]);
    if(i>=0)c.facility=String(i);
    return c;
  }
  function contract(el) {
    const raw=el.getAttribute('data-nav-raw') ?? el.getAttribute('href') ?? '';
    const inline=el.getAttribute('onclick') || '';
    const text=(el.textContent || el.getAttribute('aria-label') || '').trim().replace(/\s+/g,' ');
    const origin=page(); let site=el.dataset.site||active, dest=null, action='page', ctx={};
    const data=NORMALIZED[active];
    if(el.id==='nav-recent')return {action:'back',status:canGoBack()?'configured':'unavailable'};
    if(el.id==='nav-up'||el.id==='nav-down')return {action:el.id==='nav-up'?'top':'bottom',status:'configured'};
    const language=/^clinicalLang\(['"](vi|en)['"]\)/.exec(inline);
    if(language)return {site:active,to:origin,action:'language',context:{...state.context},language:language[1],object:state.context.object||origin,status:'configured'};
    if(/^closeSite\(/.test(inline))return {site:'catalog',to:'home',action:'catalog',context:{},status:'configured'};
    if(/^(?:openAdvancedSearch|search)\(/.test(inline))return {action:'search',scope:active,status:'configured'};
    if(el.tagName==='FORM')return {action:'submit',status:medical.has(active)&&origin==='guide'?'configured':'illustrative'};
    if (el.matches('[data-tth-contact]')) {dest=medical.has(active)?'guide':'contact';action='contact';}
    else if(active==='elder'&&el.closest('footer')&&raw==='#home'&&(/Bệnh viện Răng hàm mặt và Phẫu thuật tạo hình thẩm mỹ Thái Thượng Hoàng/i.test(text)||(/Thai Thuong Hoang/i.test(text)&&/Hospital/i.test(text)))){site='tth';dest='home';}
    else if(/(?:tthContact|medContact|elContact)\(['"]call/.test(inline) || (el.closest('#elder-cta-dock')&&/Hotline/i.test(text))){
      const hotline=DATA[active].contact?.hotline;
      return {action:'hotline',external:hotline?'tel:'+hotline.replace(/[^+\d]/g,''):null,status:hotline?'configured':'unavailable'};
    }
    else if(/(?:tthContact|medContact)\(['"]zalo/.test(inline)||el.dataset.elderSupport==='zalo'){return {action:'zalo',unit:active,status:'unavailable'};}
    else if(/(?:tthContact|medContact)\(['"]chat/.test(inline)||el.dataset.elderSupport==='assistant'){return {action:'assistant',unit:active,status:'illustrative'};}
    else if (/^(tel:|mailto:)/i.test(raw)) return {action:raw.startsWith('tel:')?'hotline':'email',external:raw,status:/X|undefined|null/.test(raw)?'unavailable':'configured'};
    else {
      let m;
      if ((m=/demoAppointment\(['"](service|package|doctor)['"]\s*,\s*(\d+)\)/.exec(inline))) {
        dest='med-book';action='booking';ctx=objectContext('med-'+m[1]+'-'+m[2]);ctx.from=origin;
      } else if((m=/demoProgram\((\d+)\)/.exec(inline))){dest='med-program-register';action='programme';ctx=objectContext('med-program-'+m[1]);ctx.from=origin;}
      else if((m=/(?:geoBook|nbBook)\((\d+)\)/.exec(inline))){dest='med-book';action='booking';ctx={...objectContext('med-facility-'+m[1]),from:origin};}
      else if((m=/qc110Book\((\d+)\s*,\s*(\d+)\)/.exec(inline))){dest='med-book';action='booking';ctx={...objectContext(origin),facility:m[1],specialty:m[2]};}
      else if(/^request\s*\(/.test(inline)){
        dest=active==='group'?'contact':medical.has(active)?'med-book':'contact';action=medical.has(active)?'booking':'contact';
      }else if(raw.startsWith('#') && raw.length>1)dest=raw.slice(1);
      else if(raw){try{const u=new URL(raw,location.href);if(u.origin===location.origin&&u.searchParams.has('site')){site=u.searchParams.get('site');dest=u.searchParams.get('page')||'home';}}
        catch{} }
    }
    if(!dest)return null;
    if(dest==='med-facility'&&document.getElementById('tpl-facilities'))dest='facilities';
    const guideShortcut = (medical.has(active) && dest === 'care') || (active === 'elder' && dest === 'fees');
    if (site === active && guideShortcut && el.matches('header summary a.tth-menu-primary') && railHas('guide')) {
      dest = 'guide';
    }
    if (site === active && medical.has(active)) {
      const doctor = /^med-doctor-(\d+)$/.exec(origin);
      if (dest === 'facilities' && doctor && /^(Cơ sở khám|Consulting hospital)\b/i.test(text)) {
        const index = data?.doctors?.[Number(doctor[1])]?.facility;
        const facility = Number.isInteger(index) && data?.facilities?.[index];
        const route = facility && (facility.route || 'med-facility-' + index);
        if (route && railHas(route)) dest = route;
      }
      if (dest === 'home' && /^med-facility-\d+$/.test(origin) &&
          el.closest('header') && el.querySelector('.identity-stack[data-facility]')) {
        dest = origin;
      }
    }
    // Intent is determined by the action on the card, independently of its editorial field.
    if(/^(Kết nối hợp tác|Connect for partnerships|Partnership enquiries|Liên hệ hợp tác)/i.test(text)){
      dest=medical.has(active)?'guide':'contact';action='partnership';ctx={...objectContext(origin),...ctx,intent:'partner'};
    }else if(dest==='contact'||(dest==='guide'&&action==='contact')){
      action='contact';ctx={...objectContext(origin),...ctx,intent:/truyền thông|báo chí|press|media/i.test(text)?'press':/cộng đồng|community/i.test(text)?'community':/hợp tác|đầu tư|partner|investment/i.test(text)?'partner':'info'};
    }else if(dest==='med-book'){
      action='booking';ctx={...objectContext(origin),...ctx};
    }else if(dest==='med-program-register'){
      action='programme';ctx={...objectContext(origin),...ctx};
    }else if(dest==='apply'&&active==='group'){
      action='application';ctx={...objectContext(origin),...ctx,intent:'recruitment'};
    }
    if(active==='group'&&['contact','partnership'].includes(action)){
      const card=el.closest('article,.card,.tile,.premium-tile');const heading=card?.querySelector('h2,h3,h4');
      const id=card?.dataset.navObjectId||heading?.dataset.navObjectId;
      if(validKey(id)){ctx.object=id;ctx.topic=id;if(/truyen-thong|bao-chi|media/.test(id))ctx.field='media';}
    }
    return {brand:site,unit:site,site,page:origin,object:ctx.object||dest,action,from:origin,to:dest,context:ctx,language:locale(),status:'configured',back:'browser-history'};
  }
  function resolve(el){const r=contract(el);return r?{brand:active,unit:active,site:active,page:page(),object:page(),from:page(),to:null,context:{},language:locale(),status:'configured',back:'browser-history',...r}:null;}
  function preferences(c) {
    const pref={}, m=/^med-(doctor|service|package|program)-(\d+)$/.exec(c.object||'');
    const d=NORMALIZED[active];
    if(m&&d){const list=d[m[1]==='package'?'packages':m[1]+'s'];if(list?.[+m[2]]){pref.type=m[1];pref.index=+m[2];}}
    if(c.facility!==undefined&&d?.facilities[+c.facility]){pref.facility=+c.facility;if(!pref.type){pref.type='facility';pref.index=+c.facility;}geoSelected[active]=+c.facility;}
    if(c.specialty!==undefined&&/^\d+$/.test(c.specialty))pref.specialty=+c.specialty;
    return pref;
  }
  function navigate(r) {
    const c=r.context||{}, lang=r.language||locale();
    // Use the existing URL lifecycle atomically; no intermediate brand-home entry.
    const destURL=url(r.site,r.to,c,lang);
    if (destURL !== location.href) {
      history.pushState({tth:TTH_HISTORY_MARKER,depth:tthHistoryDepth()+1,site:r.site,route:'#'+r.to,lang},'',destURL);
    } else if (r.action === 'language') {
      return;
    }
    state.context=c;
    tthRestoreState({site:r.site,route:'#'+r.to,lang});
    hydrate();schedule();
  }
  function displayUnavailable(title,body) {
    document.getElementById('tth-navigation-notice')?.remove();
    const dlg=document.createElement('dialog');dlg.id='tth-navigation-notice';
    const h=document.createElement('h2');h.textContent=title;const p=document.createElement('p');p.textContent=body;
    const b=document.createElement('button');b.textContent=tr('Đóng','Close');b.onclick=()=>dlg.close();
    dlg.append(h,p,b);document.body.append(dlg);dlg.showModal();
  }
  function hydrate() {
    if(!formPage(page()))return;
    const c=state.context;
    if(medical.has(active)&&page()==='med-book'){
      const form=document.querySelector('#demo-book-form form');
      if(form&&!form.dataset.navPreferenceBound){form.dataset.navPreferenceBound='1';const pref=preferences(c);
        const apply=()=>{const spec=form.elements.specialty,svc=form.elements.service;
          if(spec&&c.specialty!==undefined&&[...spec.options].some(x=>x.value===c.specialty)&&spec.value!==c.specialty){spec.value=c.specialty;spec.dispatchEvent(new Event('change',{bubbles:true}));}
          const desired=pref.type==='package'?NORMALIZED[active].services.length+pref.index:pref.type==='service'?pref.index:null;
          if(svc&&desired!==null&&[...svc.options].some(x=>x.value===String(desired))&&svc.value!==String(desired)){svc.value=String(desired);svc.dispatchEvent(new Event('change',{bubbles:true}));}
        };
        form.elements.facility?.addEventListener('change',apply);
        const facility=form.elements.facility;
        if(facility&&pref.facility!==undefined&&[...facility.options].some(x=>x.value===String(pref.facility))&&facility.value!==String(pref.facility)){
          facility.value=String(pref.facility);facility.dispatchEvent(new Event('change',{bubbles:true}));
        }
        apply();
      }
    }
    if(active==='group'&&page()==='contact'){
      const f=document.querySelector('#app .corp-form');if(!f)return;
      const select=f.querySelector('select');const index={partner:0,press:1,recruitment:2,info:3,community:4}[c.intent];
      if(select&&index!==undefined&&select.options[index]&&f.dataset.navContext!==JSON.stringify(c)){select.selectedIndex=index;f.dataset.navContext=JSON.stringify(c);}
      // Keep source context in the form without exposing technical identifiers to visitors.
      for(const [key,value] of Object.entries({brand:active,unit:active,language:locale(),...c})){
        let input=f.querySelector('[name="nav_'+key+'"]');if(!input){input=document.createElement('input');input.type='hidden';input.name='nav_'+key;f.append(input);}input.value=value;
      }
    }
  }

  // Right-hand contextual utility rail: all portal brands except TTH Healthcare.
  // Use the existing header routes and normalized objects, never fabricate page targets.
  const nguyenBrands=new Set(['bach','tri','chau','thao','phuc','tam']);
  const railCSS = `
body.portal-site #app:has([data-tth-rail-layout]) {
  overflow-x: clip;
  overflow-y: visible;
}
body.portal-site #app > [data-tth-rail-layout] {
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(235px, 19vw, 280px);
  gap: 24px;
  align-items: start;
  width: min(100%, 1320px);
  max-width: none;
  margin-inline: auto;
  padding: 26px clamp(16px, 3vw, 32px) 40px;
  box-sizing: border-box;
}
body.portal-site #app > [data-tth-rail-layout] > main {
  grid-area: 1 / 1;
  width: 100%;
  min-width: 0;
  margin: 0;
}
body.portal-site #app [data-tth-utility] {
  --rail-accent: #334b60;
  --rail-highlight: #eef3f7;
  grid-area: 1 / 2;
  min-width: 0;
  display: grid;
  gap: 20px;
  align-content: start;
}
body.portal-site #app [data-tth-utility][data-brand-tone="bronze"] {
  --rail-accent: #765319;
  --rail-highlight: #fbf3e4;
}
body.portal-site #app [data-tth-rail-owned] {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 20px;
  border: 1px solid #dce2e7;
  border-top: 3px solid var(--rail-accent);
  border-radius: 12px;
  background: #fff;
  color: #263745;
  box-sizing: border-box;
}
body.portal-site #app .tth-rail-heading {
  flex: none;
  margin: 0 0 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #dce2e7;
  font-size: 18px;
  line-height: 1.35;
  overflow-wrap: anywhere;
  color: var(--rail-accent);
}
body.portal-site #app .tth-rail-content {display: flex; flex-direction: column; min-height: 0}
body.portal-site #app .tth-rail-links {min-height: 0; overflow-y: auto; scrollbar-gutter: stable}
body.portal-site #app .tth-rail-links > a {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 11px 12px;
  border-bottom: 1px solid #e2e7eb;
  border-inline-start: 3px solid transparent;
  box-sizing: border-box;
  color: inherit;
  font-size: 15px;
  line-height: 1.45;
  text-decoration: none;
  white-space: normal;
  overflow-wrap: anywhere;
}
body.portal-site #app .tth-rail-links > a:is([aria-current], :hover) {
  background: var(--rail-highlight);
}
body.portal-site #app .tth-rail-links > a[aria-current] {
  color: var(--rail-accent);
  font-weight: 700;
  border-inline-start-color: currentColor;
}
body.portal-site #app [data-tth-rail-owned] :is(a, button):focus-visible {
  outline: 2px solid var(--rail-accent);
  outline-offset: -2px;
}
body.portal-site #app a.tth-rail-action {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  margin-top: 18px;
  padding: 10px 12px;
  border-radius: 6px;
  box-sizing: border-box;
  background: var(--rail-accent);
  color: white;
  font-size: 15px;
  line-height: 1.4;
  text-align: center;
  white-space: normal;
  text-decoration: none;
  overflow-wrap: anywhere;
}
body.portal-site #app .tth-rail-action svg {flex: 0 0 18px; width: 18px; height: 18px}
body.portal-site #app .tth-rail-toggle {display: none}
@media (min-width: 1051px) {
  body.portal-site #app > [data-tth-rail-layout] {
    border-inline-end: var(--tth-rail-clearance, 0px) solid transparent;
  }
  body.portal-site #app [data-tth-utility][data-sticky] {
    position: sticky;
    top: var(--tth-rail-top);
  }
  body.portal-site #app [data-tth-utility][data-sticky] > [data-tth-rail-owned] {
    max-height: min(calc(100dvh - var(--tth-rail-top) - 20px), var(--tth-rail-room, 100dvh));
  }
  body.portal-site #app [data-tth-utility][data-sticky][data-rail-past-content] > [data-tth-rail-owned] {
    visibility: hidden;
  }
}
@media (max-width: 1050px) {
  body.portal-site #app > [data-tth-rail-layout] {grid-template-columns: minmax(0, 1fr); gap: 16px}
  body.portal-site #app > [data-tth-rail-layout] > main {grid-area: 2 / 1}
  body.portal-site #app [data-tth-utility] {grid-area: 1 / 1}
  body.portal-site #app [data-tth-rail-owned] {padding: 12px 16px}
  body.portal-site #app .tth-rail-heading {display: none}
  body.portal-site #app .tth-rail-toggle {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 44px;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--rail-accent);
    font: inherit;
    font-weight: 700;
    text-align: start;
    white-space: normal;
    cursor: pointer;
  }
  body.portal-site #app .tth-rail-toggle[aria-expanded="false"] + .tth-rail-content {display: none}
}
`;

  // Canonical group definitions from the existing qc119 portal navigation, not page-side remnants.
  let railRegistry;
  function getRailRegistry(){
    if(railRegistry)return railRegistry;
    const src=document.getElementById('qc119-portal-nav-js')?.textContent||'';
    const marker='const groups=',start=src.indexOf(marker),end=src.indexOf(';const ',start+marker.length);
    try{if(start>=0&&end>start)railRegistry=JSON.parse(src.slice(start+marker.length,end));}catch{}
    return railRegistry||{};
  }
  function railRoute(el){
    if(!el)return '';
    const raw=el.getAttribute('data-nav-raw')||el.getAttribute('href')||'';
    if(raw.startsWith('#'))return raw.slice(1);
    try{const u=new URL(raw,location.href);if(u.origin===location.origin&&(!u.searchParams.has('site')||u.searchParams.get('site')===active))return u.searchParams.get('page')||u.hash.slice(1);}catch{}
    return '';
  }
  function railCanonical(k){return k==='med-facility'&&document.getElementById('tpl-facilities')?'facilities':k;}
  const railHas=k=>validKey(k)&&(document.getElementById('tpl-'+k)?.tagName==='TEMPLATE'||(k==='tth-contact-info'&&!!document.getElementById(k)));
  const railName=a=>(a?.querySelector('span:not(.un-chevron)')?.textContent||a?.textContent||'').trim().replace(/[›↗→⌄▾▼]+\s*$/,'').trim();
  const railForms=new Set(['med-book','med-program-register','el-form','apply','privacy','terms']);
  const railEnglish={'Giới thiệu':'About','Chuyên khoa':'Specialties','Khám & điều trị':'Examination & treatment','Bác sĩ':'Doctors','Sống khỏe':'Healthy living','Hướng dẫn':'Patient guide','Bệnh viện theo địa phương':'Hospitals by location','Hồ sơ cơ sở':'Facility profile','Năng lực y khoa':'Clinical capabilities','Chất lượng và an toàn':'Quality and safety','Nghiên cứu và đào tạo':'Research and training','Hợp tác chuyên môn':'Clinical partnerships','Công nghệ và thiết bị':'Technology and equipment','Dịch vụ và kỹ thuật':'Services and procedures','Gói khám':'Health packages','Chi phí và bảo hiểm':'Costs and insurance','Kiến thức sức khỏe':'Health knowledge','Chương trình':'Programmes','Cộng đồng và trải nghiệm':'Community and experiences','Câu chuyện khách hàng':'Patient stories','Hướng dẫn người bệnh':'Patient guide','Chăm sóc trước và sau khám':'Before and after your visit','Quyền người bệnh':'Patient rights','Liên hệ':'Contact','Đội ngũ bác sĩ':'Medical team'};
  const railTranslate=t=>locale()==='en'?(railEnglish[t]||(typeof clinicalDictionary!=='undefined'?clinicalDictionary[t]:null)||t):t;
  function railParent(k){
    // Map secondary templates to the approved primary navigation taxonomy.
    // Do not add or remove routes or replace the original menu labels.
    if(active==='group'){
      if(k==='topic-0')return ['ecosystem'];
      if(k==='community')return ['sustainability'];
    }
    if(medical.has(active)){
      if(/^(?:topic|specialty)-\d+$/.test(k))return ['services'];
      if(k==='network')return ['facilities'];
      if(['safety','med-outcomes'].includes(k))return ['med-quality','about'];
      if(k==='experience')return ['med-reviews','community','news'];
      if(k==='med-case')return ['treatment'];
      if(k==='med-followup')return ['treatment','care'];
      if(k==='med-program-register')return ['programs'];
    }
    if(/^med-facility(?:-\d+)?$/.test(k))return ['facilities','med-facility'];
    if(/^med-doctor-\d+$/.test(k))return ['doctors'];
    if(/^med-service-\d+$/.test(k))return ['treatment'];
    if(/^med-package-\d+$/.test(k))return ['med-packages','treatment'];
    if(/^med-program-\d+$/.test(k))return ['programs'];
    if(/^med-device-\d+$/.test(k))return ['med-equipment'];
    if(/^health-article-/.test(k)||active==='elder'&&['article-fall','article-cold','article-social'].includes(k))return ['news'];
    if(/^(article-|group-news-|news-)/.test(k))return ['news','media'];
    if(/^job-/.test(k))return ['career-search','careers'];
    if(/^(field-|member-)/.test(k))return ['ecosystem'];
    return [];
  }
  function registryEntries(g){
    const seen=new Set();
    return [{route:g.route,title:g.title},...g.children].map(x=>({k:railCanonical(x.route.slice(1)),name:x.title})).filter(x=>!seen.has(x.k)&&seen.add(x.k));
  }
  function selectRegistryGroup(k, groups) {
    const byRoot = group => railCanonical(group.route.slice(1));
    const containing = route => groups.find(g => byRoot(g) === route) ||
      groups.find(g => registryEntries(g).some(x => x.k === route));
    const direct = containing(k);
    if (direct) return {group:direct, selected:k};
    for (const parent of railParent(k)) {
      const group = containing(parent);
      if (group) return {group, selected:parent};
    }
    return {group:null, selected:k};
  }
  function railMenuGroup(root){
    return [...document.querySelectorAll('header details')].find(d=>d.dataset.v19Root===root||railRoute(d.querySelector('summary a[href],summary [data-nav-raw]'))===root);
  }
  function ownsUtility(site, route) {
    const groups = getRailRegistry()[site];
    return !!groups && route !== 'home' && !railForms.has(route) &&
      !!selectRegistryGroup(railCanonical(route), groups).group;
  }
  function railGroupFor(k) {
    const groups = getRailRegistry()[active] || [];
    const canonical = railCanonical(k);
    const {group,selected} = selectRegistryGroup(canonical, groups);
    if (!group) return null;
    const root = group.route.slice(1);
    const menu = railMenuGroup(root);
    const menuLabels = new Map([...menu?.querySelectorAll('a[href]') || []].map(el =>
      [railCanonical(railRoute(el)), railName(el)]));
    const title = railName(menu?.querySelector('summary .v19-menulabel, summary .tth-menu-primary, summary a')) ||
      railTranslate(group.title);
    const links = registryEntries(group).filter(x => railHas(x.k) && !railForms.has(x.k)).map(x => ({
      k:x.k, name:menuLabels.get(x.k) || railTranslate(x.name)
    }));
    if (!links.some(x => x.k === canonical) && railHas(k)) {
      const detailTitle = document.querySelector('#app h1')?.textContent.trim();
      if (detailTitle) links.push({k, name:detailTitle});
    }
    const doctor = /^med-doctor-(\d+)$/.exec(k);
    if (doctor && medical.has(active)) {
      const doctors = NORMALIZED[active]?.doctors || [];
      const current = doctors[Number(doctor[1])];
      if (current) doctors.forEach((peer, i) => {
        const route = 'med-doctor-' + i;
        const sharedFacility = Number.isInteger(current.facility) && current.facility === peer.facility;
        const sharedSpecialty = current.spec?.some(s => peer.spec?.includes(s));
        if (route !== k && peer.name && (sharedFacility || sharedSpecialty) &&
            railHas(route) && !links.some(link => link.k === route)) {
          links.push({k:route, name:peer.name});
        }
      });
    }
    return {title, links, selected:links.some(x => x.k === canonical) ? canonical : selected, root};
  }
  function railAction(k, root) {
    if (medical.has(active)) {
      if ((k === 'programs' || /^med-program-\d+$/.test(k)) && railHas('med-program-register')) {
        return {to:'med-program-register', label:tr('Đăng ký tham gia','Register to participate')};
      }
      if (railHas('med-book')) return {to:'med-book', label:tr('Đặt lịch khám','Book an appointment'), calendar:true};
    }
    if (active === 'elder' && k !== 'contact' && railHas('contact')) {
      return {to:'contact', label:tr('Liên hệ tư vấn','Contact for advice')};
    }
    if (active !== 'group' || k === 'contact') return null;
    if (root === 'careers') {
      return /^job-/.test(k) || ['career-search','recruit-process'].includes(k) ?
        {to:'apply', label:tr('Ứng tuyển trực tuyến','Apply online')} :
        {to:'career-search', label:tr('Tìm cơ hội nghề nghiệp','Explore careers')};
    }
    if (root === 'media') return {to:'contact', label:tr('Liên hệ truyền thông','Media enquiries')};
    if (root === 'sustainability') return {to:'contact', label:tr('Kết nối chương trình cộng đồng','Community enquiries')};
    if (root === 'partners') return {to:'contact', label:tr('Kết nối hợp tác','Partnership enquiries')};
    return {to:'contact', label:tr('Liên hệ TTH Group','Contact TTH Group')};
  }

  let observedHeader = [];
  let headerObserver;
  let railScrollFrame;
  function fitStickyRail() {
    const rail = document.querySelector('#app > [data-tth-rail-layout] > [data-tth-utility][data-sticky]');
    if (!rail || innerWidth <= 1050) return;
    const main = rail.parentElement.querySelector(':scope > main');
    if (!main) return;
    const top = parseFloat(rail.style.getPropertyValue('--tth-rail-top'));
    // Leave the header clear even when the sticky column runs out of room at the end of main.
    const room = Math.floor(main.getBoundingClientRect().bottom - top);
    rail.style.setProperty('--tth-rail-room', Math.max(200, room) + 'px');
    rail.toggleAttribute('data-rail-past-content', room < 200 && scrollY > 0);
  }

  function measureRail() {
    const rail = document.querySelector('#app > [data-tth-rail-layout] > [data-tth-utility]');
    if (!rail) return;
    const bars = [document.getElementById('portalbar'), document.querySelector('header.header,header')].filter(Boolean);
    if (typeof ResizeObserver === 'function' && (bars.length !== observedHeader.length || bars.some((bar,i) => bar !== observedHeader[i]))) {
      headerObserver ||= new ResizeObserver(measureRail);
      headerObserver.disconnect();
      bars.forEach(bar => headerObserver.observe(bar));
      observedHeader = bars;
    }
    let bottom = 0;
    for (const bar of bars) {
      const css = getComputedStyle(bar);
      if (!['fixed','sticky'].includes(css.position) || css.top === 'auto') continue;
      const top = Math.max(0, parseFloat(css.top) || 0);
      bottom = Math.max(bottom, top + bar.getBoundingClientRect().height);
    }
    const layout = rail.parentElement;
    const dockSelectors = '#tth-contact-dock, #elder-cta-dock, #un-scroll-nav, .g-connect, .med-float, .el-float';
    let right = document.documentElement.clientWidth;
    for (const dock of document.querySelectorAll(dockSelectors)) {
      const box = dock.getBoundingClientRect();
      if (getComputedStyle(dock).position === 'fixed' && box.width && box.height && box.left > right / 2) {
        right = Math.min(right,box.left - 12);
      }
    }
    const clearance = Math.max(0,Math.ceil(layout.getBoundingClientRect().right - right));
    layout.style.setProperty('--tth-rail-clearance', clearance + 'px');
    const offset = Math.ceil(bottom + 14);
    rail.style.setProperty('--tth-rail-top', offset + 'px');
    rail.toggleAttribute('data-sticky', innerHeight - offset >= 320);
    fitStickyRail();
  }
  function generatedSidebar(sidebar) {
    if (!sidebar) return false;
    const [heading, ...items] = sidebar.children;
    return heading?.tagName === 'H3' && items.every(el =>
      el.matches('a[href^="#"], button[onclick^="request("]') ||
      (el.classList.contains('v19-side-links') && [...el.children].every(a => a.matches('a[href^="#"]')))
    );
  }
  function renderUtilityRail() {
    const k = page(), app = document.getElementById('app');
    if (!app || !document.body.classList.contains('portal-site')) return;
    if (!ownsUtility(active, k)) {
      // Form and policy templates use their original in-page navigation.
      if (getRailRegistry()[active] && railForms.has(k)) {
        const aside = app.querySelector(':scope > .pagebody > aside.side');
        if (generatedSidebar(aside)) {
          aside.parentElement.classList.add('qc122-no-side');
          aside.remove();
        }
      }
      return;
    }
    const group = railGroupFor(k);
    if (!group?.links.length) return;
    let layout = app.querySelector(':scope > .pagebody:has(> main)');
    const elderContent = active === 'elder' && app.querySelector(':scope > .el-wrap.el-page');
    if (!layout && elderContent) {
      layout = document.createElement('div');
      layout.className = 'pagebody';
      const main = document.createElement('main');
      elderContent.before(layout);
      layout.append(main);
      main.append(elderContent);
    }
    if (!layout) return;
    layout.setAttribute('data-tth-rail-layout','');
    layout.classList.remove('qc122-no-side');
    let column = layout.querySelector(':scope > [data-tth-utility]');
    if (!column) {
      column = document.createElement('div');
      column.dataset.tthUtility = '1';
      if (nguyenBrands.has(active)) column.dataset.brandTone = 'bronze';
      const legacy = layout.querySelector(':scope > aside.side');
      if (legacy) {
        if (generatedSidebar(legacy)) legacy.remove();
        else {
          legacy.classList.remove('side');
          column.append(legacy);
        }
      }
      layout.append(column);
    }
    let nav = column.querySelector('[data-tth-rail-owned]');
    if (!nav) {
      nav = document.createElement('nav');
      nav.dataset.tthRailOwned = '1';
      column.prepend(nav);
    }
    const action = railAction(k, group.root);
    const key = JSON.stringify([active,k,locale(),group,action]);
    if (nav.dataset.railKey !== key) {
      const title = document.createElement('h3');
      title.id = 'tth-rail-title';
      title.className = 'tth-rail-heading';
      title.textContent = group.title;
      nav.setAttribute('aria-labelledby', title.id);
      const list = document.createElement('div');
      list.className = 'tth-rail-links';
      for (const link of group.links) {
        if (link.k === action?.to && link.k !== group.selected) continue;
        const a = document.createElement('a');
        a.href = document.getElementById('tpl-'+link.k) ? url(active, link.k) : '#'+link.k;
        a.textContent = link.name;
        if (link.k === group.selected) a.setAttribute('aria-current', link.k === railCanonical(k) ? 'page' : 'location');
        list.append(a);
      }
      const content = document.createElement('div');
      content.id = 'tth-rail-content';
      content.className = 'tth-rail-content';
      content.append(list);
      if (action && railHas(action.to)) {
        const a = document.createElement('a');
        a.className = 'tth-rail-action';
        a.href = '#' + action.to;
        if (action.calendar) {
          const ns = 'http://www.w3.org/2000/svg';
          const svg = document.createElementNS(ns,'svg');
          for (const [attr,val] of Object.entries({viewBox:'0 0 24 24',width:'18',height:'18',fill:'none',stroke:'currentColor','stroke-width':'1.7','aria-hidden':'true'})) svg.setAttribute(attr,val);
          const path = document.createElementNS(ns,'path');
          path.setAttribute('d','M7 3v4m10-4v4M4 9h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1z M9 15l2 2 4-4');
          svg.append(path);
          a.append(svg);
        }
        const label = document.createElement('span');
        label.textContent = action.label;
        a.append(label);
        content.append(a);
      }
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'tth-rail-toggle';
      toggle.setAttribute('aria-controls', content.id);
      const expanded = nav.querySelector('.tth-rail-toggle')?.getAttribute('aria-expanded') === 'true';
      const label = document.createElement('span');
      label.textContent = group.title;
      const indicator = document.createElement('span');
      indicator.setAttribute('aria-hidden','true');
      function expand(value) {
        toggle.setAttribute('aria-expanded',String(value));
        indicator.textContent = value ? '−' : '+';
      }
      expand(expanded);
      toggle.append(label,indicator);
      toggle.addEventListener('click',() => expand(toggle.getAttribute('aria-expanded') !== 'true'));
      nav.replaceChildren(title,toggle,content);
      nav.dataset.railKey = key;
    }
    measureRail();
  }

  function scan() {
    pending=false;
    if(typeof DATA==='undefined'||!DATA[active])return;
    for(const el of document.querySelectorAll('a,button')){
      if(el.closest('template'))continue;
      const r=resolve(el);if(!r)continue;
      if(el.tagName==='A'&&!el.hasAttribute('data-nav-raw'))el.dataset.navRaw=el.getAttribute('href')||'';
      let href=r.external;
      if (r.to) {
        el.dataset.navUrl = url(r.site,r.to,r.context);
        const raw = el.dataset.navRaw;
        const isFacilityIdentity = raw === '#home' && el.closest('header') && el.querySelector('.identity-stack');
        const isDoctorFacility = raw === '#facilities' && /^med-facility-\d+$/.test(r.to);
        if (formPage(r.to) || r.site !== active || isDoctorFacility || (isFacilityIdentity && r.to !== 'home')) href = el.dataset.navUrl;
        else if (isFacilityIdentity) href = raw;
      }
      if(href&&el.tagName==='A'&&el.getAttribute('href')!==href)el.setAttribute('href',href);
      const key=JSON.stringify([active,page(),r.action,r.object,r.to,locale()]);
      el.dataset.navAction=r.action;el.dataset.navStatus=r.status;el.dataset.navUnit=active;
      if(r.action==='hotline'&&r.status==='unavailable'&&el.closest('#elder-cta-dock')){const label=el.querySelector('span');const text='Hotline – '+tr('Chưa công bố','Not published');if(label&&label.textContent!==text)label.textContent=text;}
      state.records.set(key,r);
    }
    measureRail();
    hydrate();
  }
  let pending=false;
  function schedule(){if(!pending){pending=true;requestAnimationFrame(scan);}}
  // Registered before legacy handlers. Each recognized action executes exactly once.
  window.addEventListener('click',e=>{
    const el=e.target.closest?.('a,button');if(!el||typeof DATA==='undefined'||!DATA[active])return;
    const r=resolve(el);if(!r)return;
    if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    if(r.action==='back'&&getRailRegistry()[active]){
      e.preventDefault();
      e.stopImmediatePropagation();
      if(r.status==='configured')navBack();
      return;
    }
    if(r.status==='unavailable'){e.preventDefault();e.stopImmediatePropagation();displayUnavailable(r.action==='zalo'?'Zalo OA':'Hotline',tr('Đơn vị chưa công bố kênh liên hệ này. Vui lòng sử dụng thông tin email tại mục Liên hệ.','This contact channel has not been published by this organisation. Please use the email listed under Contact.'));return;}
    if(r.action==='hotline'&&r.external){
      if(el.tagName==='A')el.setAttribute('href',r.external);else{e.preventDefault();location.href=r.external;}
      // A real tel: anchor is left to the operating system; suppress old popup handlers.
      e.stopImmediatePropagation();return;
    }
    if(!r.to)return;
    const targetSite=r.site||active;
    if(targetSite===active&&!document.getElementById('tpl-'+r.to)&&r.to!=='home'){
      if(active==='architecture')return;
      const anchor=document.getElementById(r.to);
      if(anchor&&anchor.tagName!=='TEMPLATE'){e.preventDefault();e.stopImmediatePropagation();anchor.scrollIntoView({behavior:'smooth'});return;}
      // Architecture has its own views. Let its existing router handle these.
      if(active==='architecture')return;
      state.errors.push({...r,error:'missing-target'});e.preventDefault();e.stopImmediatePropagation();
      displayUnavailable(tr('Nội dung chưa có','Content unavailable'),tr('Nội dung này chưa được cung cấp. Vui lòng chọn một mục khác.','This content is not yet available. Please choose another section.'));return;
    }
    if(!DATA[targetSite]||targetSite==='healthcare')return;
    e.preventDefault();
    e.stopImmediatePropagation();
    el.closest('#elder-support-dialog[open]')?.close();
    navigate(r);
  },true);
  function contextParent(){
    const k=page();if(k==='home')return null;
    if (state.context.from && state.context.from !== k && railHas(state.context.from)) return state.context.from;
    const {group,selected}=selectRegistryGroup(k,getRailRegistry()[active]||[]);
    if (selected !== k && railHas(selected)) return selected;
    const root=group?.route?.slice(1);
    return root&&root!==k&&railHas(root)?root:'home';
  }
  function canGoBack(){return getRailRegistry()[active] ? tthHistoryDepth()>0||contextParent()!==null : history.length>1;}
  function start(){
    state.context=parseContext();
    // Resolve native fragment links opened in a new tab against their source-page URL.
    const fragment=location.hash.slice(1);
    if(validKey(fragment)&&document.getElementById('tpl-'+fragment)){
      const c=formPage(fragment)?{...objectContext(page()),...state.context}:{};
      history.replaceState(history.state,'',url(active,fragment,c));state.context=c;
      if(NORMALIZED[active])demoPref=preferences(c);tthRestoreState({site:active,route:'#'+fragment,lang:locale()});
    }
    // Restore object context before booking forms are mounted, including reload/back/forward.
    const restore=tthRestoreState;
    tthRestoreState=function(x){state.context=parseContext();if(NORMALIZED[x.site])demoPref=preferencesFor(x.site,state.context);return restore(x);};
    function preferencesFor(site,c){const previous=active;/* preferences() reads active; restore before first mount is handled below */
      if(site===previous)return preferences(c);
      const d=NORMALIZED[site],pref={},m=/^med-(doctor|service|package|program)-(\d+)$/.exec(c.object||'');
      if(m&&d?.[m[1]==='package'?'packages':m[1]+'s']?.[+m[2]]){pref.type=m[1];pref.index=+m[2];}
      if(c.facility!==undefined&&d?.facilities[+c.facility]){pref.facility=+c.facility;if(!pref.type){pref.type='facility';pref.index=+c.facility;}geoSelected[site]=+c.facility;}
      if(/^\d+$/.test(c.specialty||''))pref.specialty=+c.specialty;return pref;
    }
    const controls=updateNavControls;
    updateNavControls=function(){controls();const b=document.getElementById('nav-recent');if(b){b.disabled=!canGoBack();b.title=tr('Quay lại trang trước','Back to the previous page');}};
    navBack=function(){if(!getRailRegistry()[active]){if(history.length>1)history.back();return;}if(tthHistoryDepth()>0){history.back();return;}const dest=contextParent();if(dest)navigate({site:active,to:dest,context:{}});};
    const style=document.createElement('style');
    style.textContent=railCSS;
    document.head.append(style);
    const write=tthWriteURL;
    tthWriteURL=function(replace=false){
      if(!formPage(page())){state.context={};const u=new URL(location.href);let changed=false;for(const k of contextKeys){if(u.searchParams.has('nav_'+k)){u.searchParams.delete('nav_'+k);changed=true;}}if(changed)history.replaceState(history.state,'',u.href);}
      const result=write(replace);if(!tthRestoringURL)renderUtilityRail();schedule();return result;
    };
    const lang=clinicalLang;
    clinicalLang=function(l){const ctx=state.context;const result=lang(l);state.context=ctx;hydrate();schedule();return result;};
    new MutationObserver(schedule).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['href','onclick']});
    if(formPage(page())&&Object.keys(state.context).length)tthRestoreState(tthURLState());
    window.addEventListener('resize',measureRail,{passive:true});
    window.addEventListener('scroll', () => {
      if (railScrollFrame) return;
      railScrollFrame = requestAnimationFrame(() => {
        railScrollFrame = undefined;
        fitStickyRail();
      });
    }, {passive:true});
    updateNavControls();renderUtilityRail();schedule();
  }
  window.TTHNavigation={version:VERSION,url,resolve,ownsUtility,records:()=>[...state.records.values()],errors:()=>state.errors.slice(),context:()=>({...state.context})};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
