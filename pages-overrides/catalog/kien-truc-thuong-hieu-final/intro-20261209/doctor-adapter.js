/* Scoped, idempotent adapter. Install after legacy DATA transformations, before nav template mount. */
((sites)=>{
'use strict';
const BRANDS=['bach','tri','chau','thao','tam','phuc','tth'];
const bi=(v,e)=>'<span class="tth-official-bi" lang="vi">'+v+'</span><span class="tth-official-bi" lang="en">'+e+'</span>';
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const element=(tag,cls,html='')=>{const n=document.createElement(tag);n.className=cls;n.innerHTML=html;return n;};
// Hoàng Tiến Hải: conflicting official publications (TTH Hospital/Group BSCKI vs hospital own homepage BSCKII); do not assert either level pending reconciliation.
// https://www.tthhospital.vn/bac-si/11/bscki-hoang-tien-hai
// https://thaithuonghoang.vn/
// https://tthgroup.vn/tin-tuc-su-kien/bo-nhiem-giam-doc-chuyen-mon-benh-vien-rhm-ptthtm-thai-thuong-hoang
const known={
 tth:[
 ['BS.','Bác sĩ – học vị đang đối chiếu nguồn','Doctor – qualification under verification','Ngoại khoa và Phẫu thuật tạo hình thẩm mỹ','Surgery and aesthetic plastic surgery','Giám đốc chuyên môn','Medical director'],
 ['ThS.BS.','Thạc sĩ, Bác sĩ','Master of Science, Doctor','Răng Hàm Mặt, chuyên sâu Implant','Dentistry; implants'],
 ['ThS.BS.','Thạc sĩ, Bác sĩ','Master of Science, Doctor','Chỉnh nha','Orthodontics','Trưởng khoa Chỉnh nha','Head of Orthodontics'],
 ['BS.CKI','Bác sĩ chuyên khoa I','Specialist doctor level I','Da liễu','Dermatology'],
 ['BS.','Bác sĩ','Doctor','Phẫu thuật tạo hình thẩm mỹ','Aesthetic plastic surgery'],
 ['BS.','Bác sĩ','Doctor','Nội nha','Endodontics']
 ],
 phuc:[
 ['ThS.BS.','Thạc sĩ, Bác sĩ','Master of Science, Doctor','Y học cổ truyền; rối loạn giấc ngủ','Traditional medicine; sleep disorders'],
 null,
 ['TTƯT.BSCKII','Thầy thuốc ưu tú, Bác sĩ chuyên khoa II','Meritorious Physician, Specialist doctor level II',null,null,'Phó Giám đốc bệnh viện','Deputy Hospital Director'],
 ['TS.BSCKI','Tiến sĩ, Bác sĩ chuyên khoa I','PhD, Specialist doctor level I',null,null,'Phó Giám đốc Chuyên môn','Deputy Director for Medical Affairs'],
 ['BS.','Bác sĩ','Doctor','Y học cổ truyền – Phục hồi chức năng Nhi','Paediatric traditional medicine and rehabilitation','Trưởng khoa YHCT – PHCN Nhi','Head of Paediatric Traditional Medicine and Rehabilitation']
 ]
};
const names={tth:['Hoàng Tiến Hải','Thái Doãn Mạnh','Hoàng Lệ Giang','Ngũ Thị Thắm','Nguyễn Văn Châu','Nguyễn Huy Dũng'],phuc:['Nguyễn Văn Bảo','Đinh Thanh Thường','Nguyễn Đức Toàn','Dương Thị Khánh Linh','Nguyễn Thị Liên']};
const unknown=['Chưa xác nhận','Not yet confirmed'];
const slotHTML=()=>'<section class="dr-panel dr-schedule" id="doctor-demo-schedule" data-dr-day="0"><h2>'+bi('Lịch khám','Appointment schedule')+'</h2><p class="dr-note">'+bi('Chỉ dùng để xem thử quy trình; không phải lịch trống thực tế và không gửi yêu cầu đặt lịch.','Demonstration only; these are not real available slots and nothing is submitted.')+'</p><div class="dr-days" role="group" aria-label="Chọn ngày / Select day">'+[
 ['Thứ Hai','Monday'],['Thứ Tư','Wednesday'],['Thứ Sáu','Friday']].map((d,i)=>'<button type="button" data-dr-day="'+i+'" aria-pressed="'+(i===0?'true':'false')+'">'+bi(...d)+'</button>').join('')+'</div><div class="dr-slots" role="group" aria-label="Chọn giờ / Select time"><button type="button" data-dr-time="08:00" aria-pressed="false">08:00</button><button type="button" data-dr-time="09:30" aria-pressed="false">09:30</button><button type="button" data-dr-time="14:00" aria-pressed="false">14:00</button></div><p class="dr-choice" aria-live="polite">'+bi('Chọn khung giờ minh họa.','Choose an illustrative time.')+'</p></section>';
function link(key,v,e,cls='dr-link'){return '<a class="'+cls+'" href="#'+key+'">'+bi(v,e)+'</a>'}
const placeholder=()=>element('div','dr-placeholder','<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="24" r="12" fill="currentColor" opacity=".18"/><path d="M17 63c2-16 13-24 23-24s21 8 23 24" fill="currentColor" opacity=".18"/></svg><span>'+bi('Chưa có ảnh xác nhận','No verified portrait')+'</span>');
const photoFrame=(node)=>{const img=node.querySelector('img'); if(!img){node.replaceChildren(placeholder());}else{img.removeAttribute('style');img.classList.add('dr-photo');img.setAttribute('loading','eager');if(/minh họa|illustrat|AI-generated|fictional|sample portrait/i.test(img.alt||'')){node.classList.add('dr-sample-photo');if(!node.querySelector('.dr-sample-caption'))node.append(element('span','dr-sample-caption',bi('Ảnh minh họa','Illustrative portrait')));}}node.classList.add('dr-photo-frame');};
for(const id of BRANDS){
 const site=sites[id];if(!site)continue;
 const box=document.createElement('template');box.innerHTML=site.body;
 const get=k=>box.content.querySelector('template[id="tpl-'+k+'"]')?.content;
 const roster=get('doctors');if(!roster)continue;
 const routeOf=c=>[c,...c.querySelectorAll('a')].map(el=>el.getAttribute('href')||'').find(h=>/^#med-doctor-\d+$/.test(h));
 const grids=[...roster.querySelectorAll('.doctor-profile-grid,.np-roster-grid,.un-topics')].filter(g=>[...g.children].some(routeOf));
 for(const grid of grids){
  grid.classList.add('dr-grid');if(grid.closest('details'))grid.classList.add('dr-archive');
  for(let card of [...grid.children]){
   const route=routeOf(card);if(!route)continue;
   const n=+route.slice(12),archive=id==='phuc'&&n===1;
   if(card.matches('a')){
    const replacement=element('article',card.className);replacement.append(...card.childNodes);card.replaceWith(replacement);card=replacement;
   }
   card.classList.add('dr-card');
   let frame=card.querySelector(':scope > figure,:scope > .np-roster-photo,:scope > .tth-doctor-portrait-slot');
   if(!frame){frame=element('figure','dr-created-photo');card.prepend(frame)}
   photoFrame(frame);
   // Preserve descriptions and existing official credential labels; replace only the old action row.
   for(const old of card.querySelectorAll(':scope > .np-roster-action,.actions,.med-links'))if([...old.querySelectorAll('a')].some(a=>/^#med-(doctor-|book)/.test(a.getAttribute('href')||'')))old.remove();
   const actions=element('div','dr-actions',link(route.slice(1),'Xem hồ sơ','View profile')+(archive?'':link(route.slice(1),'Đặt lịch','Try appointment','dr-link dr-book')));
   if(!archive)actions.querySelector('.dr-book').setAttribute('data-dr-book',route);
   card.append(actions);
   const knownName=names[id]?.[n];const d=knownName&&card.textContent.includes(knownName)?known[id]?.[n]:null;
   if(!archive&&d&&d[1]&&!card.querySelector('.dr-credential')){
     const head=card.querySelector('h3,h4,strong');
     if(head)head.after(element('p','dr-credential',bi(esc(d[1]),esc(d[2]))));
   }
  }
 }
 for(const t of box.content.querySelectorAll('template[id^="tpl-med-doctor-"]')){
  const m=t.id.match(/tpl-med-doctor-(\d+)$/);if(!m)continue;
  const n=+m[1],archive=id==='phuc'&&n===1,f=t.content;
  const main=f.querySelector('.med-wrap')||f.querySelector('main')||f.firstElementChild;
  if(!main||main.querySelector('.dr-facts'))continue;
  const lead=main.querySelector('.ttinside-profile-top,.np-profile-lead,.doctor-profile-lead,.med-lead')||main;
  lead.classList.add('dr-profile-lead');
  let frame=lead.querySelector('.ttinside-portrait,.np-roster-photo,figure');
  if(!frame){frame=element('figure','dr-created-photo');lead.prepend(frame)}
  photoFrame(frame);
  const exact=names[id]?.[n];const d=exact?known[id]?.[n]:null;
  // On confirmed identities use only roster-source facts. Fictional profiles retain conspicuous disclosure.
  const isDemo=!['tth','phuc'].includes(id);
  if(isDemo)main.prepend(element('p','dr-note dr-demo',bi('Hồ sơ minh họa, không phải bác sĩ đang công tác tại cơ sở. Học hàm, học vị và lịch khám thực tế chưa được xác nhận.','Fictional demonstration profile; not an active clinician. Credentials and real availability are unverified.')));
  const facts=element('section','dr-panel dr-facts','<h2>'+bi('Chuyên môn và kinh nghiệm','Specialty and experience')+'</h2><dl>'+[
    ['Học hàm, học vị / chứng chỉ','Qualifications',d?.[1]? [d[1],d[2]]:unknown],
    ['Chuyên môn','Specialty',d?.[3]?[d[3],d[4]]:unknown],
    ['Vị trí công tác','Position',d?.[5]?[d[5],d[6]]:unknown],
    ['Kinh nghiệm công tác','Professional experience',unknown]
  ].map(([v,e,p])=>'<div><dt>'+bi(v,e)+'</dt><dd>'+bi(esc(p[0]),esc(p[1]))+'</dd></div>').join('')+'</dl>');
  if(archive){facts.querySelector('dl').replaceChildren(element('div','', '<dt>'+bi('Thông tin hồ sơ','Profile status')+'</dt><dd>'+bi('Hồ sơ giới thiệu năm 2025; chưa xác nhận công tác hiện tại.','Profile published in 2025; current position unconfirmed.')+'</dd>'));}
  // Existing Tri controls and obsolete illustrative schedule tables must not compete with the single day→time picker.
  for(const old of main.querySelectorAll('.tri-slots,.dr-schedule'))old.remove();
  for(const table of main.querySelectorAll('.med-table'))if(/\b\d{2}:\d{2}\b/.test(table.textContent||'')){if(table.previousElementSibling?.matches('h3,h2')&&/lịch|schedule/i.test(table.previousElementSibling.textContent))table.previousElementSibling.remove();table.remove()}
  for(const x of main.querySelectorAll('[data-tri-doctor]'))x.remove();
  // Remove duplicate name from secondary profile heading (route banner retains name).
  for(const h of lead.querySelectorAll('h1,h2,h3'))if((exact&&h.textContent.includes(exact))||/Thông tin chuyên môn|Clinical profile|Hồ sơ chuyên môn|Professional profile|^BS\.|^Bác sĩ |^Dr\./i.test(h.textContent.trim()))h.innerHTML=bi('Giới thiệu bác sĩ','About the clinician');
  if(lead===main)main.append(facts);else lead.after(facts);
  if(!archive){const training=element('section','dr-panel dr-training','<h2>'+bi('Quá trình đào tạo','Education and training')+'</h2><p>'+bi('Thông tin chi tiết về quá trình đào tạo chưa được xác nhận.','Detailed education and training information has not been confirmed.')+'</p>');facts.after(training);training.insertAdjacentHTML('afterend',slotHTML());}
  for(const a of main.querySelectorAll('a[href="#med-book"],a[href*="page=med-book"]')){if(archive){a.remove();continue}const c=element('button','dr-link dr-local-book',bi('Chọn giờ khám minh họa','Choose sample appointment time'));c.type='button';c.setAttribute('data-dr-local-book','1');a.replaceWith(c);}
  const relatedRoutes=new Set();
  const relatedCard=(key,vi,en,pattern,preferred)=>{
    const list=get(key);if(!list)return '';
    const candidates=[...list.querySelectorAll('a[href^="#"]')].map(a=>({a,k:a.getAttribute('href').slice(1),card:a.closest('article,li,.un-topic,.tax-service-card,.tax-package-card,.hn-card,.hc-program-card,.med-card,.ttas-card')||a})).filter(x=>pattern.test(x.k)&&get(x.k)&&!relatedRoutes.has(x.k));
    let chosen=preferred&&get(preferred)&&!relatedRoutes.has(preferred)?(candidates.find(x=>x.k===preferred)||{k:preferred,card:get(preferred)}):(candidates.find(x=>x.card.querySelector('img'))||candidates[0]);if(!chosen){const fallback=[...box.content.querySelectorAll('template[id^=tpl-]')].map(x=>x.id.slice(4)).find(k=>pattern.test(k)&&!relatedRoutes.has(k)&&get(k)?.querySelector('h2,h3,h4'));if(fallback)chosen={k:fallback,card:get(fallback)};}
    const target=chosen?get(chosen.k):list;
    const title=chosen?.card.querySelector('h2,h3,h4,strong')||target.querySelector('h2,h3,h4');
    const validImg=e=>e&&e.getAttribute('src')&&!/doctor|bác sĩ|portrait|avatar/i.test((e.getAttribute('alt')||'')+' '+(e.getAttribute('src')||''));const direct=[...chosen?.card.querySelectorAll('img')||[],...target.querySelectorAll('figure img,.page-visual img,.tth-page-media img')].find(validImg);const alternate=[...list.querySelectorAll('img'),...(get('home')?.querySelectorAll('img')||[])].find(e=>validImg(e)&&!e.getAttribute('src').startsWith('data:'));const img=direct||alternate;
    const route=chosen?.k||key;if(relatedRoutes.has(route))return "";relatedRoutes.add(route);
    const image=img?.getAttribute('src');
    const text=title?.textContent.trim();
    const figure=image?'<figure><img src="'+esc(image)+'" alt="'+esc(img.getAttribute('alt')||vi)+'" loading="lazy" decoding="async">'+(!direct?'<figcaption>'+bi('Ảnh minh họa','Illustrative image')+'</figcaption>':'')+'</figure>':'';
    const desc=chosen?.card.querySelector('p');
    // Copy actual title/summary/asset only; never imply an individual doctor authored or provides it.
    const localText=(node,fallbackVi,fallbackEn,limit)=>{if(!node)return bi(esc(fallbackVi),esc(fallbackEn));const v=node.querySelector('[lang="vi"],[data-lang="vi"],.vi')?.textContent?.trim();const e=node.querySelector('[lang="en"],[data-lang="en"],.en')?.textContent?.trim();if(v||e)return bi(esc((v||fallbackVi).slice(0,limit)),esc((e||fallbackEn).slice(0,limit)));return esc((node.textContent||fallbackVi).trim().slice(0,limit));};
    const clean=localText(title,vi,en,160);
    return '<article class="dr-resource-card">'+figure+'<div class="dr-resource-copy"><p class="dr-resource-label">'+bi(vi,en)+'</p><h3>'+clean+'</h3>'+(desc?'<p class="dr-resource-desc">'+localText(desc,'Thông tin tham khảo','Reference information',130)+'</p>':'')+link(route,'Xem chi tiết','View details')+'</div></article>';
  };
  const tthResource=id==='tth'?(n===0||n===4?['care-aesthetics','med-package-1']:n===3?['care-dermatology','med-package-1']:['care-dentistry','med-package-0']):[];
  const related=element('section','dr-panel dr-related','<h2>'+bi('Nội dung liên quan','Related information')+'</h2><p>'+bi('Nội dung tham khảo tại bệnh viện. Thông tin liên quan trực tiếp đến từng bác sĩ cần được xác nhận.','Hospital resources; individual clinician associations require confirmation.')+'</p><div class="dr-resource-grid">'+[
    relatedCard('services','Dịch vụ chuyên môn','Clinical services',/^(med-service-|specialty-|care-)/,tthResource[0]),
    relatedCard('med-packages','Gói khám tham khảo','Hospital check-up options',/^(med-package-|care-checkup-(?:person|business)$)/,tthResource[1]),
    relatedCard('news','Kiến thức sức khỏe','Health articles',/^(article-|news-|tt-health-|np-read-|health-article-)/),
    relatedCard('gallery','Hình ảnh, video','Gallery and videos',/^(gallery-|video-|article-|news-)/)
  ].join('')+'</div>');
  main.append(related);
 }
 site.body=box.innerHTML;
}
})(DATA);
