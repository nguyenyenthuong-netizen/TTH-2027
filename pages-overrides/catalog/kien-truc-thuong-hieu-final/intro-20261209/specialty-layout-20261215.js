/* Applies the approved TTTH page hierarchy to the other specialist brands without reusing its data. */
(()=>{
 'use strict';
 const allowed=new Set(['tri','chau','thao','phuc','tam']);
 const feature={
   services:'directory',treatment:'directory',doctors:'directory',facilities:'directory','med-packages':'directory','med-equipment':'directory',
   news:'editorial',community:'editorial',gallery:'editorial',programs:'editorial','med-reviews':'editorial',
   guide:'visit',care:'visit','med-book':'visit','med-insurance':'visit','med-rights':'visit','med-prices':'visit','med-case':'visit','med-followup':'visit','med-program-register':'visit',
   safety:'institution',about:'institution','med-quality':'institution','med-proof':'institution','med-research':'institution','med-cooperation':'institution',
 };
 const family=k=>feature[k]||(/^health-article-|^tt-health-|^article-|^news-|^wellness-|^np-read-/.test(k)?'article':/^med-doctor-/.test(k)?'profile':/^med-(service|package|program|facility)-|^care-/.test(k)?'detail':'institution');
 const gridSelectors=[
   '.pkg-final-grid','.hc-program-grid','.hn-grid','.doctor-profile-grid','.np-roster-grid','.loc-grid','.un-topics','.unified-clinical-grid','.med-grid',
   '.tax-directory-grid','.accepted-grid','.qc111-detail-grid','.qc121-rich-grid','.qc124p-grid','.tth-med-list'
 ].join(',');
 let pending=false;
 const mark=(scope,s,c)=>scope.querySelectorAll(s).forEach(e=>e.classList.add(c));
 function mount(){
   pending=false;
   const root=document.querySelector('#app');
   if(!root||typeof active==='undefined'||!allowed.has(active)){
     document.body?.removeAttribute('data-specialty-layout');return;
   }
   if(document.body.dataset.specialtyLayout!==active)document.body.dataset.specialtyLayout=active;
   const page=(typeof currentHash==='string'?currentHash:location.hash).replace(/^#/,'');
   const body=root.querySelector('.pagebody');
   if(!body||!page||page==='home')return;
   body.classList.add('sp-inner');
   const type=family(page);
   if(body.dataset.spFamily!==type)body.dataset.spFamily=type;
   const main=body.querySelector(':scope > main');
   const rail=[...body.children].find(e=>e!==main&&e.querySelector('.tth-rail-content'));
   if(main)main.classList.add('sp-copy');
   if(rail)rail.classList.add('sp-rail');
   body.classList.toggle('sp-editorial',!!rail);
   // Route title stays the original H1. Style, rather than duplicate or move, its route banner.
   const title=root.querySelector('h1');
   const initialSubtitle=main?.querySelector(':scope > h2,:scope > .med-wrap > h2:first-child');
   const norm=s=>s?.replace(/\s+/g,' ').trim().toLocaleLowerCase();
   if(title&&initialSubtitle&&norm(initialSubtitle.innerText)===norm(title.innerText))initialSubtitle.classList.add('sp-duplicate-title');
   if(title&&title.closest('.page-hero,.pagehead,.breadcrumb,.crumb,.subhead,.banner')) title.closest('.page-hero,.pagehead,.breadcrumb,.crumb,.subhead,.banner').classList.add('sp-route-title');
   for(const grid of body.querySelectorAll(gridSelectors)){
      if(grid.closest('form'))continue;
      const cards=[...grid.children].filter(n=>n.matches('a,article,.doctor-profile-card,.med-card,.tile,.un-topic,section'));
      if(!cards.length)continue;
      grid.classList.add('sp-grid');
      for(const card of cards){card.classList.add('sp-inner-card');}
   }
   mark(body,'.med-lead,.hn-intro,.doctor-profile-lead,.np-profile-lead','sp-lead');
   mark(body,'.qc111-detail,.qc116-depth,.qc121-related-section,.qc124p-block,.qc145-contact,.tax-directory-group,.qc-page-reading,.sp26-related','sp-panel');
   mark(body,'.med-actions,.pkg-actions,.hc-program-actions,.tax-actions,.qc121-actions','sp-actions');
   mark(body,'.page-visual,.tth-page-media,.tth-local-figure','sp-figure');
 }
 const queue=()=>{if(!pending){pending=true;requestAnimationFrame(mount)}};
 const boot=()=>{new MutationObserver(queue).observe(document.documentElement,{childList:true,subtree:true});addEventListener('hashchange',queue);addEventListener('popstate',queue);queue()};
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();

/* Keep photo frames, card frames and actions aligned by content type. Not used outside specialty sites. */
(()=>{
 'use strict';
 const brands=new Set(['tri','chau','thao','phuc','tam','tth']);
 const kinds=[
  ['doctor','.doctor-profile-grid,.np-roster-grid,.un-topics:has(> .tth-doctor-with-photo)'],
  ['package','.pkg-final-grid'],
  ['story','.hn-grid,.ttjournal-grid,.tth-read-grid'],
  ['program','.hc-program-grid'],
  ['service','.unified-clinical-grid,.un-topics:not(:has(> .tth-doctor-with-photo)),.ttas-grid,.tax-directory-grid'],
  ['facility','.loc-grid'],
  ['gallery','.media-gallery,.el-gallery-grid']
 ];
 let pending=false;
 const cardSelector='article,a,.el-card,.hc-program-card,.loc-card,.doctor-profile-card';
 function mark(){
   pending=false;
   const b=document.body,root=document.querySelector('#app');
   if(!b||!root)return;
   if(typeof active==='undefined'||!brands.has(active)){delete b.dataset.specialtyThumbs;delete b.dataset.specialtyThumbRoute;return;}
   b.dataset.specialtyThumbs=active;
   b.dataset.specialtyThumbRoute=(typeof currentHash==='string'?currentHash:location.hash).replace(/^#/,'');
   for(const [kind,sel] of kinds)for(const g of root.querySelectorAll(sel)){
     const all=[...g.children].filter(c=>c.matches(cardSelector));if(!all.length)continue;
     const cards=all.map(c=>{
       const f=c.querySelector(':scope > .tth-doctor-portrait-slot,:scope > .np-roster-photo,:scope > .hc-program-media,:scope > figure,:scope > picture,:scope > .loc-photo,:scope > .ttas-photo,:scope > img');
       const im=f&&(f.matches('img')?f:f.querySelector('img'));
       return [c,f,im];
     });
     if(!cards.every(x=>x[2]))continue; // Mixed icon/photo grids preserve their own independent templates.
     g.dataset.siteThumbGroup=kind;
     if(g.style.getPropertyValue('grid-template-rows')!=='none')g.style.setProperty('grid-template-rows','none','important');
     if(g.style.getPropertyValue('grid-auto-rows')!=='1fr')g.style.setProperty('grid-auto-rows','1fr','important');
     for(const [c,f,im] of cards){
       if(kind==='doctor'&&g.classList.contains('qc-card-balanced')&&c.style.getPropertyValue('grid-column')!=='auto')c.style.setProperty('grid-column','auto','important');
       c.classList.add('site-thumb-card');f.classList.add('site-thumb-frame');im.classList.add('site-thumb-img');
       const ratio=kind==='doctor'?'4 / 3':'16 / 9';
       if(im.style.getPropertyValue('aspect-ratio')!==ratio)im.style.setProperty('aspect-ratio',ratio,'important');
       if(im.style.getPropertyValue('height')!=='auto')im.style.setProperty('height','auto','important');
     }
   }
   const r=typeof currentHash==='string'?currentHash:location.hash;
   if(/^#med-doctor-\d+$/.test(r))for(const p of root.querySelectorAll('.doctor-profile-lead,.np-profile-lead,.ttinside-profile-top')){
      const i=p.querySelector('figure img,.np-roster-photo img');if(!i)continue;
      p.classList.add('site-profile-lead');
      i.classList.add('site-profile-img');
      i.parentElement.classList.add('site-profile-frame');
   }
 }
 const q=()=>{if(!pending){pending=true;requestAnimationFrame(mark)}};
 const boot=()=>{new MutationObserver(q).observe(document.documentElement,{childList:true,subtree:true});addEventListener('hashchange',q);addEventListener('popstate',q);q()};
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();

/* Supplemental editorial review blocks exclusively for the 23 published Sống khỏe preview routes. */
(()=>{
 'use strict';
 const ref=(name,url,vi,en)=>({name,url,vi,en});
 const link=(key,vi,en)=>({key,vi,en});
 const NHS=(path,vi,en)=>ref('NHS','https://www.nhs.uk/'+path,vi,en);
 const ASPS=(path,vi,en)=>ref('American Society of Plastic Surgeons','https://www.plasticsurgery.org/'+path,vi,en);
 const nhsAbscess=NHS('conditions/dental-abscess/','Áp-xe răng và dấu hiệu cần xử trí khẩn','Dental abscess and urgent warning signs');
 const paedTeeth=NHS('live-well/healthy-teeth-and-gums/taking-care-of-childrens-teeth/','Chăm sóc răng trẻ em theo độ tuổi','Looking after children’s teeth');
 const gums=link('med-service-0','Khám răng và nha chu','Dental and periodontal examination');
 const eye=link('med-service-1','Khám mắt toàn diện','Comprehensive eye examination');
 const allergy=link('med-service-2','Khám mũi xoang','Nasal and sinus assessment');
 const ortho=link('med-service-100','Niềng răng – chỉnh nha','Orthodontics');
 const giang=link('med-doctor-2','Hồ sơ ThS.BS. Hoàng Lệ Giang · Chỉnh nha','Profile: Dr Hoang Le Giang · Orthodontics');
 const derm=link('med-service-1','Tư vấn chăm sóc da','Skin-care consultation');
 const realSites=new Set(['phuc','tth']);
 const data={
 tri:[
  [ref('WHO','https://www.who.int/news-room/fact-sheets/detail/influenza-(seasonal)','Cúm mùa: biểu hiện và phòng ngừa','Seasonal influenza'),link('clinical-3','Tai Mũi Họng trẻ em','Paediatric ENT')],
  [ref('American Academy of Pediatrics','https://www.healthychildren.org/English/health-issues/conditions/ear-nose-throat/Pages/The-Difference-Between-Sinusitis-and-a-Cold.aspx','Phân biệt cảm lạnh và viêm xoang ở trẻ','Cold versus sinusitis in children'),allergy],
  [NHS('conditions/tinnitus/','Ù tai và khi nào cần khám','Tinnitus and when to get help'),link('med-service-1','Đo thính lực','Hearing test')],
  [ref('NIDCD','https://www.nidcd.nih.gov/health/taking-care-your-voice','Chăm sóc giọng nói','Taking care of your voice'),link('med-service-0','Nội soi Tai Mũi Họng','ENT endoscopy')]],
 chau:[
  [NHS('conditions/dry-eyes/','Khô mắt: yếu tố môi trường và chăm sóc','Dry eyes: environmental triggers and care'),link('clinical-2','Bề mặt nhãn cầu và khô mắt','Ocular surface and dry eye')],
  [NHS('tests-and-treatments/eye-tests-in-children/','Kiểm tra thị lực ở trẻ','Eye tests for children'),link('clinical-1','Thị lực trẻ em','Children’s eye care')],
  [NHS('symptoms/red-eye/','Đỏ mắt và các dấu hiệu cần khám khẩn','Red eye and urgent signs'),eye],
  [NHS('conditions/vision-loss/','Thay đổi thị lực và mất thị lực','Vision changes and vision loss'),eye,null,['Thị lực giảm đột ngột cần được đánh giá khẩn. Nếu đột ngột không nhìn thấy hoặc đau mắt dữ dội, đến khoa cấp cứu ngay; không chờ lịch khám thường.','Sudden vision changes need urgent assessment. For sudden loss of vision or severe eye pain, go to an emergency department; do not wait for a routine appointment.']]],
 thao:[
  [ref('American Dental Association','https://www.mouthhealthy.org/all-topics-a-z/sensitive-teeth','Răng nhạy cảm và những nguyên nhân có thể gặp','Sensitive teeth and possible causes'),gums],
  [NHS('conditions/gum-disease/','Bệnh lợi và dấu hiệu chảy máu lợi','Gum disease and bleeding gums'),gums],
  [paedTeeth,link('clinical-6','Răng trẻ em','Children’s dentistry')],
  [nhsAbscess,gums,null,['Đau răng kèm sưng mặt cần được nha sĩ đánh giá sớm. Nếu khó thở, khó nuốt hoặc sưng nhiều trong miệng, đến khoa cấp cứu ngay.','Tooth pain with facial swelling needs prompt dental assessment. If it is difficult to breathe or swallow, or there is extensive swelling inside the mouth, go to an emergency department.']]],
 phuc:[
  [NHS('conditions/insomnia/','Mất ngủ: biểu hiện và thời điểm cần trao đổi với bác sĩ','Insomnia and when to seek care'),link('med-service-101','Khoa Nội tổng hợp','General internal medicine'),link('med-doctor-0','Hồ sơ ThS.BS. Nguyễn Văn Bảo · Nội tổng hợp','Profile: Dr Nguyen Van Bao · Internal medicine')],
  [NHS('symptoms/neck-pain-and-stiff-neck/','Đau và cứng cổ','Neck pain and stiffness'),link('med-service-103','Khoa Cơ Xương Khớp','Musculoskeletal care')],
  [NHS('conditions/stroke/recovery/','Hồi phục và phục hồi chức năng sau đột quỵ','Stroke recovery and rehabilitation'),link('med-service-104','Khoa Phục hồi chức năng sau đột quỵ','Stroke rehabilitation')]],
 tam:[
  [ref('American Academy of Dermatology','https://www.aad.org/public/everyday-care/skin-care-basics/dry/dermatologists-tips-relieve-dry-skin','Chăm sóc da khô','Relieving dry skin'),derm],
  [NHS('tests-and-treatments/cosmetic-procedures/advice/choosing-who-will-do-your-procedure/','Câu hỏi nên đặt trước thủ thuật thẩm mỹ','Questions to ask before a cosmetic procedure'),link('med-service-0','Khám và tư vấn thẩm mỹ','Aesthetic consultation')],
  [ref('Cambridge University Hospitals, NHS','https://www.cuh.nhs.uk/patient-information/caring-for-your-surgical-wound/','Theo dõi vết mổ và dấu hiệu nhiễm trùng','Caring for a surgical wound and signs of infection'),link('clinical-7','Theo dõi sau thủ thuật','Post-procedure care')],
  [ref('American Academy of Dermatology','https://www.aad.org/media/stats-sunscreen','Bảo vệ da khỏi tia UV và dùng kem chống nắng','Sun protection and sunscreen'),derm]],
 tth:[
  [ref('American Association of Orthodontists','https://aaoinfo.org/press-room/orthodontists-respond-to-frequently-asked-questions-from-adults-considering-treatment/','Câu hỏi của người trưởng thành về chỉnh nha','Adult orthodontics: common questions'),ortho,giang],
  [ref('American Association of Orthodontists','https://aaoinfo.org/whats-trending/clear-aligner-therapy/','Niềng răng trong suốt và những điểm cần trao đổi','Clear aligners: points to discuss'),ortho,giang],
  [ref('American Dental Association','https://www.ada.org/resources/ada-library/oral-health-topics/silver-diamine-fluoride','Thông tin chuyên môn về silver diamine fluoride','Clinical background on silver diamine fluoride'),link('med-service-103','Răng trẻ em','Children’s dentistry')],
  [ASPS('x26627','Tư vấn và chuẩn bị trước phẫu thuật mí mắt','Consultation and preparation for eyelid surgery'),link('med-service-107','Thẩm mỹ mắt','Eyelid aesthetics')]
 ]};
 const S=(tag,t)=>{const n=document.createElement(tag);n.textContent=t;return n};
 const keyPattern=/^health-article-(\d+)$/;
 let pending=false;
 const matches=()=>{const id=typeof active==='string'?active:'',k=(typeof currentHash==='string'?currentHash:location.hash).slice(1);
   const m=keyPattern.exec(k),i=m?+m[1]:id==='tth'&&k==='tt-health-eyes'?3:-1;
   return {id,k,i,rec:data[id]?.[i]};
 };
 const endLink=(l,en)=>{
   const a=S('a',en?l.en:l.vi);a.href='#'+l.key;return a;
 };
 function apply(){
   pending=false;
   const {id,k,rec}=matches(),root=document.querySelector('#app');
   if(!root||!rec)return;
   const en=document.documentElement.lang==='en';
   const main=root.querySelector('.pagebody > main')||root.querySelector('.pagebody')||root.querySelector('main')||root;
   const mark=id+':'+k+':'+(en?'en':'vi');
   const old=main.querySelector('.sp-article-editorial');
   if(old?.dataset.editorialArticle===mark)return;
   if(old)old.remove();
   main.querySelector('.sp-article-urgent-top')?.remove();
   const [source,service,clinician,urgent]=rec;
   const panel=document.createElement('section');panel.className='sp-article-editorial';panel.dataset.editorialArticle=mark;
   panel.setAttribute('aria-label',en?'Related care and references':'Chuyên môn liên quan và nguồn tham khảo');
   const title=S('h2',en?'Related care and references':'Chuyên môn liên quan và nguồn tham khảo');
   const links=document.createElement('ul'); links.className='sp-article-editorial-links';
   for(const l of [service,clinician].filter(Boolean)){const li=document.createElement('li');li.append(endLink(l,en));links.append(li)}
   if(!urgent){
    const li=document.createElement('li');
    li.append(endLink(realSites.has(id)?link('med-book','Liên hệ để được tư vấn lịch khám','Contact the hospital for appointment information'):link('med-book','Xem quy trình đặt lịch mô phỏng','View the appointment demo'),en));links.append(li);
   }
   const reference=document.createElement('div');reference.className='sp-article-editorial-reference';
   const sourceAnchor=S('a',source.name+' · '+(en?source.en:source.vi));sourceAnchor.href=source.url;sourceAnchor.target='_blank';sourceAnchor.rel='noopener noreferrer';
   reference.append(S('h3',en?'Reference':'Tài liệu tham khảo'),sourceAnchor);
   reference.append(S('p',en?'Reference checked; clinical review for official publication is pending.':'Đã đối chiếu tài liệu tham khảo. Nội dung chờ duyệt y khoa trước khi dùng trên website chính thức.'));
   panel.append(title);
   if(urgent){
    const alert=S('p',urgent[en?1:0]);alert.className='sp-article-urgent';panel.append(alert);
    const top=main.querySelector('h1,h2,p');
    if(top&&!main.querySelector('.sp-article-urgent-top')){
      const n=S('p',urgent[en?1:0]);n.className='sp-article-urgent sp-article-urgent-top';top.insertAdjacentElement('afterend',n);
    }
    for(const a of main.querySelectorAll('a[href*="page=med-book"],a[href="#med-book"]')){
     if(a.textContent.toLowerCase().includes('mô phỏng')||a.textContent.toLowerCase().includes('appointment demo'))a.hidden=true;
    }
   }
   panel.append(links,reference);main.append(panel);
 }
 function queue(){if(!pending){pending=true;requestAnimationFrame(apply)}}
 function boot(){new MutationObserver(queue).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['lang']});addEventListener('hashchange',queue);queue()}
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
