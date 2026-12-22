/* Mount only physician routes; no network requests, PII, or booking submissions. */
(()=>{
const ids=new Set(['bach','tri','chau','thao','tam','phuc','tth']);
const times=[['08:00','09:30','14:00'],['08:30','10:00','15:00'],['09:00','13:30','15:30']];
const dayNames=[['Thứ Hai','Monday'],['Thứ Tư','Wednesday'],['Thứ Sáu','Friday']];
const route=()=>typeof currentHash==='string'?currentHash.replace(/^#/,''):new URL(location.href).searchParams.get('page')||location.hash.slice(1);
const lng=()=>document.documentElement.lang==='en'?1:0;
let focusBook='',queued=false;
function tick(){queued=false;const r=route();const b=typeof active==='string'?active:'';const k=ids.has(b)?r==='doctors'?'directory':/^med-doctor-\d+$/.test(r)?'profile':'':'';
 if(k)document.body.dataset.drRoute=k;else delete document.body.dataset.drRoute;
 if(focusBook===r&&k==='profile'){const s=document.querySelector('#app .dr-schedule');if(s){focusBook='';s.scrollIntoView({block:'start',behavior:'smooth'});s.querySelector('button')?.focus({preventScroll:true});}}
}
const q=()=>{if(!queued){queued=true;requestAnimationFrame(tick)}};
document.addEventListener('click',e=>{
 const local=e.target.closest('[data-dr-local-book]');if(local){e.preventDefault();e.stopPropagation();const s=document.querySelector('#app .dr-schedule');if(s){s.scrollIntoView({block:'start',behavior:'smooth'});s.querySelector('button')?.focus({preventScroll:true});}return;}
 const booking=e.target.closest('[data-dr-book]');if(booking){focusBook=booking.dataset.drBook.slice(1);q();return}
 const d=e.target.closest('button[data-dr-day]'),t=e.target.closest('button[data-dr-time]');if(!d&&!t)return;
 const s=(d||t).closest('.dr-schedule');if(!s)return;
 e.preventDefault();e.stopPropagation();
 const group=s.querySelector('.dr-slots'),choice=s.querySelector('.dr-choice');
 if(d){const i=Number(d.dataset.drDay);if(!times[i])return;s.querySelectorAll('button[data-dr-day]').forEach(b=>b.setAttribute('aria-pressed',String(b===d)));s.dataset.drDay=i;group.hidden=false;group.replaceChildren(...times[i].map(x=>{const b=document.createElement('button');b.type='button';b.dataset.drTime=x;b.textContent=x;b.setAttribute('aria-pressed','false');return b}));choice.textContent=lng()?'Choose an illustrative time.':'Chọn khung giờ minh họa.';}
 else if(t){group.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===t)));const i=Number(s.dataset.drDay);choice.textContent=lng()?'Sample selection: '+dayNames[i][1]+' · '+t.dataset.drTime+'. No request sent.':'Đã chọn mẫu: '+dayNames[i][0]+' · '+t.dataset.drTime+'. Chưa gửi yêu cầu đặt lịch.';}
},true);
function init(){new MutationObserver(q).observe(document.querySelector('#app')||document.body,{childList:true,subtree:true});window.addEventListener('hashchange',q);window.addEventListener('popstate',q);q();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
