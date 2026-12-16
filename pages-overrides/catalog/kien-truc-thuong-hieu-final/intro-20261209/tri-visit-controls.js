(()=>{
 const pref={doctor:0,day:0,time:''};
 const cacheKey='tth-tri-sample-visit';
 const match=()=>new URL(location.href).searchParams.get('site')==='tri'||(typeof active!=='undefined'&&active==='tri');
 function saveSelection(e){
  const a=e.target.closest?.('a[data-tri-doctor]');if(!a||!match())return;
  pref.doctor=Number(a.dataset.triDoctor);pref.day=Number(a.dataset.triDay??0);pref.time=a.dataset.triTime||'';
  try{sessionStorage.setItem(cacheKey,JSON.stringify({...pref,at:Date.now()}));}catch{}
  if(e.type==='click'){
   e.preventDefault();e.stopImmediatePropagation();
   const target=new URL(location.href), lang=document.documentElement.lang==='en'?'en':'vi';
   target.hash='';target.search=new URLSearchParams({site:'tri',page:'med-book',lang,sample_doc:String(pref.doctor),sample_day:String(pref.day),sample_slot:pref.time}).toString();
   location.assign(target.href);
  }
 }
 window.addEventListener('pointerdown',saveSelection,true);
 window.addEventListener('click',saveSelection,true);
 function restored(){
  const q=new URLSearchParams(location.search), parse=key=>Number(q.get(key));
  if(q.has('sample_doc'))return {doctor:parse('sample_doc'),day:parse('sample_day'),time:q.get('sample_slot')||''};
  try{const v=JSON.parse(sessionStorage.getItem(cacheKey)||'null');if(v&&Date.now()-v.at<300000)return v;}catch{}
  return pref;
 }
 let queued=false;
 const build=()=>{
   queued=false;if(!match())return;
   const panel=document.querySelector('#app [data-tri-demo-book]');if(!panel||panel.querySelector('form'))return;
   const chosen=restored(),items=JSON.parse(panel.dataset.triSlots),en=document.documentElement.lang==='en', tr=(v,e)=>en?e:v;
   const option=(el,value,label)=>{const o=document.createElement('option');o.value=value;o.textContent=label;el.append(o)};
   const form=document.createElement('form');form.className='tri-book-form';const tip=document.createElement('p');tip.className='tri-book-note';
   tip.textContent=tr('Thử chọn một lịch mẫu. Không nhập dữ liệu cá nhân, không gửi yêu cầu đến bệnh viện.','Try a sample time. No personal data is requested or sent to the hospital.');
   panel.append(tip,form);
   const field=(name,label)=>{const l=document.createElement('label');l.textContent=label;const x=document.createElement('select');x.name=name;l.append(x);form.append(l);return x};
   const clinician=field('doctor',tr('Bác sĩ minh họa','Sample clinician')),day=field('day',tr('Ngày trong tuần','Day of week')),slot=field('slot',tr('Giờ mẫu','Sample time')),need=field('need',tr('Nhu cầu tư vấn (không bắt buộc)','What would you like help with? (optional)'));
   need.closest('label').className='tri-book-need';
   for(const [i,x] of items.entries())option(clinician,String(i),x.doc+' · '+x.city);
   clinician.value=items[chosen.doctor]?String(chosen.doctor):'0';
   const cur=()=>items[Number(clinician.value)]||items[0];
   const syncTimes=(desired='')=>{slot.replaceChildren();for(const t of cur().rows[Number(day.value)]?.times||[])option(slot,t,t);if([...slot.options].some(x=>x.value===desired))slot.value=desired};
   const region=document.createElement('p');region.className='tri-book-scope';form.append(region);
   const status=document.createElement('p');status.setAttribute('role','status');status.hidden=true;panel.append(status);
   const syncNeeds=()=>{need.replaceChildren();option(need,'',tr('Chọn dịch vụ hoặc gói khám','Choose a service or check-up'));option(need,'service',tr('Dịch vụ: ','Service: ')+(en?cur().en:cur().vi));option(need,'package',tr('Gói khám: ','Check-up: ')+(en?cur().pkgen:cur().pkg));option(need,'other',tr('Cần hỗ trợ chọn dịch vụ','Help choosing a service'));};
   const syncDays=(n=0,t='')=>{day.replaceChildren();cur().rows.forEach((row,i)=>option(day,String(i),en?({2:'Monday',3:'Tuesday',4:'Wednesday',5:'Thursday',6:'Friday',7:'Saturday'})[row.day.slice(-1)]||row.day:row.day));day.value=cur().rows[n]?String(n):'0';syncTimes(t);region.textContent=tr('Địa phương minh họa: ','Sample location: ')+cur().city+' · '+(en?cur().en:cur().vi);status.hidden=true;};
   clinician.addEventListener('change',()=>{syncDays();syncNeeds()});need.addEventListener('change',()=>status.hidden=true);day.addEventListener('change',()=>{syncTimes();status.hidden=true});slot.addEventListener('change',()=>status.hidden=true);
   syncDays(chosen.day,chosen.time);syncNeeds();
   const btn=document.createElement('button');btn.className='med-button';btn.type='submit';btn.textContent=tr('Xem lại lựa chọn','Review selection');form.append(btn);
   form.addEventListener('submit',e=>{e.preventDefault();status.hidden=false;status.textContent=tr('Lịch mẫu: ','Sample appointment: ')+cur().doc+' · '+cur().city+' · '+day.selectedOptions[0].textContent+' · '+slot.value+(need.value?' · '+need.selectedOptions[0].textContent:'')+'. '+tr('Chưa gửi đến bệnh viện, không phải lịch hẹn.','Not sent to the hospital and not a confirmed booking.');});
   const info=document.createElement('a');info.className='tri-book-contact';info.href='#facilities';info.textContent=tr('Xem thông tin cơ sở','View facility information');panel.append(info);
 };
 const check=()=>{if(!queued){queued=true;queueMicrotask(build)}};
 new MutationObserver(check).observe(document.documentElement,{childList:true,subtree:true});check();
})();
