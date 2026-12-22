/* One calendar icon per booking action; not applied outside specialist brands. */
(()=>{
 const siteIds=new Set(['bach','tri','chau','thao','phuc','tam','tth']);
 const current=()=>typeof active==='string'?active:new URL(location.href).searchParams.get('site');
 const route=(el)=>[el.getAttribute('href'),el.dataset.nav,el.dataset.navRaw,el.dataset.navUrl,el.dataset.drBook,el.getAttribute('onclick')].filter(Boolean).join(' ');
 const label=(el)=>((el.innerText||el.textContent||'')+' '+(el.getAttribute('aria-label')||'')).trim();
 const isBooking=(el)=>el.matches('.final-book,.clinical-book,[data-dr-book],[data-dr-focus],[data-dr-local-book]')||/med-book|doctor-demo-schedule/.test(route(el))||(/đặt lịch|chọn lịch khám|chọn giờ khám|book appointment|try appointment|choose sample appointment time/i.test(label(el))&&!el.matches('[data-dr-day],[data-dr-time]'));
 function apply(){
  const on=siteIds.has(current());
  for(const el of document.querySelectorAll('a,button')){
   const yes=on&&isBooking(el);
   if(!yes){if(el.hasAttribute('data-specialty-book-icon'))el.removeAttribute('data-specialty-book-icon');continue;}
   const icons=[...el.querySelectorAll('svg,img,.icon-calendar,.calendar-icon,[data-lucide="calendar"]')].filter(e=>!e.parentElement?.closest('svg,img,.icon-calendar,.calendar-icon,[data-lucide="calendar"]'));
   const kind=(icons.length||/[📅📆🗓]/u.test(label(el)))?'explicit':'calendar';
   if(el.dataset.specialtyBookIcon!==kind)el.dataset.specialtyBookIcon=kind;
   for(let i=0;i<icons.length;i++){if(i>0)icons[i].setAttribute('data-specialty-book-extra','');else icons[i].removeAttribute('data-specialty-book-extra')}
  }
 }
 let queued=false;const later=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;apply()})}};
 function start(){if(!document.body)return;new MutationObserver(later).observe(document.body,{childList:true,subtree:true});addEventListener('hashchange',later);addEventListener('popstate',later);later()}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();