document.addEventListener('click',event=>{
 const button=event.target.closest?.('[data-svc-filter]');if(!button)return;
 const root=button.closest('[data-service-catalogue]');if(!root)return;
 const key=button.dataset.svcFilter;
 if(!['medical','packages','therapy'].includes(key))return;
 for(const b of root.querySelectorAll('[data-svc-filter]'))b.setAttribute('aria-pressed',String(b.dataset.svcFilter===key));
 for(const p of root.querySelectorAll('[data-svc-panel]'))p.hidden=p.dataset.svcPanel!==key;
 root.dataset.activeFilter=key;
});
/* The original route-view layer recreates its right rail after navigation. Normalize only
   this category, without affecting clinical, physician, community, other sites or home. */
(()=>{
 const ids=new Set(['bach','tri','chau','thao','phuc','tam','tth']);
 const title=(en)=>en?'Services & health packages':'Dịch vụ & Gói khám';
 const key='service-catalogue';
 const route=(a)=>{const h=a.getAttribute('href')||'';if(h[0]==='#')return h.slice(1);try{return new URL(h,location.href).searchParams.get('page')||''}catch{return ''}};
 const normalize=()=>{
  const q=new URLSearchParams(location.search),site=q.get('site'),page=q.get('page')||'home',en=q.get('lang')==='en';if(!ids.has(site))return;
  // The late taxonomy render sometimes reinserts an old submenu item.
  for(const details of document.querySelectorAll('header details')){
   const a=details.querySelector('summary a');if(!a)continue;
   const guideLabel=/^(Hướng dẫn|Patient guide|Patient guidance|Guide)$/i.test(a.textContent.trim());
   if(route(a)==='guide'||guideLabel)continue;
   const oldLabel=/^(Khám\s*(?:&|và)\s*điều trị|Examination\s*(?:&|and)\s*treatment|Care\s*(?:&|and)\s*treatment|Consultation\s*(?:&|and)\s*treatment)$/i.test(a.textContent.trim());
   const categoryRoute=['treatment','med-packages','care-treatment-list',key].includes(route(a));const destinations=[...details.querySelectorAll('div a')].map(route);
   if(!categoryRoute&&!oldLabel&&!(destinations.includes('med-prices')&&(destinations.includes('offer-programs')||destinations.includes(key))))continue;
   if(route(a)!==key){a.href='#'+key;a.dataset.navRaw='#'+key;a.dataset.nav=key;const u=new URL(location.href);u.searchParams.set('page',key);u.hash='';a.dataset.navUrl=u.href;}
   if(a.textContent.trim()!==title(en))a.textContent=title(en);
   for(const child of details.querySelectorAll('div a'))if(['treatment','med-packages','care-treatment-list','programs'].includes(route(child)))child.remove();
   const drop=details.querySelector('.ck-drop,.g-drop,.ttas-drop,.tt-nav-drop')||details.querySelector('div');
   if(drop&&document.getElementById('tpl-offer-programs')&&![...drop.querySelectorAll('a')].some(x=>route(x)==='offer-programs')){const offer=document.createElement('a');offer.href='#offer-programs';offer.dataset.nav='offer-programs';offer.textContent=en?'Special offers':'Chương trình ưu đãi';drop.append(offer)}
  }
  const rail=document.querySelector('nav[data-tth-rail-owned="1"]');if(!rail)return;
  const heading=rail.querySelector('#tth-rail-title');
  if(!heading||!/^(Khám\s*(?:&|và)\s*điều trị|Examination\s*(?:&|and)\s*treatment|Consultation\s*(?:&|and)\s*treatment)$/i.test(heading.textContent.trim()))return;
  if(heading.textContent!==title(en))heading.textContent=title(en);
  const toggle=rail.querySelector('.tth-rail-toggle span:first-child');if(toggle)toggle.textContent=title(en);
  const links=[...rail.querySelectorAll('.tth-rail-links a')], list=links.filter(a=>['treatment','med-packages','care-treatment-list',key].includes(route(a)));
  if(!list.length)return;
  const main=list.shift();const u=new URL(location.href);u.searchParams.set('page',key);for(const k of [...u.searchParams.keys()])if(k.startsWith('nav_'))u.searchParams.delete(k);u.hash='';
  main.href=u.href;main.dataset.nav=key;main.dataset.navRaw='#'+key;main.dataset.navUrl=u.href;main.dataset.navAction='page';main.dataset.navStatus='configured';main.textContent=title(en);
  main.removeAttribute('data-tax-therapy');
  if([key,'med-packages','care-treatment-list'].includes(page)||(page==='treatment'&&!['tth','phuc'].includes(site)))main.setAttribute('aria-current','page');else main.removeAttribute('aria-current');
  for(const a of list)a.remove();
 };
 document.addEventListener('DOMContentLoaded',normalize,{once:true});
 window.addEventListener('popstate',normalize);
 let scheduled=false;const later=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;normalize()})}};
 const observer=new MutationObserver(later);
 observer.observe(document.body||document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['href']});
 normalize();
})();
