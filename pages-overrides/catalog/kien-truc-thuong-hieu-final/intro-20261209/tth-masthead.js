(() => {
'use strict';
const u=new URLSearchParams(location.search);
if(u.get('site')!=='tth')return;
const t=(v,e)=>document.documentElement.lang==='en'?e:v;
const app=document.getElementById('app');if(!app)return;
let mounted=null;
const slideData=[
 ['tt-hospital-team-archive.webp','Ảnh tư liệu đội ngũ Bệnh viện Thái Thượng Hoàng','Archive photograph of Thai Thuong Hoang Hospital staff','50% 62%'],
 ['tt-dental-consult.webp','Ảnh minh họa · Răng Hàm Mặt','Illustration · Dentistry and Maxillofacial Care','50% 48%'],
 ['tt-consult.webp','Ảnh minh họa · Phẫu thuật tạo hình thẩm mỹ','Illustration · Aesthetic Plastic Surgery','50% 46%']
];
const media=matchMedia('(prefers-reduced-motion: reduce)');
function boot(){
 // The home section can be rendered in-place by the logo, breadcrumb or browser Back
 // even when this document initially loaded a subpage. Mount from the displayed view.
 if(typeof active!=='undefined'&&active!=='tth')return;
 const specialization=app.querySelector('.ck-home.un-home > .hero.ttclarity-home');
 if(!specialization)return;
 const previous=specialization.previousElementSibling;
 if(previous?.classList.contains('tth-mast-v3')){mounted=previous;return;}
 if(mounted?.isConnected&&mounted.parentElement===specialization.parentElement){
   specialization.before(mounted);
   return;
 }
 const h=document.createElement('section');h.className='tth-mast-v3';h.setAttribute('aria-labelledby','tth-mast-v3-title');
 h.innerHTML='<div class="tth-mast-v3-wrap"><div class="tth-mast-v3-copy">'+
 '<p class="tth-mast-v3-brand">'+t('BỆNH VIỆN THÁI THƯỢNG HOÀNG','THAI THUONG HOANG HOSPITAL')+'</p>'+
 '<h2 id="tth-mast-v3-title">'+t('Vì sức khỏe và nụ cười của bạn','For your health and your smile')+'</h2>'+
 '<p class="tth-mast-v3-desc">'+t('Bệnh viện chuyên khoa tại Nghệ An, tập trung vào Răng Hàm Mặt và Phẫu thuật tạo hình thẩm mỹ.','A specialist hospital in Nghe An focused on Dentistry and Maxillofacial Care and Aesthetic Plastic Surgery.')+'</p>'+
 '<button class="tth-mast-v3-search" type="button"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.7" cy="10.7" r="6.2"></circle><path d="m15.2 15.2 4.4 4.4"></path></svg><span>'+t('Tìm chuyên khoa, bác sĩ, gói khám…','Find specialties, clinicians, health packages…')+'</span><strong>'+t('Tìm kiếm ›','Search ›')+'</strong></button>'+
 '<a class="tth-mast-v3-book" href="#med-book">'+t('Đặt lịch khám','Book a visit')+' <span aria-hidden="true">›</span></a></div>'+
 '<figure class="tth-mast-v3-figure"><div class="tth-mast-v3-frame"></div><figcaption></figcaption></figure></div>';
 const frame=h.querySelector('.tth-mast-v3-frame'), fig=h.querySelector('figure'),cap=h.querySelector('figcaption'), book=h.querySelector('.tth-mast-v3-book');
 const origin=specialization.querySelector('.ttclarity-book');
 if(origin)book.href=origin.getAttribute('href');
 h.querySelector('.tth-mast-v3-search').addEventListener('click',()=>{
   const b=app.querySelector('header .ck-header-search:not(.tth-mast-v3-search)');
   if(b)b.click();else if(typeof window.search==='function')window.search();
 });
 const imgs=slideData.map(([src,v,e,pos],i)=>{const a=document.createElement('img');a.src='./hospital-media/'+src;a.alt=t(v,e);a.decoding='async';a.loading=i?'lazy':'eager';a.style.objectPosition=pos;frame.append(a);return a});
 const controls=document.createElement('div');controls.className='tth-mast-v3-control';controls.setAttribute('role','group');controls.setAttribute('aria-label',t('Chuyển ảnh giới thiệu','Hospital image carousel'));
 const btn=(s,v,e)=>{const b=document.createElement('button');b.type='button';b.textContent=s;b.setAttribute('aria-label',t(v,e));return b};
 const prev=btn('‹','Ảnh trước','Previous image'),next=btn('›','Ảnh sau','Next image'),pause=btn('Ⅱ','Dừng tự chuyển ảnh','Pause image rotation'),count=document.createElement('output');
 count.setAttribute('aria-live','off');controls.append(prev,count,next,pause);frame.append(controls);
 let slot=0,stopped=media.matches,last=performance.now(),visible=false,x=null;
 function go(n){slot=(n+imgs.length)%imgs.length;imgs.forEach((a,i)=>{a.classList.toggle('shown',i===slot);a.setAttribute('aria-hidden',String(i!==slot))});frame.dataset.mastSlide=String(slot);count.value=(slot+1)+' / '+imgs.length;cap.textContent=t(slideData[slot][1],slideData[slot][2]);last=performance.now()}
 function sync(){pause.textContent=stopped?'▶':'Ⅱ';pause.setAttribute('aria-label',stopped?t('Bật tự chuyển ảnh','Start image rotation'):t('Dừng tự chuyển ảnh','Pause image rotation'));}
 prev.onclick=()=>go(slot-1);next.onclick=()=>go(slot+1);pause.onclick=()=>{stopped=!stopped;last=performance.now();sync()};
 controls.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(slot+(e.key==='ArrowLeft'?-1:1))}});
 frame.addEventListener('touchstart',e=>{const a=e.changedTouches[0];x=[a.clientX,a.clientY]},{passive:true});
 frame.addEventListener('touchend',e=>{if(!x)return;const a=e.changedTouches[0],dx=a.clientX-x[0],dy=a.clientY-x[1];x=null;if(Math.abs(dx)>45&&Math.abs(dx)>1.4*Math.abs(dy))go(slot+(dx<0?1:-1))},{passive:true});
 go(0);sync();
 specialization.querySelector('.ttclarity-head')?.classList.add('tth-no-repeat-v4');
 specialization.before(h);mounted=h;
 const obs=new IntersectionObserver(([e])=>{visible=e.isIntersecting;last=performance.now()},{threshold:.32});obs.observe(fig);
 const timer=setInterval(()=>{if(!h.isConnected){clearInterval(timer);obs.disconnect();return}if(stopped||document.hidden||!visible||fig.matches(':hover')||fig.contains(document.activeElement)){last=performance.now();return}if(performance.now()-last>=6500)go(slot+1)},200);
}
new MutationObserver(boot).observe(app,{childList:true,subtree:true});boot();
})();
