/* Central navigation contract. No styling, brand content or patient data is changed. */
(function () {
  'use strict';
  const VERSION = '2026-12-02.5-audit';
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
    // Intent is determined by the action on the card, independently of its editorial field.
    if(/^(Kết nối hợp tác|Connect for partnerships|Partnership enquiries|Liên hệ hợp tác)/i.test(text)){
      dest=medical.has(active)?'guide':'contact';action='partnership';ctx={...objectContext(origin),...ctx,intent:'partner'};
    }else if(dest==='contact'||(dest==='guide'&&action==='contact')){
      action='contact';ctx={...objectContext(origin),...ctx,intent:/truyền thông|báo chí|press|media/i.test(text)?'press':/cộng đồng|community/i.test(text)?'community':/hợp tác|đầu tư|partner|investment/i.test(text)?'partner':'info'};
    }else if(dest==='med-book'){
      action='booking';ctx={...objectContext(origin),...ctx};
    }else if(dest==='med-program-register'){
      action='programme';ctx={...objectContext(origin),...ctx};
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
    history.pushState({tth:TTH_HISTORY_MARKER,depth:tthHistoryDepth()+1,site:r.site,route:'#'+r.to,lang},'',destURL);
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
html[data-tth-rail] body.portal-site #app .pagebody .side[data-tth-utility] {
 box-sizing:border-box!important;min-width:0!important;align-self:start!important;
 border-radius:8px!important;padding:16px!important;overflow-wrap:anywhere;
}
html[data-tth-rail] body.portal-site #app .side[data-tth-utility] :is(a,button):focus-visible {outline:2px solid currentColor!important;outline-offset:3px}
@media(min-width:1051px){
 html[data-tth-rail] body.portal-site #app .pagebody .side[data-tth-utility] {
  position:sticky!important;top:var(--tth-rail-top,100px)!important;
  max-height:calc(100dvh - var(--tth-rail-top,100px) - 18px)!important;
  overflow-y:auto!important;overscroll-behavior:contain;scrollbar-width:thin;
 }
}
@media(max-width:1050px){
 html[data-tth-rail] body.portal-site #app .pagebody .side[data-tth-utility] {
  position:relative!important;top:auto!important;max-height:none!important;overflow:visible!important;
 }
}
html[data-tth-nguyen] body.portal-site :is(header,#app) :is(a,button)[data-nav-action="booking"] {
 background:var(--tth-bronze)!important;color:white!important;border-color:var(--tth-bronze)!important;
}
html[data-tth-nguyen] body.portal-site header :is(a,button)[aria-current="page"] {color:var(--tth-bronze)!important}
html[data-tth-nguyen] body.portal-site #app :is(.loc-chip,.med-kicker) {color:var(--tth-bronze)!important}
html[data-tth-nguyen] body.portal-site #app .loc-chip {background:var(--tth-bronze-soft)!important;border-color:var(--tth-bronze-line)!important}

/* Preserve existing sidebar content. Only hide a verified duplicate navigation block. */
html[data-tth-rail] body.portal-site #app .side[data-tth-utility] > [data-tth-rail-verified-duplicate]{display:none!important}
html[data-tth-rail] body.portal-site #app .side[data-tth-utility] [data-tth-rail-owned]{display:block!important;min-width:0!important}
html[data-tth-rail] body.portal-site #app .side[data-tth-utility] .tth-rail-heading{font-size:18px!important;font-weight:750!important;line-height:1.35!important;margin:0 0 12px!important;color:#263745!important;padding:0 0 10px!important;border-bottom:2px solid currentColor!important}
html[data-tth-rail] body.portal-site #app .side[data-tth-utility] .tth-rail-links{display:flex!important;flex-direction:column!important;gap:0!important}
html[data-tth-rail] body.portal-site #app .side[data-tth-utility] .tth-rail-links>a{display:block!important;visibility:visible!important;opacity:1!important;position:static!important;width:auto!important;height:auto!important;max-height:none!important;overflow:visible!important;padding:10px 12px!important;border-bottom:1px solid #dfe3e5!important;border-inline-start:3px solid transparent!important;font-size:15px!important;line-height:1.45!important;white-space:normal!important;text-decoration:none!important;color:#263745!important}
html[data-tth-rail] body.portal-site #app .side[data-tth-utility] .tth-rail-links>a[aria-current]{font-weight:750!important;background:#edf2f5!important;border-inline-start-color:currentColor!important}
html[data-tth-rail] body.portal-site #app .side[data-tth-utility] .tth-rail-links>a:hover{background:#edf2f5!important}
html[data-tth-nguyen] body.portal-site{--tth-bronze:#80541C;--tth-bronze-soft:#F1E3C9;--tth-bronze-line:#BD985C}
html[data-tth-nguyen] body.portal-site #app .side[data-tth-utility]{border:1px solid var(--tth-bronze-line)!important;border-top:4px solid var(--tth-bronze)!important;background:#fff!important}
html[data-tth-nguyen] body.portal-site #app .side[data-tth-utility] .tth-rail-heading{color:var(--tth-bronze)!important}
html[data-tth-nguyen] body.portal-site #app .side[data-tth-utility] .tth-rail-links>a[aria-current]{color:#62400F!important;background:var(--tth-bronze-soft)!important;border-inline-start-color:var(--tth-bronze)!important}
html[data-tth-rail] body.portal-site #app .side[data-tth-utility] a.tth-rail-action{display:flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;min-height:44px!important;height:auto!important;max-height:64px!important;box-sizing:border-box!important;width:100%!important;padding:10px 12px!important;margin:12px 0 0!important;border-radius:6px!important;font-size:15px!important;line-height:1.35!important;font-weight:650!important;text-decoration:none!important;white-space:normal!important;background:#45515d!important;color:#fff!important}
html[data-tth-nguyen] body.portal-site #app .side[data-tth-utility] a.tth-rail-action{background:var(--tth-bronze)!important;color:white!important}
html[data-tth-rail] body.portal-site #app .side[data-tth-utility] a.tth-rail-action::before,html[data-tth-rail] body.portal-site #app .side[data-tth-utility] a.tth-rail-action::after{content:none!important;display:none!important}
html[data-tth-rail] body.portal-site #app .side[data-tth-utility] a.tth-rail-action>svg{display:block!important;flex:0 0 18px!important;width:18px!important;height:18px!important;min-width:18px!important;min-height:18px!important;max-width:18px!important;max-height:18px!important;margin:0!important;padding:0!important;position:static!important;transform:none!important}

html[data-tth-rail] body.portal-site #app .qc119-portal-nav[data-tth-rail-duplicate]{display:none!important}
html[data-tth-rail] body.portal-site #app .tth-rail-toggle{display:none}
@media(max-width:1050px){
 html[data-tth-rail] body.portal-site #app .pagebody:has(> .side[data-tth-utility]){
  grid-template-columns:minmax(0,1fr)!important;
 }
 html[data-tth-rail] body.portal-site #app .pagebody .side[data-tth-utility]{
  order:-1;position:sticky!important;top:var(--tth-rail-top,100px)!important;z-index:2;
  background:#fff!important;padding:0 12px!important;max-height:45dvh!important;overflow:auto!important;scroll-padding-top:44px;
 }
 html[data-tth-rail] body.portal-site #app .side[data-tth-utility] .tth-rail-heading{display:none!important}
 html[data-tth-rail] body.portal-site #app .side[data-tth-utility] .tth-rail-toggle{
  display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;
  min-height:44px;padding:8px 0;border:0;background:#fff;
  color:var(--tth-bronze,#263745);font:inherit;font-weight:700;text-align:start;cursor:pointer;
  position:sticky;top:0;z-index:1;
 }
 html[data-tth-rail] body.portal-site #app .side[data-tth-utility] .tth-rail-toggle[aria-expanded="false"] ~ :is(.tth-rail-links,.tth-rail-action){
  display:none!important;
 }
}
html[data-tth-nguyen] body.portal-site header .brand-name-stack .identity-name,
html[data-tth-nguyen] body.portal-site header .brand-name-stack>span:first-child{color:#80541C!important;font-weight:750!important}
html[data-tth-nguyen] body.portal-site header .brand-name-stack .identity-description{color:#414B54!important}
html[data-tth-nguyen] body.portal-site #app .qc119-portal-nav a[aria-current="page"]{background:#80541C!important;color:#fff!important;border-color:#80541C!important}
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
  function selectRegistryGroup(k,groups,preferredRoot){
    const direct=groups.filter(g=>registryEntries(g).some(x=>x.k===k));
    if(direct.length)return {group:direct.find(g=>g.route.slice(1)===preferredRoot)||direct[0],selected:k};
    for(const parent of railParent(k)){
      const g=groups.find(x=>registryEntries(x).some(y=>y.k===parent));
      if(g)return {group:g,selected:parent};
    }
    return {group:null,selected:k};
  }
  function railMenuGroup(root){
    return [...document.querySelectorAll('header details')].find(d=>d.dataset.v19Root===root||railRoute(d.querySelector('summary a[href],summary [data-nav-raw]'))===root);
  }
  function railGroupFor(k){
    const groups=getRailRegistry()[active]||[];
    const app=document.getElementById('app');
    const tabs=app?.querySelector('.qc119-portal-nav');
    const live=[...(tabs?.querySelectorAll('a[href]')||[])].map(el=>({k:railCanonical(railRoute(el)),name:railName(el)})).filter(x=>x.k&&x.name);
    const currentMenu=[...document.querySelectorAll('header details')].find(d=>d.matches('.accepted-current,.v19-active,[aria-current="page"]'));
    const preferredRoot=railRoute(currentMenu?.querySelector('summary a[href]'))||currentMenu?.dataset.v19Root||live[0]?.k;
    const canonical=railCanonical(k);
    const {group,selected}=selectRegistryGroup(canonical,groups,preferredRoot);
    // The horizontal navigator is another rendering of the same registry. Never
    // merge a legacy .side link into it. Header is used only for labels.
    if(!group){
      // Retain the existing navigation when no canonical group can be resolved.
      // Use only live, same-brand, existing destinations; never invent a target.
      const safe=live.filter((x,i,a)=>railHas(x.k)&&a.findIndex(y=>y.k===x.k)===i);
      return {title:tr('Điều hướng','Navigation'),links:safe,selected:canonical,tabs:null};
    }
    const root=group.route.slice(1),menu=railMenuGroup(root);
    const menuLabels=new Map([...menu?.querySelectorAll('a[href],a[data-nav-raw]')||[]].map(el=>[railCanonical(railRoute(el)),railName(el)]));
    const liveIsCurrent=live.some(x=>x.k===k)&&live.some(x=>x.k===root);
    const liveLabels=new Map(liveIsCurrent?live.map(x=>[x.k,x.name]):[]);
    const title=railName(menu?.querySelector('summary .v19-menulabel,summary .tth-menu-primary,summary a'))||liveLabels.get(root)||railTranslate(group.title);
    const seen=new Set();
    const links=registryEntries(group).filter(x=>railHas(x.k)&&!railForms.has(x.k)&&!seen.has(x.k)&&seen.add(x.k)).map(x=>({
      k:x.k,name:locale()==='en'?(menuLabels.get(x.k)||railTranslate(x.name)):(liveLabels.get(x.k)||menuLabels.get(x.k)||railTranslate(x.name))
    }));
    if (selected !== canonical && railHas(k)) {
      const detailTitle = app.querySelector('h1')?.textContent.trim();
      if (detailTitle) links.push({k, name: detailTitle});
    }
    const railRoutes = new Set(links.map(x=>x.k));
    const duplicates = live.length > 0 && live.every(x=>railRoutes.has(x.k)||railForms.has(x.k));
    return {title,links,selected,tabs:duplicates?tabs:null};
  }
  function railAction(k){
    if(medical.has(active)){
      if(/^med-program-\d+$/.test(k)&&railHas('med-program-register'))return {to:'med-program-register',label:tr('Đăng ký tham gia','Register to participate')};
      if((/^(med-(doctor|service|package|facility)-\d+|clinical-\d+)$/.test(k)||['treatment','services','packages','doctors','clinical','specialties'].includes(k))&&railHas('med-book'))return {to:'med-book',label:tr('Đặt lịch khám','Book an appointment'),calendar:true};
    }
    if(active==='elder'&&/care|service|admission/.test(k)&&railHas('contact'))return {to:'contact',label:tr('Liên hệ tư vấn','Contact for advice')};
    if(active==='group'&&(/^job-/.test(k)||k==='career-search')&&railHas('apply'))return {to:'apply',label:tr('Ứng tuyển','Apply')};
    return null;
  }
  function syncUtilityRail(){
    const html=document.documentElement,enabled=(medical.has(active)||active==='group'||active==='elder')&&document.body.classList.contains('portal-site');
    if(!enabled){html.removeAttribute('data-tth-rail');html.removeAttribute('data-tth-nguyen');return;}
    html.setAttribute('data-tth-rail','1');
    if(nguyenBrands.has(active))html.setAttribute('data-tth-nguyen','1');else html.removeAttribute('data-tth-nguyen');
    if(!document.getElementById('tth-utility-rail-20261201')){
      const style=document.createElement('style');style.id='tth-utility-rail-20261201';style.textContent=railCSS;document.head.append(style);
    }
    const header=document.querySelector('header.header,header');
    if(header){const v=Math.ceil(header.offsetHeight+Math.max(0,header.offsetTop)+14)+'px';if(html.style.getPropertyValue('--tth-rail-top')!==v)html.style.setProperty('--tth-rail-top',v);}
    const k=page(),chosen=railGroupFor(k);
    const links=chosen.links;
    const usable=k!=='home'&&!railForms.has(k)&&links.some(x=>x.k!==k);
    if(usable){
      let layout=document.querySelector('#app > .pagebody:has(> main)');
      const elderContent=active==='elder'&&document.querySelector('#app > .el-wrap.el-page');
      if(!layout&&elderContent){
        layout=document.createElement('div');
        layout.className='pagebody';
        const main=document.createElement('main');
        elderContent.before(layout);
        layout.append(main);
        main.append(elderContent);
      }
      if(layout&&!layout.querySelector(':scope > .side')){
        const side=document.createElement('aside');
        side.className='side';
        layout.append(side);
      }
    }
    for(const side of document.querySelectorAll('#app .pagebody .side')){
      side.removeAttribute('data-tth-rail-empty');
      for(const child of side.querySelectorAll(':scope > [data-tth-rail-verified-duplicate]'))child.removeAttribute('data-tth-rail-verified-duplicate');
      if(!usable){
        // A missing registry group must not erase the existing sidebar or clinical information.
        side.removeAttribute('data-tth-utility');side.querySelector(':scope > [data-tth-rail-owned]')?.remove();continue;
      }
      side.dataset.tthUtility='1';
      const title=chosen.title;
      let owned=side.querySelector(':scope > [data-tth-rail-owned]');
      if(!owned){owned=document.createElement('nav');owned.dataset.tthRailOwned='1';side.append(owned);}
      owned.setAttribute('aria-label',title);
      const action=railAction(k),selected=links.some(x=>x.k===k)?k:chosen.selected;
      const key=JSON.stringify([active,k,locale(),title,links,selected,action]);
      // Deduplicate only the known legacy navigation wrapper if every target is represented.
      // Other sidebar children (clinical details, forms, editorial text) remain visible.
      const covered=new Set(links.map(x=>x.k));
      for(const child of side.querySelectorAll(':scope > .v19-side-links')){
        const anchors=[...child.querySelectorAll('a[href]')];
        const textOutsideLinks=child.cloneNode(true);textOutsideLinks.querySelectorAll('a').forEach(a=>a.remove());
        if(anchors.length&&anchors.every(a=>covered.has(railCanonical(railRoute(a))))&&!textOutsideLinks.textContent.trim())child.setAttribute('data-tth-rail-verified-duplicate','1');
      }
      if(owned.dataset.railKey!==key){
        const heading=document.createElement('h3');heading.className='tth-rail-heading';heading.textContent=title;
        const list=document.createElement('div');list.className='tth-rail-links';
        for(const x of links){const a=document.createElement('a');a.href='#'+x.k;a.textContent=x.name;if(x.k===selected)a.setAttribute('aria-current',x.k===k?'page':'location');list.append(a);}
        const toggle=document.createElement('button');
        toggle.type='button';
        toggle.className='tth-rail-toggle';
        toggle.setAttribute('aria-expanded','false');
        const label=document.createElement('span');
        label.textContent=title;
        const indicator=document.createElement('span');
        indicator.textContent='+';
        indicator.setAttribute('aria-hidden','true');
        toggle.append(label,indicator);
        toggle.addEventListener('click',()=>{
          const expanded=toggle.getAttribute('aria-expanded')==='true';
          toggle.setAttribute('aria-expanded',String(!expanded));
          indicator.textContent=expanded?'+':'−';
        });
        const nodes=[heading,toggle,list];
        if(action){
          const a=document.createElement('a');a.className='tth-rail-action';a.href='#'+action.to;
          if(action.calendar){
            const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
            for(const [attr,val] of Object.entries({viewBox:'0 0 24 24',width:'18',height:'18',fill:'none',stroke:'currentColor','stroke-width':'1.7','aria-hidden':'true'}))svg.setAttribute(attr,val);
            const p=document.createElementNS(ns,'path');p.setAttribute('d','M7 3v4m10-4v4M4 9h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1z M9 15l2 2 4-4');svg.append(p);a.append(svg);
          }
          const label=document.createElement('span');label.textContent=action.label;a.append(label);nodes.push(a);
        }
        owned.replaceChildren(...nodes);owned.dataset.railKey=key;
      }
    }
    const hasRail=!!document.querySelector('#app .pagebody .side[data-tth-utility] [data-tth-rail-owned]');
    if(usable&&hasRail&&chosen.tabs)chosen.tabs.setAttribute('data-tth-rail-duplicate','1');
    for(const n of document.querySelectorAll('#app .qc119-portal-nav[data-tth-rail-duplicate]'))if(!hasRail||n!==chosen.tabs)n.removeAttribute('data-tth-rail-duplicate');
  }

  function scan() {
    pending=false;
    if(typeof DATA==='undefined'||!DATA[active])return;
    for(const el of document.querySelectorAll('a,button')){
      if(el.closest('template'))continue;
      const r=resolve(el);if(!r)continue;
      if(el.tagName==='A'&&!el.hasAttribute('data-nav-raw'))el.dataset.navRaw=el.getAttribute('href')||'';
      let href=r.external;
      if(r.to){el.dataset.navUrl=url(r.site,r.to,r.context);if(formPage(r.to)||r.site!==active)href=el.dataset.navUrl;}
      if(href&&el.tagName==='A'&&el.getAttribute('href')!==href)el.setAttribute('href',href);
      const key=JSON.stringify([active,page(),r.action,r.object,r.to,locale()]);
      el.dataset.navAction=r.action;el.dataset.navStatus=r.status;el.dataset.navUnit=active;
      if(r.action==='hotline'&&r.status==='unavailable'&&el.closest('#elder-cta-dock')){const label=el.querySelector('span');const text='Hotline – '+tr('Chưa công bố','Not published');if(label&&label.textContent!==text)label.textContent=text;}
      state.records.set(key,r);
    }
    syncUtilityRail();
    hydrate();
  }
  let pending=false;
  function schedule(){if(!pending){pending=true;requestAnimationFrame(scan);}}
  // Registered before legacy handlers. Each recognized action executes exactly once.
  window.addEventListener('click',e=>{
    const el=e.target.closest?.('a,button');if(!el||typeof DATA==='undefined'||!DATA[active])return;
    const r=resolve(el);if(!r)return;
    if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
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
    e.preventDefault();e.stopImmediatePropagation();navigate(r);
  },true);
  function groupParent(){
    const k=page();if(k==='home')return null;
    const groups=getRailRegistry().group||[];
    const {group}=selectRegistryGroup(k,groups);
    const root=group?.route?.slice(1);
    return root&&root!==k&&railHas(root)?root:'home';
  }
  function canGoBack(){return active==='group'?(tthHistoryDepth()>0||groupParent()!==null):history.length>1;}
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
    navBack=function(){if(active!=='group'){if(history.length>1)history.back();return;}if(tthHistoryDepth()>0){history.back();return;}const dest=groupParent();if(dest)navigate({site:'group',to:dest,context:{}});};
    const write=tthWriteURL;
    tthWriteURL=function(replace=false){
      if(!formPage(page())){state.context={};const u=new URL(location.href);let changed=false;for(const k of contextKeys){if(u.searchParams.has('nav_'+k)){u.searchParams.delete('nav_'+k);changed=true;}}if(changed)history.replaceState(history.state,'',u.href);}
      const result=write(replace);schedule();return result;
    };
    const lang=clinicalLang;
    clinicalLang=function(l){const ctx=state.context;const result=lang(l);state.context=ctx;hydrate();schedule();return result;};
    new MutationObserver(schedule).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['href','onclick']});
    if(formPage(page())&&Object.keys(state.context).length)tthRestoreState(tthURLState());
    window.addEventListener('resize',schedule,{passive:true});
    updateNavControls();schedule();
  }
  window.TTHNavigation={version:VERSION,url,resolve,records:()=>[...state.records.values()],errors:()=>state.errors.slice(),context:()=>({...state.context})};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
