/* Central navigation contract. No styling, brand content or patient data is changed. */
(function () {
  'use strict';
  const VERSION = '2026-12-01.1';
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
    const i=d?.facilities.findIndex(x=>x.route===p);
    if(i>=0)c.facility=String(i);
    return c;
  }
  function contract(el) {
    const raw=el.getAttribute('data-nav-raw') ?? el.getAttribute('href') ?? '';
    const inline=el.getAttribute('onclick') || '';
    const text=(el.textContent || el.getAttribute('aria-label') || '').trim().replace(/\s+/g,' ');
    const origin=page(); let site=el.dataset.site||active, dest=null, action='page', ctx={};
    const data=NORMALIZED[active];
    if(el.id==='nav-recent')return {action:'back',status:history.length>1?'configured':'unavailable'};
    if(el.id==='nav-up'||el.id==='nav-down')return {action:el.id==='nav-up'?'top':'bottom',status:'configured'};
    const language=/^clinicalLang\(['"](vi|en)['"]\)/.exec(inline);
    if(language)return {site:active,to:origin,action:'language',context:{...state.context},language:language[1],object:state.context.object||origin,status:'configured'};
    if(/^closeSite\(/.test(inline))return {site:'catalog',to:'home',action:'catalog',context:{},status:'configured'};
    if(/^(?:openAdvancedSearch|search)\(/.test(inline))return {action:'search',scope:active,status:'configured'};
    if(el.tagName==='FORM')return {action:'submit',status:medical.has(active)&&origin==='guide'?'configured':'illustrative'};
    if (el.matches('[data-tth-contact]')) {dest=medical.has(active)?'guide':'contact';action='contact';}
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
    if(dest==='med-facility')dest='facilities';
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
        form.elements.facility?.addEventListener('change',apply);apply();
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
html[data-tth-rail] body.portal-site #app .side[data-tth-utility] > h3 {font-size:18px!important;line-height:1.35!important;margin:0 0 10px!important}
html[data-tth-rail] body.portal-site #app .side[data-tth-utility] .v19-side-links {display:flex!important;flex-direction:column!important;gap:2px!important}
html[data-tth-rail] body.portal-site #app .side[data-tth-utility] .v19-side-links > a {
 display:block!important;min-width:0!important;padding:10px 12px!important;border-radius:4px!important;
 font-size:15px!important;line-height:1.45!important;white-space:normal!important;
 text-decoration:none!important;border-inline-start:3px solid transparent!important;
}
html[data-tth-rail] body.portal-site #app .side[data-tth-utility] .v19-side-links > a[aria-current] {
 font-weight:700!important;background:rgba(110,110,110,.09)!important;border-inline-start-color:currentColor!important;
}
html[data-tth-rail] body.portal-site #app .side[data-tth-utility] .v19-side-links > a:hover {background:rgba(110,110,110,.06)!important}
html[data-tth-rail] body.portal-site #app .side[data-tth-utility] :is(a,button):focus-visible {outline:2px solid currentColor!important;outline-offset:3px}
html[data-tth-rail] body.portal-site #app .side[data-tth-utility] [data-tth-context-cta] {
 display:flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;
 width:100%!important;min-height:44px!important;max-width:100%!important;white-space:normal!important;
 padding:10px 12px!important;line-height:1.4!important;font-weight:650!important;text-align:center!important;
 box-sizing:border-box!important;margin-top:12px!important;border-radius:6px!important;
}
html[data-tth-rail] body.portal-site #app .side[data-tth-utility] [data-tth-context-cta] svg {flex:0 0 18px;width:18px;height:18px}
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
/* Bronze is a secondary accent, not a replacement for each logo's base colour. */
html[data-tth-nguyen] body.portal-site {--tth-bronze:#86602A;--tth-bronze-soft:#F7F1E6;--tth-bronze-line:#D8C6A3}
html[data-tth-nguyen] body.portal-site #app .side[data-tth-utility] {border:1px solid var(--tth-bronze-line)!important;border-top:3px solid var(--tth-bronze)!important}
html[data-tth-nguyen] body.portal-site #app .side[data-tth-utility] > h3 {color:var(--tth-bronze)!important}
html[data-tth-nguyen] body.portal-site #app .side[data-tth-utility] .v19-side-links > a[aria-current] {
 color:var(--tth-bronze)!important;background:var(--tth-bronze-soft)!important;border-inline-start-color:var(--tth-bronze)!important;
}
html[data-tth-nguyen] body.portal-site #app .side[data-tth-utility] .v19-side-links > a:hover {color:var(--tth-bronze)!important;background:var(--tth-bronze-soft)!important}
html[data-tth-nguyen] body.portal-site :is(header,#app) :is(a,button)[data-nav-action="booking"],
html[data-tth-nguyen] body.portal-site #app .side[data-tth-utility] [data-tth-context-cta] {
 background:var(--tth-bronze)!important;color:white!important;border-color:var(--tth-bronze)!important;
}
html[data-tth-nguyen] body.portal-site header :is(a,button)[aria-current="page"] {color:var(--tth-bronze)!important}
html[data-tth-nguyen] body.portal-site #app :is(.loc-chip,.med-kicker) {color:var(--tth-bronze)!important}
html[data-tth-nguyen] body.portal-site #app .loc-chip {background:var(--tth-bronze-soft)!important;border-color:var(--tth-bronze-line)!important}
`;
  function railRoute(el){
    const raw=el.getAttribute('data-nav-raw')||el.getAttribute('href')||'';
    if(raw.startsWith('#'))return raw.slice(1);
    try{const u=new URL(raw,location.href);if(u.origin===location.origin&&u.searchParams.get('site')===active)return u.searchParams.get('page')||'';}catch{}
    return '';
  }
  function railHas(k){return validKey(k)&&document.getElementById('tpl-'+k)?.tagName==='TEMPLATE';}
  function railName(a){return (a?.textContent||'').trim().replace(/[›↗→⌄▾▼]+\s*$/,'').trim();}
  function railParent(k){
    if(/^med-facility(?:-\d+)?$/.test(k))return ['facilities'];
    if(/^med-doctor-\d+$/.test(k))return ['doctors','doctor'];
    if(/^med-service-\d+$/.test(k))return ['treatment','services'];
    if(/^med-package-\d+$/.test(k))return ['packages','treatment'];
    if(/^med-program-\d+$/.test(k))return ['programs'];
    if(/^clinical-\d+$/.test(k))return ['clinical','specialties','specialty'];
    if(/^(article-|group-news-|news-)/.test(k))return ['news','media'];
    if(/^job-/.test(k))return ['career-search','careers'];
    if(/^(field-|member-)/.test(k))return ['ecosystem'];
    return [];
  }
  function railGroups(){
    return [...document.querySelectorAll('header details')].map(d=>{
      const primary=d.querySelector('summary a[href],summary [data-nav-raw]');
      const root=railRoute(primary||d.querySelector('a[href]')||d);
      const title=railName(d.querySelector('summary .v19-menulabel')||primary||d.querySelector('summary'));
      const links=[],seen=new Set();
      for(const a of d.querySelectorAll('a[href]')){
        const k=railRoute(a),name=railName(a);
        if(!railHas(k)||!name||seen.has(k)||['med-book','med-program-register'].includes(k))continue;
        seen.add(k);links.push({k,name});
      }
      return {root,title,links};
    }).filter(g=>g.links.length);
  }
  function railGroup(k,groups){
    const direct=groups.find(g=>g.root===k||g.links.some(x=>x.k===k));
    if(direct)return {group:direct,selected:k};
    for(const parent of railParent(k)){
      const g=groups.find(g=>g.root===parent||g.links.some(x=>x.k===parent));
      if(g)return {group:g,selected:parent};
    }
    return {group:null,selected:k};
  }
  function syncUtilityRail(){
    const html=document.documentElement,enabled=active!=='healthcare'&&active!=='catalog'&&document.body.classList.contains('portal-site');
    if(!enabled){html.removeAttribute('data-tth-rail');html.removeAttribute('data-tth-nguyen');return;}
    html.setAttribute('data-tth-rail','1');
    if(nguyenBrands.has(active))html.setAttribute('data-tth-nguyen','1');else html.removeAttribute('data-tth-nguyen');
    if(!document.getElementById('tth-utility-rail-20261201')){
      const style=document.createElement('style');style.id='tth-utility-rail-20261201';style.textContent=railCSS;document.head.append(style);
    }
    const header=document.querySelector('header.header,header');
    if(header){
      const pos=getComputedStyle(header).position;
      const h=pos==='fixed'||pos==='sticky'?Math.max(0,header.getBoundingClientRect().bottom):header.offsetHeight;
      const v=Math.ceil(h+14)+'px';
      if(html.style.getPropertyValue('--tth-rail-top')!==v)html.style.setProperty('--tth-rail-top',v);
    }
    const k=page(),groups=railGroups(),chosen=railGroup(k,groups);
    for(const side of document.querySelectorAll('#app .pagebody .side')){
      side.dataset.tthUtility='1';
      side.setAttribute('role','navigation');side.setAttribute('aria-label',tr('Điều hướng nội dung liên quan','Related content navigation'));
      const h=side.querySelector(':scope > h3');
      let list=side.querySelector(':scope > .v19-side-links');
      const currentLinks=list?[...list.querySelectorAll('a[href]')]:[...side.querySelectorAll(':scope > a[href]')].filter(a=>!a.matches('.button,[data-tth-context-cta]'));
      let links=currentLinks.map(a=>({k:railRoute(a),name:railName(a)})).filter(x=>railHas(x.k)&&x.name);
      if(chosen.group){
        links=chosen.group.links;
        if(h&&chosen.group.title&&h.textContent!==chosen.group.title)h.textContent=chosen.group.title;
      }
      const seen=new Set();links=links.filter(x=>!seen.has(x.k)&&seen.add(x.k)&&!['med-book','med-program-register'].includes(x.k));
      if(links.length){
        if(!list){
          list=document.createElement('div');list.className='v19-side-links';
          if(h)h.after(list);else side.prepend(list);
          for(const a of currentLinks)if(railHas(railRoute(a)))a.remove();
        }
        const key=JSON.stringify([active,k,locale(),links]);
        if(list.dataset.tthUtilityKey!==key||list.querySelectorAll('a').length!==links.length||[...list.querySelectorAll('a')].some((a,i)=>railRoute(a)!==links[i].k)){
          const nodes=links.map(x=>{const a=document.createElement('a');a.href='#'+x.k;a.textContent=x.name;return a;});
          list.replaceChildren(...nodes);list.dataset.tthUtilityKey=key;
        }
        const selected=links.some(x=>x.k===k)?k:chosen.selected;
        for(const a of list.querySelectorAll('a')){
          const current=railRoute(a)===selected;
          if(current){const v=selected===k?'page':'location';if(a.getAttribute('aria-current')!==v)a.setAttribute('aria-current',v);}
          else if(a.hasAttribute('aria-current'))a.removeAttribute('aria-current');
        }
      }
      // Existing contextual CTA and central contract keep the selected doctor,
      // service, package, programme or facility. No second competing click handler.
      const cta=side.querySelector('[data-tth-context-cta],a.button[data-nav-action="booking"],button[data-nav-action="booking"]');
      if(cta&&cta.dataset.navAction==='booking'&&!cta.querySelector('svg')){
        const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
        svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');
        svg.setAttribute('stroke-width','1.7');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');
        for(const d of ['M7 3v4m10-4v4M4 9h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1z','m9 15 2 2 4-4']){
          const p=document.createElementNS(ns,'path');p.setAttribute('d',d);svg.append(p);
        }
        cta.prepend(svg);
      }
    }
  }

  function scan() {
    pending=false;
    if(typeof DATA==='undefined'||!DATA[active])return;
    for(const el of document.querySelectorAll('a,button')){
      if(el.closest('template'))continue;
      const r=resolve(el);if(!r)continue;
      if(el.tagName==='A'&&!el.hasAttribute('data-nav-raw'))el.dataset.navRaw=el.getAttribute('href')||'';
      let href=r.external;
      if(r.to){el.dataset.navUrl=url(r.site,r.to,r.context);if(formPage(r.to))href=el.dataset.navUrl;}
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
    updateNavControls=function(){controls();const b=document.getElementById('nav-recent');if(b){b.disabled=history.length<=1;b.title=tr('Quay lại trang trước','Back to the previous page');}};
    navBack=function(){if(history.length>1)history.back();};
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
