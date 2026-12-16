(()=>{
 const match=()=>new URL(location.href).searchParams.get('site')==='tri'||(typeof active!=='undefined'&&active==='tri');
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('#app button[data-tri-doctor]');if(!b||!match())return;
  e.preventDefault();
  const target=new URL(location.href),lang=document.documentElement.lang==='en'?'en':'vi';
  target.hash='';target.search=new URLSearchParams({site:'tri',page:'med-book',lang,sample_doc:b.dataset.triDoctor,sample_day:b.dataset.triDay||'0',sample_slot:b.dataset.triTime||''}).toString();
  location.assign(target.href);
 },true);
 function restored(){
  const q=new URLSearchParams(location.search);
  const source=q.get('nav_object')||q.get('nav_field')||'';
  const clinician=source.match(/^med-doctor-(\d+)$/);
  return {doctor:Number(q.get('sample_doc')??clinician?.[1]??0),day:q.has('sample_day')?Number(q.get('sample_day')):-1,time:q.get('sample_slot')||''};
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
   const knownDoctor=Number.isInteger(chosen.doctor)&&Boolean(items[chosen.doctor]);
   clinician.value=knownDoctor?String(chosen.doctor):'0';
   const cur=()=>items[Number(clinician.value)]||items[0];
   const region=document.createElement('p');region.className='tri-book-scope';form.append(region);
   const status=document.createElement('p');status.setAttribute('role','status');status.hidden=true;panel.append(status);
   const help=document.createElement('p');help.className='tri-book-note';help.id='tri-book-availability';help.setAttribute('aria-live','polite');form.append(help);
   day.required=true;slot.required=true;day.setAttribute('aria-describedby',help.id);slot.setAttribute('aria-describedby',help.id);
   const btn=document.createElement('button');btn.className='med-button';btn.type='submit';btn.textContent=tr('Xem lại lựa chọn','Review selection');form.append(btn);
   const schedules=()=>Array.isArray(cur()?.rows)?cur().rows:[];
   const currentDay=()=>day.value===''?null:schedules()[Number(day.value)]||null;
   const currentTimes=()=>Array.isArray(currentDay()?.times)?currentDay().times:[];
   const valid=()=>!!(cur()&&currentDay()&&slot.value&&currentTimes().includes(slot.value));
   const refresh=()=>{
     btn.disabled=!valid();
     help.textContent=!day.value?tr('Chọn ngày để xem giờ mẫu.','Select a day to see sample times.'):
     !currentTimes().length?tr('Ngày này không có giờ mẫu. Vui lòng chọn ngày khác.','No sample times on this day. Choose another day.'):
     !slot.value?tr('Chọn một giờ để xem lại.','Select a time to review.'):'';
   };
   const syncTimes=(desired='')=>{
     slot.replaceChildren();option(slot,'',tr('Chọn giờ','Choose a time'));
     for(const t of currentTimes())option(slot,t,t);
     slot.value=currentTimes().includes(desired)?desired:'';
     slot.disabled=currentTimes().length===0;refresh();
   };
   const syncNeeds=()=>{
     need.replaceChildren();option(need,'',tr('Chọn dịch vụ hoặc gói khám','Choose a service or check-up'));
     if(cur()){option(need,'service',tr('Dịch vụ: ','Service: ')+(en?cur().en:cur().vi));option(need,'package',tr('Gói khám: ','Check-up: ')+(en?cur().pkgen:cur().pkg));}
     option(need,'other',tr('Cần hỗ trợ chọn dịch vụ','Help choosing a service'));
   };
   const syncDays=(n=-1,t='')=>{
     day.replaceChildren();option(day,'',tr('Chọn ngày','Choose a day'));
     schedules().forEach((row,i)=>option(day,String(i),en?({2:'Monday',3:'Tuesday',4:'Wednesday',5:'Thursday',6:'Friday',7:'Saturday'})[row.day.slice(-1)]||row.day:row.day));
     day.value=schedules()[n]?String(n):'';day.disabled=!schedules().length;syncTimes(t);
     region.textContent=cur()?tr('Địa phương minh họa: ','Sample location: ')+cur().city+' · '+(en?cur().en:cur().vi):tr('Chưa có lịch mẫu.','No sample schedule.');
     status.hidden=true;
   };
   clinician.addEventListener('change',()=>{syncDays();syncNeeds()});
   need.addEventListener('change',()=>status.hidden=true);
   day.addEventListener('change',()=>{syncTimes();status.hidden=true});
   slot.addEventListener('change',()=>{status.hidden=true;refresh()});
   syncDays(knownDoctor&&chosen.time?chosen.day:-1,knownDoctor?chosen.time:'');syncNeeds();
   form.addEventListener('submit',e=>{
     e.preventDefault();
     if(!valid()){refresh();return;}
     status.hidden=false;
     status.textContent=tr('Lịch mẫu: ','Sample appointment: ')+cur().doc+' · '+cur().city+' · '+day.selectedOptions[0].textContent+' · '+slot.value+(need.value?' · '+need.selectedOptions[0].textContent:'')+'. '+tr('Chưa gửi đến bệnh viện, không phải lịch hẹn.','Not sent to the hospital and not a confirmed booking.');
   });
   const info=document.createElement('a');info.className='tri-book-contact';info.href='#facilities';info.textContent=tr('Xem thông tin cơ sở','View facility information');panel.append(info);
 };
 const check=()=>{if(!queued){queued=true;queueMicrotask(build)}};
 new MutationObserver(check).observe(document.documentElement,{childList:true,subtree:true});check();
})();
