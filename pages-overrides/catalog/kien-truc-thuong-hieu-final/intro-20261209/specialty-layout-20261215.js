/* Applies the approved TTTH page hierarchy to the other specialist brands without reusing its data. */
(()=>{
 'use strict';
 const allowed=new Set(['tri','chau','thao','phuc','tam']);
 const feature={
   services:'directory',treatment:'directory',doctors:'directory',facilities:'directory','med-packages':'directory','med-equipment':'directory',
   news:'editorial',community:'editorial',gallery:'editorial',programs:'editorial','med-reviews':'editorial',
   guide:'visit',care:'visit','med-book':'visit','med-insurance':'visit','med-rights':'visit','med-prices':'visit','med-case':'visit','med-followup':'visit','med-program-register':'visit',
   safety:'institution',about:'institution','med-quality':'institution','med-proof':'institution','med-research':'institution','med-cooperation':'institution',
 };
 const family=k=>feature[k]||(/^article-|^news-|^wellness-|^np-read-/.test(k)?'article':/^med-doctor-/.test(k)?'profile':/^med-(service|package|program|facility)-|^care-/.test(k)?'detail':'institution');
 const gridSelectors=[
   '.pkg-final-grid','.hc-program-grid','.hn-grid','.doctor-profile-grid','.np-roster-grid','.loc-grid','.un-topics','.unified-clinical-grid','.med-grid',
   '.tax-directory-grid','.accepted-grid','.qc111-detail-grid','.qc121-rich-grid','.qc124p-grid','.tth-med-list'
 ].join(',');
 let pending=false;
 const mark=(scope,s,c)=>scope.querySelectorAll(s).forEach(e=>e.classList.add(c));
 function mount(){
   pending=false;
   const root=document.querySelector('#app');
   if(!root||typeof active==='undefined'||!allowed.has(active)){
     document.body?.removeAttribute('data-specialty-layout');return;
   }
   if(document.body.dataset.specialtyLayout!==active)document.body.dataset.specialtyLayout=active;
   const page=(typeof currentHash==='string'?currentHash:location.hash).replace(/^#/,'');
   const body=root.querySelector('.pagebody');
   if(!body||!page||page==='home')return;
   body.classList.add('sp-inner');
   const type=family(page);
   if(body.dataset.spFamily!==type)body.dataset.spFamily=type;
   const main=body.querySelector(':scope > main');
   const rail=[...body.children].find(e=>e!==main&&e.querySelector('.tth-rail-content'));
   if(main)main.classList.add('sp-copy');
   if(rail)rail.classList.add('sp-rail');
   body.classList.toggle('sp-editorial',!!rail);
   // Route title stays the original H1. Style, rather than duplicate or move, its route banner.
   const title=root.querySelector('h1');
   const initialSubtitle=main?.querySelector(':scope > h2,:scope > .med-wrap > h2:first-child');
   const norm=s=>s?.replace(/\s+/g,' ').trim().toLocaleLowerCase();
   if(title&&initialSubtitle&&norm(initialSubtitle.innerText)===norm(title.innerText))initialSubtitle.classList.add('sp-duplicate-title');
   if(title&&title.closest('.page-hero,.pagehead,.breadcrumb,.crumb,.subhead,.banner')) title.closest('.page-hero,.pagehead,.breadcrumb,.crumb,.subhead,.banner').classList.add('sp-route-title');
   for(const grid of body.querySelectorAll(gridSelectors)){
      if(grid.closest('form'))continue;
      const cards=[...grid.children].filter(n=>n.matches('a,article,.doctor-profile-card,.med-card,.tile,.un-topic,section'));
      if(!cards.length)continue;
      grid.classList.add('sp-grid');
      for(const card of cards){card.classList.add('sp-inner-card');}
   }
   mark(body,'.med-lead,.hn-intro,.doctor-profile-lead,.np-profile-lead','sp-lead');
   mark(body,'.qc111-detail,.qc116-depth,.qc121-related-section,.qc124p-block,.qc145-contact,.tax-directory-group,.qc-page-reading,.sp26-related','sp-panel');
   mark(body,'.med-actions,.pkg-actions,.hc-program-actions,.tax-actions,.qc121-actions','sp-actions');
   mark(body,'.page-visual,.tth-page-media,.tth-local-figure','sp-figure');
 }
 const queue=()=>{if(!pending){pending=true;requestAnimationFrame(mount)}};
 const boot=()=>{new MutationObserver(queue).observe(document.documentElement,{childList:true,subtree:true});addEventListener('hashchange',queue);addEventListener('popstate',queue);queue()};
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();

/* Keep photo frames, card frames and actions aligned by content type. Not used outside specialty sites. */
(()=>{
 'use strict';
 const brands=new Set(['tri','chau','thao','phuc','tam','tth']);
 const kinds=[
  ['doctor','.doctor-profile-grid,.np-roster-grid,.un-topics:has(> .tth-doctor-with-photo)'],
  ['package','.pkg-final-grid'],
  ['story','.hn-grid,.ttjournal-grid,.tth-read-grid'],
  ['program','.hc-program-grid'],
  ['service','.unified-clinical-grid,.un-topics:not(:has(> .tth-doctor-with-photo)),.ttas-grid,.tax-directory-grid'],
  ['facility','.loc-grid'],
  ['gallery','.media-gallery,.el-gallery-grid']
 ];
 let pending=false;
 const cardSelector='article,a,.el-card,.hc-program-card,.loc-card,.doctor-profile-card';
 function mark(){
   pending=false;
   const b=document.body,root=document.querySelector('#app');
   if(!b||!root)return;
   if(typeof active==='undefined'||!brands.has(active)){delete b.dataset.specialtyThumbs;delete b.dataset.specialtyThumbRoute;return;}
   b.dataset.specialtyThumbs=active;
   b.dataset.specialtyThumbRoute=(typeof currentHash==='string'?currentHash:location.hash).replace(/^#/,'');
   for(const [kind,sel] of kinds)for(const g of root.querySelectorAll(sel)){
     const all=[...g.children].filter(c=>c.matches(cardSelector));if(!all.length)continue;
     const cards=all.map(c=>{
       const f=c.querySelector(':scope > .tth-doctor-portrait-slot,:scope > .np-roster-photo,:scope > .hc-program-media,:scope > figure,:scope > picture,:scope > .loc-photo,:scope > .ttas-photo,:scope > img');
       const im=f&&(f.matches('img')?f:f.querySelector('img'));
       return [c,f,im];
     });
     if(!cards.every(x=>x[2]))continue; // Mixed icon/photo grids preserve their own independent templates.
     g.dataset.siteThumbGroup=kind;
     if(g.style.getPropertyValue('grid-template-rows')!=='none')g.style.setProperty('grid-template-rows','none','important');
     if(g.style.getPropertyValue('grid-auto-rows')!=='1fr')g.style.setProperty('grid-auto-rows','1fr','important');
     for(const [c,f,im] of cards){
       if(kind==='doctor'&&g.classList.contains('qc-card-balanced')&&c.style.getPropertyValue('grid-column')!=='auto')c.style.setProperty('grid-column','auto','important');
       c.classList.add('site-thumb-card');f.classList.add('site-thumb-frame');im.classList.add('site-thumb-img');
       const ratio=kind==='doctor'?'4 / 3':'16 / 9';
       if(im.style.getPropertyValue('aspect-ratio')!==ratio)im.style.setProperty('aspect-ratio',ratio,'important');
       if(im.style.getPropertyValue('height')!=='auto')im.style.setProperty('height','auto','important');
     }
   }
   const r=typeof currentHash==='string'?currentHash:location.hash;
   if(/^#med-doctor-\d+$/.test(r))for(const p of root.querySelectorAll('.doctor-profile-lead,.np-profile-lead,.ttinside-profile-top')){
      const i=p.querySelector('figure img,.np-roster-photo img');if(!i)continue;
      p.classList.add('site-profile-lead');
      i.classList.add('site-profile-img');
      i.parentElement.classList.add('site-profile-frame');
   }
 }
 const q=()=>{if(!pending){pending=true;requestAnimationFrame(mark)}};
 const boot=()=>{new MutationObserver(q).observe(document.documentElement,{childList:true,subtree:true});addEventListener('hashchange',q);addEventListener('popstate',q);q()};
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
