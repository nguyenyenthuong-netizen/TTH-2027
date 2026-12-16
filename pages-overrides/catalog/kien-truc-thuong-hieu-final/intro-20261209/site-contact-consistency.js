/* Only footer contact data. Do not infer a phone/email or use example addresses as directions. */
(()=>{
 'use strict';
 const demo=new Set(['tri','chau','thao','tam']);
 const verified={
  phuc:{digits:'0914755677',display:'0914 755 677'},
  tth:{digits:'0949967337',display:'094 996 7337'}
 };
 const brand=()=>typeof active==='string'?active:'';
 const en=()=>document.documentElement.lang==='en';
 function footerNotice(footer){
  // Retain the panel sentinel for the legacy observer, but remove its interactive example map.
  for(const panel of footer.querySelectorAll('.tth-location-panel')){
   if(!panel.hidden){panel.hidden=true;panel.style.setProperty('display','none','important')}
   for(const frame of panel.querySelectorAll('iframe'))frame.remove();
  }
  for(const a of footer.querySelectorAll('a[href^="mailto:" i],a[href*="google.com/maps" i],a[href*="maps.google." i]')){
   if(a.closest('.final-footer-contact')){const row=a.closest('.final-footer-contact > div');if(row){row.remove();continue}}
   a.remove();
  }
  const box=footer.querySelector('.final-footer-contact,.contact-compact');if(!box)return;
  for(const el of box.querySelectorAll('.footer-contact-link')){
   if(/\(mẫu\)|\(sample\)|1900\s*XXXX|Minh Họa/i.test(el.textContent)){
    const row=el.closest('.final-footer-contact > div');if(row)row.remove();else el.remove();
   }
  }
  const language=en()?'en':'vi';
  let item=box.querySelector('[data-contact-preview-note]');
  if(item?.dataset.contactPreviewNote===language)return;
  if(!item){item=document.createElement('div');box.append(item)}
  item.dataset.contactPreviewNote=language;
  const title=document.createElement('strong');title.textContent=en()?'Contact':'Liên hệ';
  const message=document.createElement('span');message.className='footer-contact-link';message.textContent=en()?'Contact details are not verified in this preview.':'Thông tin liên hệ chưa được xác nhận trong bản xem thử.';
  item.replaceChildren(title,message);
 }
 function phoneLink(footer,record){
  const box=footer.querySelector('.final-footer-contact,.contact-compact');if(!box)return;
  const normalize=s=>(s??'').replace(/\D/g,'');
  for(const row of box.querySelectorAll(':scope > div')){
   const item=[...row.querySelectorAll('.footer-contact-link,a[href^="tel:"]')].find(x=>normalize(x.getAttribute('href')||x.textContent)===record.digits);
   if(!item)continue;
   if(item.matches('a')&&item.getAttribute('href')==='tel:'+record.digits&&item.textContent.trim()===record.display)return;
   const link=document.createElement('a');link.className=item.className||'footer-contact-link';
   link.setAttribute('href','tel:'+record.digits);link.textContent=record.display;
   item.replaceWith(link);return;
  }
 }
 let pending=false;
 function sync(){pending=false;const id=brand();if(!demo.has(id)&&!verified[id])return;
  for(const footer of document.querySelectorAll('footer.medical-footer')){
   if(demo.has(id))footerNotice(footer);else phoneLink(footer,verified[id]);
  }
 }
 function later(){if(!pending){pending=true;requestAnimationFrame(sync)}}
 function start(){new MutationObserver(later).observe(document.documentElement,{subtree:true,childList:true});addEventListener('hashchange',later);addEventListener('popstate',later);later()}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
