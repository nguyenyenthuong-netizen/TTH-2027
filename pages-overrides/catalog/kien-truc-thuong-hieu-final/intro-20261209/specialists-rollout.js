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
const localServices={"tri":[["med-service-0","Nội soi Tai Mũi Họng","ENT endoscopy",0],["med-service-1","Đo thính lực","Hearing assessment",1],["med-service-2","Khám mũi xoang","Nasal and sinus assessment",2]],"chau":[["med-service-0","Đo khúc xạ","Refraction testing",0],["med-service-1","Khám mắt toàn diện","Comprehensive eye exam",1],["med-service-2","Khám đáy mắt","Fundus examination",2]],"thao":[["med-service-0","Khám răng và nha chu","Dental and gum examination",0],["med-service-1","Chụp X-quang nha khoa","Dental X-rays",1],["med-service-2","Tư vấn chỉnh nha","Orthodontic consultation",2]],"phuc":[["med-service-101","Nội tổng hợp","General medicine",0],["med-service-103","Phục hồi chức năng","Rehabilitation",1],["med-service-104","Phục hồi sau đột quỵ","Stroke rehabilitation",2]],"tam":[["med-service-0","Khám và tư vấn thẩm mỹ","Aesthetic consultation",0],["med-service-1","Tư vấn chăm sóc da","Skin care consultation",1],["med-service-2","Tư vấn phẫu thuật tạo hình","Plastic surgery consultation",2]]};
const capabilityLinks=[["med-equipment","Công nghệ và thiết bị","Technology and equipment",1],["med-proof","Năng lực y khoa","Clinical capabilities",0],["doctors","Đội ngũ bác sĩ","Clinician directory",2],["facilities","Cơ sở khám, chữa bệnh","Locations",3]];
const glyphs=["<rect x=\"5\" y=\"4\" width=\"14\" height=\"16\" rx=\"2\"/><path d=\"M9 12h6m-3-3v6\"/>","<rect x=\"3\" y=\"4\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"M7 11h3l2-3 2 5 3-2m-7 9h4\"/>","<path d=\"M5 20v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2\"/><circle cx=\"12\" cy=\"8\" r=\"3\"/>","<rect x=\"4\" y=\"4\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"14\" y=\"4\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"4\" y=\"14\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"6\" height=\"6\" rx=\"1\"/>"];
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
 const demoBooking=['tri','chau','thao','tam'].includes(id);
 const appointment=anchor('med-book',demoBooking?'Xem thử quy trình đặt lịch':'Liên hệ đặt lịch',demoBooking?'Preview appointment flow':'Contact to book','sp26-main');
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
 const quick=([k,v,e,g])=>allowed(k)?'<a class="sp26-shortcut" href="#'+k+'"><span class="sp26-shortcut-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false">'+glyphs[g]+'</svg></span>'+bi(v,e)+'<span class="sp26-shortcut-arr" aria-hidden="true">›</span></a>':'';
 const cards=[...(localServices[id]||[]),['services','Tất cả dịch vụ','All services',3]];
 const featured={
  tri:['@@PHOTO34@@','Nội soi Tai Mũi Họng','ENT endoscopy','Thăm khám tai, mũi, họng; tìm hiểu về nội soi, đo thính lực và khám mũi xoang.','Explore ENT consultations, endoscopy, hearing assessments and sinus care.',true],
  chau:['@@PHOTO126@@','Thăm khám mắt','Eye examination','Tìm hiểu về đo khúc xạ, khám mắt toàn diện và khám đáy mắt.','Explore refraction testing, comprehensive eye examinations and fundus examinations.',true],
  thao:['@@PHOTO128@@','Thăm khám Răng Hàm Mặt','Dental consultation','Tìm hiểu về khám răng và nha chu, chụp X-quang nha khoa và tư vấn chỉnh nha.','Explore dental and gum examinations, dental X-rays and orthodontic consultations.',true],
  phuc:['./hospital-media/np-neck-editorial.webp','Ảnh minh họa đau cổ vai','Illustration of neck and shoulder pain','Tìm hiểu về Nội tổng hợp, phục hồi chức năng và chăm sóc sau đột quỵ.','Explore general medicine, rehabilitation and post-stroke care.',false],
  tam:['@@PHOTO136@@','Tư vấn chăm sóc da','Skin care consultation','Tìm hiểu về khám và tư vấn thẩm mỹ, chăm sóc da và phẫu thuật tạo hình.','Explore aesthetic consultations, skin care and plastic surgery consultations.',true],
 }[id];
 const [src,viAlt,enAlt,de,dEn,ai]=featured;
 const label=document.documentElement.lang==='en'?enAlt:viAlt;
 const credit=ai?bi('Ảnh minh họa AI','AI-generated illustration'):bi('Ảnh minh họa từ tư liệu bệnh viện','Illustration from hospital materials');
 const featurePhoto='<figure class="sp26-feature-photo"><a href="#services" aria-label="'+esc(document.documentElement.lang==='en'?'Explore services':'Xem tất cả dịch vụ')+'"><img decoding="async" loading="eager" width="896" height="504" src="'+esc(src)+'" alt="'+esc(label)+'"></a><figcaption>'+credit+'</figcaption></figure>';
 lead.classList.add('sp26-featured-entry');
 lead.innerHTML='<div class="sp26-entry-wrap"><div class="sp26-feature-panel">'+featurePhoto+'<div class="sp26-feature-copy">'+
 '<p class="sp26-feature-kicker">'+bi('Chuyên môn nổi bật','Specialty care')+'</p><h2>'+bi(...unit.label)+'</h2><p class="sp26-feature-deck">'+bi(de,dEn)+'</p>'+
 '<nav class="sp26-shortcuts sp26-service-links" aria-label="'+(document.documentElement.lang==='en'?'Featured services':'Dịch vụ tiêu biểu')+'">'+cards.map(quick).join('')+'</nav></div></div>'+
 '<div class="sp26-caplinks"><header><h3>'+bi('Năng lực và cơ sở vật chất','Clinical capabilities and facilities')+'</h3>'+
 (id==='phuc'?'':'<p class="sp26-capnote">'+bi('Thông tin thiết bị cần được bệnh viện xác nhận.','Equipment information requires hospital confirmation.')+'</p>')+'</header>'+
 '<nav class="sp26-shortcuts" aria-label="'+(document.documentElement.lang==='en'?'Clinical capabilities':'Năng lực bệnh viện')+'">'+capabilityLinks.map(quick).join('')+'</nav>'+
 anchor('guide','Xem hướng dẫn thăm khám','Plan your visit','sp26-link')+'</div></div>';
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

