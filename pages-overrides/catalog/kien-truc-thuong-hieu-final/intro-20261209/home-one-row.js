/* Specialty homepage: one horizontal row, no duplicate programme CTA or address. */
(()=>{
 'use strict';
 let app=document.getElementById('app');
 const lang=()=>document.documentElement.lang==='en';
 const bi=(v,e)=>'<span class="tth-official-bi" lang="vi">'+v+'</span><span class="tth-official-bi" lang="en">'+e+'</span>';
 const nameFor=(label)=>lang()?label[1]:label[0];
 const controls={prev:['Slide trước','Previous slide'],next:['Slide sau','Next slide'],pause:['Tạm dừng','Pause'],play:['Phát slide','Play']};
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const initialized=new WeakSet();
 function carousel(track,kind){
  if(initialized.has(track))return;
  initialized.add(track);
  const shell=document.createElement('div');
  shell.className='tth-one-row tth-one-'+kind;
  track.before(shell);shell.append(track);track.classList.add('tth-one-track');
  for(const [key,value] of [['overflow-x','auto'],['overflow-y','hidden'],['position','relative'],['scroll-snap-type','x mandatory']])track.style.setProperty(key,value,'important');
  if(kind==='doctors'){track.style.setProperty('display','flex','important');track.style.setProperty('align-items','stretch','important');for(const card of track.children){card.style.setProperty('height','auto','important');card.style.setProperty('align-self','stretch','important')}}
  const nav=document.createElement('div');nav.className='tth-one-actions';shell.append(nav);
  const index=document.createElement('span');index.className='tth-one-count';
  const button=(key,icon)=>{
   const b=document.createElement('button');b.type='button';b.dataset.action=key;b.textContent=icon;
   b.setAttribute('aria-label',nameFor(controls[key]));nav.append(b);return b;
  };
  const previous=button('prev','‹'),play=button('pause','Ⅱ'),next=button('next','›');
  nav.append(index);
  let paused=motion.matches,hover=false,focused=false,shown=false,timer=0;
  const cards=()=>Array.from(track.children).filter(n=>!n.hidden&&getComputedStyle(n).display!=='none');
  function positions(){
   const max=Math.max(0,track.scrollWidth-track.clientWidth);
   const points=[];for(const n of cards()){const p=Math.round(Math.min(max,Math.max(0,n.offsetLeft)));if(!points.length||p-points.at(-1)>3)points.push(p)}return points
  }
  function move(dir){
   const pts=positions();if(pts.length<2)return;
   const x=track.scrollLeft,match=dir>0?pts.find(p=>p>x+2):pts.slice().reverse().find(p=>p<x-2);
   track.scrollTo({left:match??(dir>0?0:pts.at(-1)),behavior:motion.matches||match===undefined?'instant':'smooth'});
  }
  const clock=()=>{const run=!paused&&!hover&&!focused&&shown&&positions().length>1&&!document.hidden;if(run&&!timer)timer=setInterval(()=>move(1),4900);if(!run&&timer){clearInterval(timer);timer=0}shell.dataset.autoplay=run?'active':'paused'};
  const refresh=()=>{
   if(!shell.isConnected){close();return}
   const pts=positions(),x=track.scrollLeft;
   const current=pts.reduce((best,p,i)=>Math.abs(p-x)<Math.abs((pts[best]??0)-x)?i:best,0);
   for(const node of [previous,next,play])node.hidden=pts.length<2;
   index.textContent=pts.length<2?'':String(current+1).padStart(2,'0')+' / '+String(pts.length).padStart(2,'0');
   play.textContent=paused?'▶':'Ⅱ';play.setAttribute('aria-label',nameFor(controls[paused?'play':'pause']));
   previous.setAttribute('aria-label',nameFor(controls.prev));next.setAttribute('aria-label',nameFor(controls.next));
  };
  const resize=new ResizeObserver(()=>{refresh();clock()});
  const visible=new IntersectionObserver(([e])=>{shown=e.isIntersecting;clock()},{threshold:.25});
  const langWatch=new MutationObserver(refresh);
  const focus=()=>{focused=shell.contains(document.activeElement);clock()};
  const reduced=()=>{if(motion.matches)paused=true;refresh();clock()};
  const removal=new MutationObserver(()=>{if(!shell.isConnected)close()});
  function close(){clearInterval(timer);resize.disconnect();visible.disconnect();langWatch.disconnect();removal.disconnect();document.removeEventListener('visibilitychange',clock);motion.removeEventListener('change',reduced)}
  resize.observe(track);visible.observe(track);langWatch.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  removal.observe(document.body,{childList:true,subtree:true});
  track.setAttribute('tabindex','0');track.setAttribute('aria-label',nameFor(kind==='doctors'?['Danh sách bác sĩ','Clinicians']:['Ưu đãi','Offers']));
  track.addEventListener('keydown',e=>{if(e.target!==track||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();move(e.key==='ArrowRight'?1:-1)});
  track.addEventListener('scroll',refresh,{passive:true});
  shell.addEventListener('mouseenter',()=>{hover=true;clock()});shell.addEventListener('mouseleave',()=>{hover=false;clock()});
  shell.addEventListener('focusin',focus);shell.addEventListener('focusout',()=>queueMicrotask(focus));
  previous.onclick=()=>{move(-1);clock()};next.onclick=()=>{move(1);clock()};play.onclick=()=>{paused=!paused;refresh();clock()};
  motion.addEventListener('change',reduced);document.addEventListener('visibilitychange',clock);
  refresh();
 }
 function fixFooter(){
  for(const footer of document.querySelectorAll('footer.medical-footer')){
   for(const panel of footer.querySelectorAll('.tth-location-panel')){
    const src=footer.querySelector('.final-footer-contact,.contact-compact');
    if(!src||!/28\s+Nguyen\s+Sy\s+Sach/i.test(src.textContent.normalize('NFD').replace(/\p{Diacritic}/gu,'')))continue;
    for(const p of panel.querySelectorAll('p,.tth-location-address,.tth-location-copy')){
     if(!p.querySelector('iframe,a,button')&&/28\s+Nguyen\s+Sy\s+Sach/i.test(p.textContent.normalize('NFD').replace(/\p{Diacritic}/gu,''))){p.hidden=true;p.style.setProperty('display','none','important');}
    }
   }
  }
 }
 let pending=false;
 function syncHealthMenu(){
  if(typeof active==='undefined'||!['bach','tri','chau','thao','phuc','tam','tth'].includes(active)||!document.getElementById('tpl-health-programs'))return;
  const linkToEvents=a=>{const h=a.getAttribute('href')||'';return h==='#health-programs'||/([?&])page=health-programs(?:&|$)/.test(h)};
  for(const details of document.querySelectorAll('header details')){
   if(!/sống khỏe|kiến thức sức khỏe|health\s*(and|&|news|knowledge)|tin tức/i.test(details.querySelector('summary')?.textContent||''))continue;
   if([...details.querySelectorAll('a')].some(linkToEvents))continue;
   const drop=details.querySelector('.ck-drop,.g-drop,.ttas-drop,.tt-nav-drop');if(!drop)continue;
   const a=document.createElement('a');a.href='#health-programs';a.dataset.nav='health-programs';
   a.innerHTML=bi('Chương trình sức khỏe','Health programmes')+'<span aria-hidden="true">›</span>';drop.append(a);
  }
  for(const a of document.querySelectorAll('footer a[href]')){
   if(linkToEvents(a))continue;
   if(/^(Chương trình sức khỏe|Chương trình cộng đồng|Health programmes|Community programmes)$/i.test(a.textContent.trim())){
    a.href='#health-programs';if(a.hasAttribute('data-nav'))a.dataset.nav='health-programs';
   }
  }
 }
 function update(){
  pending=false;
  app=document.getElementById('app');if(!app)return;
  syncHealthMenu();
  if(typeof active!=='undefined'&&document.getElementById('tpl-offer-programs')){
   for(const details of document.querySelectorAll('header details')){
    if(!/khám\s*&\s*điều trị|khám và điều trị|examination.*treatment|care.*treatment/i.test(details.querySelector('summary')?.textContent||''))continue;
    const drop=details.querySelector('.ck-drop,.g-drop,.ttas-drop,.tt-nav-drop');if(!drop||drop.querySelector('a[href="#offer-programs"],a[href*="page=offer-programs"]'))continue;
    const a=document.createElement('a');a.href='#offer-programs';a.innerHTML=bi('Chương trình ưu đãi','Special offers')+'<span aria-hidden="true">›</span>';drop.prepend(a);
   }
   for(const track of app.querySelectorAll('.sp-offers-home .sp-offer-grid'))carousel(track,'offers');
  }
  if(typeof active==='undefined'||active!=='tth')return;
  fixFooter();
  const home=app.querySelector('.ck-home,.un-home');
  if(!home)return;
  for(const track of home.querySelectorAll('.un-topics:has(>.tth-doctor-with-photo),.doctor-profile-grid')){
   if(track.children.length<2)continue;
   const frame=track.closest('.wrap,.rt-wrap');
   if(frame){frame.classList.add('tth-aligned-frame');frame.style.setProperty('width','var(--tt-visible-frame)','important');frame.style.setProperty('max-width','none','important')}
   for(const card of track.children){
    if(card.dataset.tthCopyClean)continue;card.dataset.tthCopyClean='1';
    if(card.querySelector('img'))for(const child of card.children){if(/^\d{2}$/.test(child.textContent.trim())&&!child.querySelector('img')){child.hidden=true;child.style.setProperty('display','none','important')}}
    if(card.matches('.tth-doctor-with-photo')){
     const portrait=card.querySelector(':scope > .tth-doctor-portrait-slot');
     const parts=[...card.children];
     const copy=parts.find(n=>n!==portrait&&n.querySelector('strong,h3,h4'))||parts.find(n=>n!==portrait&&n.querySelector('small,p'));
     if(portrait&&copy){
      copy.dataset.ttDoctorCopy='1';
      for(const child of parts)if(child!==portrait&&child!==copy)child.remove();
     }
    }
    const portrait=card.querySelector('.tth-doctor-portrait-slot');if(portrait){for(const node of portrait.childNodes)if(node.nodeType===Node.TEXT_NODE&&/^\s*\d{2}\s*$/.test(node.textContent))node.remove()}
    for(const elem of card.querySelectorAll('p,small,.un-topic-copy,.tth-doctor-desc')){
     for(const n of [elem,...elem.querySelectorAll('span,small,p')])for(const t of n.childNodes){
      if(t.nodeType===Node.TEXT_NODE){const value=t.data.replace(/(?:,?\s+theo (?:giới thiệu trên website bệnh viện|hồ sơ bệnh viện|danh sách đội ngũ trên trang chủ)|,?\s+as (?:listed on the hospital homepage|published by the hospital))/giu,'');if(t.data!==value)t.data=value}
     }
    }
   }
   carousel(track,'doctors');
  }
  const offer=home.querySelector('#tt-offer-view');
  if(!offer)return;
  const track=offer.querySelector('.rt-package-grid');
  if(track){
   offer.classList.add('tth-one-offer-section');
   const card=track.querySelector('.rt-package');
   if(card&&!card.dataset.tthCopyClean){
    card.dataset.tthCopyClean='1';
    const statuses=card.querySelectorAll('.ttprogram-status > span');
    if(statuses[0])statuses[0].textContent=statuses[0].textContent.replace(/^Theo công bố · /,'');
    if(statuses[1])statuses[1].textContent=statuses[1].textContent.replace(/^As announced · /,'');
    const body=card.querySelector('.rt-package-body > p:not(.ttprogram-status):not(.ttas-kicker)');
    const title=card.querySelector('h3');
    if(title)title.innerHTML=bi('Miễn 100% phí công nghệ Dimo khi trồng Implant','100% off the Dimo technology fee for implants');
    if(body){
     const list=document.createElement('ul');list.className='ttdimo-home-notes';
     list.innerHTML='<li>'+bi('Miễn phí sử dụng hệ thống dẫn đường Dimo khi cấy ghép Implant.','The Dimo guidance system fee is waived during implant placement.')+'</li>'+
       '<li>'+bi('Không bao gồm các chi phí Implant khác.','Other implant treatment costs are not covered.')+'</li>'+
       '<li>'+bi('Liên hệ bệnh viện để xác nhận áp dụng.','Contact the hospital to confirm eligibility.')+'</li>';
     body.replaceWith(list);
    }
    const action=card.querySelector('.ttprogram-link');
    if(action)action.innerHTML=bi('Xem chi tiết ưu đãi','View offer details');
   }
   carousel(track,'offers');
  }
  for(const section of home.querySelectorAll('section')){
   if(section===offer||section.contains(offer))continue;
   if(section.querySelector('.un-head a[href="#programs"]')&&!section.querySelector('.hc-program-card,.ttprogram-offer,.rt-package'))section.remove();
  }
 }
 function align(){
  if(!app)return;
  const viewport=document.documentElement.clientWidth;
  for(const frame of app.querySelectorAll('.tth-aligned-frame,#tt-offer-view.tth-one-offer-section>.rt-wrap')){
   const rect=frame.getBoundingClientRect(),prior=Number(frame.dataset.tthShift)||0;
   const shift=Math.round((viewport-rect.width)/2-rect.left+prior);
   if(shift===prior)continue;frame.dataset.tthShift=shift;frame.style.translate=shift+'px 0';
  }
 }
 const later=()=>{if(!pending){pending=true;requestAnimationFrame(()=>{update();align()})}};
 new MutationObserver(later).observe(document.body,{childList:true,subtree:true});
 addEventListener('hashchange',later);addEventListener('resize',later,{passive:true});later();
})();
