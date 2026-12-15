/* Specialist mockups only. Share positioning/layout, never brand or clinical content. */
((data)=>{
'use strict';
const units=Object.freeze({
 tri:{accent:'#21683e',label:['Tai Mũi Họng','Ear, nose and throat']},
 chau:{accent:'#1f6fc4',label:['Mắt','Eye care']},
 thao:{accent:'#505963',label:['Răng Hàm Mặt','Dentistry and maxillofacial care']},
 phuc:{accent:'#785500',label:['Y học cổ truyền và Phục hồi chức năng','Traditional medicine and rehabilitation']},
 tam:{accent:'#c0272d',label:['Thẩm mỹ','Aesthetics']}
});
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const bi=(v,e)=>'<span class="tth-official-bi" lang="vi">'+esc(v)+'</span><span class="tth-official-bi" lang="en">'+esc(e)+'</span>';
const actions=[
 ['services','Chuyên khoa và dịch vụ','Specialties and services','Xem danh mục chuyên môn của bệnh viện.','Explore this hospital’s services.'],
 ['doctors','Đội ngũ bác sĩ','Clinician directory','Tìm hồ sơ theo nhu cầu thăm khám.','Find a clinician for your visit.'],
 ['facilities','Cơ sở khám, chữa bệnh','Locations','Kiểm tra cơ sở và thông tin liên hệ trước khi đến.','Find the location and contact details before travelling.'],
 ['guide','Hướng dẫn thăm khám','Planning your visit','Xem các thông tin cần chuẩn bị cho buổi khám.','See what to prepare for your visit.']
];
for(const [id,unit] of Object.entries(units)){
 const original=data[id];if(!original?.body)continue;
 const doc=document.createElement('template');doc.innerHTML=original.body;
 const page=key=>doc.content.querySelector('template[id="tpl-'+key+'"]');
 const home=page('home')?.content;
 const hero=home?.querySelector('.ck-home > .hero,.un-home > .hero');
 const body=hero?.querySelector(':scope > .wrap');
 const photo=body?.querySelector('.tth-hero-img');
 const title=body?.querySelector('h1');
 if(!home||!hero||!body||!photo||!title||hero.dataset.sp26)continue;
 const allowed=key=>!!page(key);
 const anchor=(k,v,e,c='sp26-link')=>allowed(k)?'<a class="'+c+'" href="#'+k+'">'+bi(v,e)+'</a>':'';
 hero.dataset.sp26=id;
 hero.style.setProperty('--sp26-ink',unit.accent);
 body.classList.add('sp26-hero-grid');
 const copy=title.parentElement;
 copy.classList.add('sp26-copy');
 photo.classList.add('sp26-photo');
 // Keep the existing photo and label, including any original AI illustration notice.
 const oldActions=copy.querySelector('.actions');
 const appointment=anchor('med-book','Liên hệ đặt lịch','Contact to book','sp26-main');
 const doctors=anchor('doctors','Tìm bác sĩ','Find a clinician','sp26-outline');
 const row=document.createElement('div');row.className='sp26-hero-actions';row.innerHTML=appointment+doctors;
 if(row.childElementCount){
  if(oldActions){
   // Replace only the old mock booking CTA; any other useful action remains.
   for(const control of oldActions.querySelectorAll('button,a'))if(/đăng ký khám|liên hệ khám|đặt lịch|book|appointment/i.test(control.textContent))control.remove();
   if(!oldActions.querySelector('button,a'))oldActions.replaceWith(row);else oldActions.after(row);
  }else title.after(row);
 }
 // The existing visualized specialty and treatment sections still follow; these are direct shortcuts, not duplicated data.
 const lead=document.createElement('section');lead.className='sp26-entry';lead.dataset.sp26Unit=id;
 lead.style.setProperty('--sp26-ink',unit.accent);
 lead.innerHTML='<div class="sp26-entry-wrap"><header><p class="sp26-overline">'+bi(...unit.label)+'</p><h2>'+bi('Tìm đúng thông tin cho buổi khám','Find information for your visit')+'</h2></header>'+
 '<div class="sp26-entry-grid">'+actions.filter(x=>allowed(x[0])).map(([k,v,e,t,u])=>'<article class="sp26-card"><h3>'+bi(v,e)+'</h3><p>'+bi(t,u)+'</p>'+anchor(k,'Xem '+v.charAt(0).toLocaleLowerCase('vi')+v.slice(1),e)+'</article>').join('')+'</div></div>';
 hero.after(lead);
 for(const [from,items] of [
  ['services',[actions[1],actions[3]]],
  ['doctors',[actions[2],actions[3]]],
  ['guide',[actions[2],actions[1]]],
  ['about',[actions[2],actions[0]]]
 ]){
  const section=page(from);if(!section)continue;
  const bar=document.createElement('nav');bar.className='sp26-related';bar.dataset.sp26Unit=id;
  bar.style.setProperty('--sp26-ink',unit.accent);
  bar.innerHTML='<p>'+bi('Thông tin liên quan','Related information')+'</p><div>'+items.map(([k,v,e])=>anchor(k,v,e,'sp26-outline')).join('')+'</div>';
  section.content.append(bar);
 }
 original.body=doc.innerHTML;
}
})(DATA);
