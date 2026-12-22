/* Scoped, idempotent adapter. Install after legacy DATA transformations, before nav template mount. */
((sites)=>{
'use strict';
const BRANDS=['bach','tri','chau','thao','tam','phuc','tth'];
const bi=(v,e)=>'<span class="tth-official-bi" lang="vi">'+v+'</span><span class="tth-official-bi" lang="en">'+e+'</span>';
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const element=(tag,cls,html='')=>{const n=document.createElement(tag);n.className=cls;n.innerHTML=html;return n;};
const known={
 tth:[
 ['BS.CKII','Bác sĩ chuyên khoa II','Specialist doctor level II','Ngoại khoa và Phẫu thuật tạo hình thẩm mỹ','Surgery and aesthetic plastic surgery','Giám đốc chuyên môn','Medical director'],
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
const slotHTML=()=>'<section class="dr-panel dr-schedule" id="doctor-demo-schedule"><h2>'+bi('Lịch khám minh họa','Illustrative appointment schedule')+'</h2><p class="dr-note">'+bi('Chỉ dùng để xem thử quy trình; không phải lịch trống thực tế và không gửi yêu cầu đặt lịch.','Demonstration only; these are not real available slots and nothing is submitted.')+'</p><div class="dr-days" role="group" aria-label="Chọn ngày / Select day">'+[
 ['Thứ Hai','Monday'],['Thứ Tư','Wednesday'],['Thứ Sáu','Friday']].map((d,i)=>'<button type="button" data-dr-day="'+i+'" aria-pressed="false">'+bi(...d)+'</button>').join('')+'</div><div class="dr-slots" role="group" aria-label="Chọn giờ / Select time" hidden></div><p class="dr-choice" aria-live="polite">'+bi('Chọn ngày trước để xem các khung giờ mẫu.','Select a day first to see sample times.')+'</p></section>';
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
  const facts=element('section','dr-panel dr-facts','<h2>'+bi('Thông tin chuyên môn','Professional information')+'</h2><dl>'+[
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
  for(const h of lead.querySelectorAll('h1,h2,h3'))if(exact&&h.textContent.includes(exact))h.innerHTML=bi('Hồ sơ chuyên môn','Professional profile');
  if(lead===main)main.append(facts);else lead.after(facts);
  if(!archive)facts.insertAdjacentHTML('afterend',slotHTML());
  for(const a of main.querySelectorAll('a[href="#med-book"],a[href*="page=med-book"]')){if(archive){a.remove();continue}const c=element('button','dr-link dr-local-book',bi('Chọn giờ khám minh họa','Choose sample appointment time'));c.type='button';c.setAttribute('data-dr-local-book','1');a.replaceWith(c);}
  const related=element('section','dr-panel dr-related','<h2>'+bi('Dịch vụ, gói khám và kiến thức sức khỏe','Services, check-up options and health information')+'</h2><div class="dr-actions">'+[['services','Danh mục chuyên môn','Service directory'],['med-packages','Danh mục gói khám','Check-up options'],['news','Bài viết sức khỏe','Health articles'],['gallery','Hình ảnh, video','Gallery and videos']].filter(([k])=>get(k)).map(([k,v,e])=>link(k,v,e)).join('')+'</div><p>'+bi('Danh mục của bệnh viện; thông tin liên quan trực tiếp đến từng bác sĩ cần được xác nhận.','Hospital directory; individual clinician associations require confirmation.')+'</p>');
  main.append(related);
 }
 site.body=box.innerHTML;
}
})(DATA);
