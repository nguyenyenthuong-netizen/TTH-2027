/* Scoped interaction: project filters and no live booking on planned/legacy project routes.
 * Never rewrite Group, Healthcare, Thai Thuong Hoang, or Nguyen Phuc.
 */
(()=>{
 'use strict';
 const reg=()=>window.tthPlannedFacilityRegistry;
 const brand=()=>typeof active==='string'?active:new URL(location.href).searchParams.get('site');
 const route=()=>typeof currentHash==='string'?currentHash.replace(/^#/,''):(new URL(location.href).searchParams.get('page')||location.hash.slice(1)||'home');
 const en=()=>document.documentElement.lang==='en';
 const current=()=>{
    const b=brand(),r=route(),brandRecord=reg()?.brands?.[b];
    if(!brandRecord)return '';
    if(reg()?.byRoute?.[r]?.brand===b)return 'planned';
    if(/^project-specialty-/.test(r)&&r.startsWith('project-specialty-'+b+'-'))return 'planned';
    if(/^med-facility-/.test(r))return 'sample';
    if(b==='bach'&&/^(?:specialty-[34]|clinical-[34]|med-service-[34]|med-package-2)$/.test(r))return 'sample';
    return '';
 };
 function applyFilters(section){
    const area=section.querySelector('[data-project-filter="area"]')?.value||'all';
    const specialty=section.querySelector('[data-project-filter="specialty"]')?.value||'all';
    let visible=0;
    for(const card of section.querySelectorAll('.planned-grid > .planned-card')){
       const show=(area==='all'||card.dataset.projectId===area)&&(specialty==='all'||card.dataset.projectScope.split(',').includes(specialty));
       if(card.hidden===show)card.hidden=!show;
       if(show)visible++;
    }
    const empty=section.querySelector('.planned-empty');if(empty&&empty.hidden===(visible===0))empty.hidden=visible!==0;
    const count=section.querySelector('.planned-result-count');if(count){
      const sig=String(visible)+'-'+(en()?'en':'vi');
      if(count.dataset.projectResultSig!==sig){count.dataset.projectResultSig=sig;count.textContent=en()?visible+' projects':visible+' dự án';}
    }
    for(const opt of section.querySelectorAll('.planned-filter option[data-vi][data-en]')){
       const value=en()?opt.dataset.en:opt.dataset.vi;if(opt.textContent!==value)opt.textContent=value;
    }
 }
 let lastRoute='';
 function sync(){

    queued=false;
    const state=current(),el=document.body;
    if(state){if(el.dataset.plannedFacilityPage!==state)el.dataset.plannedFacilityPage=state}
    else if(el.hasAttribute('data-planned-facility-page'))el.removeAttribute('data-planned-facility-page');
    // Footer builders are legacy global writers: hide contact blocks on unverified routes,
    // retaining brand navigation and legal footer. Noninteractive status explains why.
    const footer=document.querySelector('footer');
    if(footer){
      let note=footer.querySelector('.planned-contact-notice');
      if(state){
        if(!note){note=document.createElement('p');note.className='planned-contact-notice';footer.append(note);}
        const message=en()?'Appointments are not accepted at this location.':'Cơ sở chưa tiếp nhận đặt khám.';
        if(note.textContent!==message)note.textContent=message;
      }else if(note)note.remove();
    }
    if(!reg()?.brands?.[brand()]){for(const rail of document.querySelectorAll('nav[data-planned-rail]')){rail.removeAttribute('data-planned-rail');rail.querySelector('.planned-rail-content')?.remove();}lastRoute=brand()+'/'+route();return;}
    const app=document.getElementById('app');if(!app)return;
    for(const section of app.querySelectorAll('.planned-network:has([data-project-filter])'))applyFilters(section);
    const signature=brand()+'/'+route();
    const detail=state&&app.querySelector('.planned-facility-detail');
    if(signature!==lastRoute){
       lastRoute=signature;
       if(detail&&/^project-facility-/.test(route()))window.scrollTo({top:0,left:0,behavior:'instant'});
    }
    for(const rail of document.querySelectorAll('nav[data-tth-rail-owned]')){
      let block=rail.querySelector(':scope > .planned-rail-content');
      if(!detail){if(block)block.remove();rail.removeAttribute('data-planned-rail');continue;}
      rail.dataset.plannedRail='1';
      const sig=signature+'/'+(en()?'en':'vi');
      if(block?.dataset.plannedRailSig===sig)continue;
      if(!block){block=document.createElement('div');block.className='planned-rail-content';rail.append(block);}
      block.dataset.plannedRailSig=sig;block.replaceChildren();
      const title=document.createElement('h3');title.textContent=en()?'Project scope':'Phạm vi dự án';block.append(title);
      const chips=detail.querySelector('.planned-scope .loc-chips');
      if(chips)block.append(chips.cloneNode(true));
      const back=document.createElement('a');back.href='#facilities';back.className='planned-rail-back';back.textContent=en()?'Back to locations':'Về hệ thống cơ sở';block.append(back);
    }
 }
 let queued=false;const later=()=>{if(!queued){queued=true;requestAnimationFrame(sync)}};
 document.addEventListener('change',e=>{
    const field=e.target.closest?.('[data-project-filter]');
    if(!field)return;const section=field.closest('.planned-network');if(section)applyFilters(section);
 },true);
 // Prevent contextually generated or stale links to booking/real contact on unverified profiles.
 document.addEventListener('click',e=>{
    if(!current())return;
    const a=e.target.closest?.('a,button');if(!a)return;
    const dest=[a.getAttribute('href'),a.getAttribute('data-nav-raw'),a.getAttribute('data-nav'),a.getAttribute('data-nav-url'),a.getAttribute('onclick')].filter(Boolean).join(' ');
    if(/med-book|medContact\(|register|tel:|mailto:|google\.[^/]+\/maps|maps\.google/i.test(dest)||a.matches('.tth-rail-action,.clinical-book')){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 document.addEventListener('submit',e=>{if(current()){e.preventDefault();e.stopImmediatePropagation();}},true);
 const start=()=>{new MutationObserver(later).observe(document.documentElement,{subtree:true,childList:true});addEventListener('hashchange',later);addEventListener('popstate',later);later()};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
