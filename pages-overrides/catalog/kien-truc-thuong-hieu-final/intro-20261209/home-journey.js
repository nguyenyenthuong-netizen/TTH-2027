/* A single specialty journey on the specialist homepage. Preserve detail routes and imagery. */
(()=>{
 'use strict';
 const brands=new Set(['tri','chau','thao','phuc','tam','tth']);
 const content=(vi,en)=>{const f=document.createDocumentFragment();for(const [lang,txt] of [['vi',vi],['en',en]]){const s=document.createElement('span');s.className='tth-official-bi';s.lang=lang;s.textContent=txt;f.append(s)}return f};
 const replace=(el,vi,en)=>{if(el)el.replaceChildren(content(vi,en))};
 const page=()=>typeof currentHash==='string'?currentHash.replace(/^#/,''):'';
 const brand=()=>typeof active==='string'?active:'';
 const makeButton=(to,vi,en)=>{
  const b=document.createElement('button');b.className='journey-inpage';b.type='button';
  b.dataset.homeJump=to;b.setAttribute('aria-controls',to);b.append(content(vi,en));
  const icon=document.createElement('span');icon.setAttribute('aria-hidden','true');icon.textContent='↓';b.append(icon);return b;
 };
 function mount(){
  if(page()!=='home'||!brands.has(brand()))return;
  const root=document.querySelector('#app');if(!root)return;
  const home=root.querySelector('.ck-home,.un-home,.ttas-home');if(!home||home.dataset.homeJourney==='1')return;
  const lead=home.querySelector('.sp26-featured-entry'), panel=lead?.querySelector('.sp26-feature-panel');
  const grid=home.querySelector('.un-topics:has(> a.un-topic[href*="clinical-"])');
  const directory=grid?.closest('section');
  const wrapper=lead?.querySelector('.sp26-entry-wrap');
  if(panel&&directory&&wrapper&&!directory.contains(lead)&&!lead.contains(directory)){
   const header=directory.querySelector('.un-head');
   const title=header?.querySelector('h2');
   if(header&&title){
    const titleId='home-specialty-title', gridId='home-specialty-groups';
    title.id=titleId;replace(title,'Chuyên môn','Specialty care');
    replace(header.querySelector('p'),'Chọn nhóm chuyên môn theo nhu cầu hoặc đi thẳng đến dịch vụ bạn đang tìm.','Choose a specialty topic or go straight to the service you need.');
    replace(header.querySelector('.un-more'),'Xem danh mục dịch vụ ›','Browse all services ›');
    lead.classList.add('home-journey-specialty');
    lead.setAttribute('aria-labelledby',titleId);
    header.classList.add('home-journey-heading');wrapper.insertBefore(header,panel);
    const panelTitle=panel.querySelector('.sp26-feature-copy h2');
    if(panelTitle){const h=document.createElement('h3');h.className='journey-feature-title';h.append(...panelTitle.childNodes);panelTitle.replaceWith(h)}
    replace(panel.querySelector('.sp26-feature-kicker'),'Dịch vụ thường tìm','Frequently viewed services');
    const photoLink=panel.querySelector('.sp26-feature-photo > a');
    if(photoLink)photoLink.replaceWith(...photoLink.childNodes);
    const all=panel.querySelector('.sp26-service-links a[href*="services"]');
    const jump=makeButton(gridId,'Xem các nhóm chuyên môn','Explore specialty topics');
    if(all)all.replaceWith(jump);else panel.querySelector('.sp26-feature-copy')?.append(jump);
    const box=document.createElement('div');box.id=gridId;box.className='home-journey-groups';box.tabIndex=-1;
    const sub=document.createElement('h3');sub.append(content('Nhóm chuyên môn','Specialty topics'));
    box.append(sub,grid);wrapper.append(box);
    if(!directory.querySelector('a,button,img,video,p,ul,h2,h3,.un-topics'))directory.remove();
    const capacity=home.querySelector('.rt-cap,.un-section:has(.unified-clinical-grid a[href*="med-equipment"])');
    if(capacity)lead.querySelector('.sp26-caplinks')?.remove();
    home.dataset.homeJourney='1';
   }
  }
  const consult=home.querySelector('.rt-checkups:not([data-home-clear])');
  if(consult){
   const cards=[...consult.querySelectorAll('.rt-package')];
   if(cards.length&&cards.every(card=>card.querySelector('details a[href*="med-service"],details a[href*="treatment"],details a[href*="care-"]'))){
    replace(consult.querySelector('.rt-head h2'),'Tư vấn gói khám và sàng lọc','Check-up and screening enquiries');
    replace(consult.querySelector('.rt-head a'),'Xem các lựa chọn tư vấn ›','See consultation options ›');
    consult.dataset.homeClear='1';
   }
  }
 }
 let queued=false;
 const later=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;mount()})}};
 const start=()=>{new MutationObserver(later).observe(document.documentElement,{subtree:true,childList:true});window.addEventListener('hashchange',later);window.addEventListener('popstate',later);later()};
 document.addEventListener('click',e=>{
  const button=e.target.closest?.('#app button[data-home-jump]');if(!button||page()!=='home'||!brands.has(brand()))return;
  const target=document.getElementById(button.dataset.homeJump);if(!target)return;
  e.preventDefault();
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 },true);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
