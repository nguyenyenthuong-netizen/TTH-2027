/* Same information hierarchy, with each site's own content and identifiers. */
((sites)=>{
 const units={
  tri:{theme:'#21683e',light:'#eef5f0',pair:[['med-service-0','Khám tai và thính lực','Ear and hearing assessment','Tìm hiểu kiểm tra tai, đo thính lực và nội soi khi phù hợp.','Ask about ear exams, hearing assessments and endoscopy when appropriate.'],['med-service-2','Khám mũi xoang','Nasal and sinus assessment','Trao đổi triệu chứng, hướng đánh giá và bước tiếp theo với bác sĩ.','Discuss symptoms, assessment and next steps with a clinician.']]},
  chau:{theme:'#1f5596',light:'#f0f6fb',pair:[['med-service-1','Khám mắt toàn diện','Comprehensive eye examination','Đánh giá tình trạng mắt và trao đổi các hạng mục thăm khám.','Review eye health and discuss the appropriate examinations.'],['med-service-0','Kiểm tra khúc xạ','Refraction assessment','Đánh giá thị lực và trao đổi phương án chăm sóc mắt.','Assess vision and discuss eye care options.']]},
  thao:{theme:'#505963',light:'#f3f5f6',pair:[['med-service-0','Kiểm tra sức khỏe răng miệng','Oral health assessment','Trao đổi tình trạng răng, nướu và nhu cầu điều trị.','Discuss dental and gum health and any care needs.'],['med-service-2','Khám và tư vấn chỉnh nha','Orthodontic assessment','Kiểm tra tình trạng răng và trao đổi bước đánh giá khớp cắn.','Discuss tooth alignment and how the bite may be assessed.']]},
  phuc:{theme:'#785500',light:'#fbf5e8',pair:[['med-service-0','Khám Y học cổ truyền','Traditional medicine consultation','Trao đổi tình trạng sức khỏe và lựa chọn chăm sóc phù hợp.','Discuss your health and appropriate care options.'],['med-service-1','Đánh giá phục hồi chức năng','Rehabilitation assessment','Trao đổi khả năng vận động, mục tiêu phục hồi và bước theo dõi.','Discuss mobility, rehabilitation goals and follow-up.']]},
  tam:{theme:'#a12634',light:'#fcf1f2',pair:[['med-service-0','Khám và tư vấn thẩm mỹ','Aesthetic consultation','Trao đổi nhu cầu và các bước đánh giá trước khi quyết định.','Discuss your goals and the assessment process before deciding.'],['med-service-1','Tư vấn chăm sóc da','Skin care consultation','Trao đổi tình trạng da và hướng chăm sóc phù hợp.','Discuss skin concerns and appropriate care options.']]}
 };
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const bi=(v,e)=>'<span class="tth-official-bi" lang="vi">'+esc(v)+'</span><span class="tth-official-bi" lang="en">'+esc(e||v)+'</span>';
 const link=(k,v,e,cls='rt-link')=>'<a class="'+cls+'" href="#'+esc(k)+'">'+bi(v,e)+'</a>';
 const hdr=(v,e,extra='')=>'<header class="rt-head"><h2>'+bi(v,e)+'</h2>'+extra+'</header>';
 const tabs=[
  [['Công nghệ & thiết bị','Technology & equipment'],['Thiết bị và kỹ thuật','Equipment and procedures'],[['med-equipment','Công nghệ và thiết bị','Technology and equipment'],['med-case','Hành trình điều trị','Care journey']]],
  [['Chất lượng & an toàn','Quality & safety'],['Chất lượng chăm sóc','Quality of care'],[['med-quality','Chất lượng và an toàn','Quality and safety'],['med-outcomes','Kết quả chuyên môn','Clinical outcomes']]],
  [['Đào tạo & hợp tác','Training & partnerships'],['Phát triển chuyên môn','Professional development'],[['med-research','Nghiên cứu và đào tạo','Research and training'],['med-cooperation','Hợp tác chuyên môn','Clinical partnerships']]]
 ];
 function picture(src,alt='Ảnh minh họa / Illustrative image'){
   return src?'<img src="'+esc(src)+'" alt="'+esc(alt)+'" width="720" height="405">':'';
 }
 for(const [id,u] of Object.entries(units)){
  const d=sites[id];if(!d)continue;
  const r=document.createElement('template');r.innerHTML=d.body;
  const at=k=>r.content.querySelector('template[id="tpl-'+k+'"]');
  const home=at('home')?.content;if(!home)continue;
  const cap=home.querySelector('.unified-clinical-grid')?.closest('section');
  const capPhoto=id==='phuc'?'./hospital-media/phuc-fac.webp':home.querySelector('.sp26-feature-photo img')?.getAttribute('src');
  const highlights={
 tri:[[['Thăm khám tai','Đánh giá thính lực'],['Ear examination','Hearing assessment']],[['Thăm khám mũi xoang','Tư vấn hướng đánh giá'],['Nasal and sinus examination','Discuss next steps']]],
 chau:[[['Thăm khám mắt','Đánh giá tình trạng mắt'],['Eye examination','Review eye health']],[['Kiểm tra thị lực','Đánh giá khúc xạ'],['Check visual acuity','Refraction assessment']]],
 thao:[[['Kiểm tra răng','Đánh giá tình trạng nướu'],['Dental check','Gum assessment']],[['Kiểm tra tình trạng răng','Tư vấn đánh giá khớp cắn'],['Dental assessment','Discuss bite assessment']]],
 phuc:[[['Thăm khám Y học cổ truyền','Tư vấn hướng chăm sóc'],['Traditional medicine consultation','Discuss care options']],[['Đánh giá khả năng vận động','Trao đổi mục tiêu phục hồi'],['Mobility assessment','Discuss rehabilitation goals']]],
 tam:[[['Trao đổi nhu cầu thẩm mỹ','Tư vấn bước thăm khám'],['Discuss aesthetic goals','Discuss assessment steps']],[['Đánh giá tình trạng da','Tư vấn chăm sóc da'],['Skin assessment','Skin care consultation']]]
 };
 const tone='data-rt-brand="'+id+'" style="--rt-accent:'+u.theme+';--rt-brand-tint:'+u.light+'"';
  const node=x=>document.createRange().createContextualFragment(x);
  if(cap&&capPhoto){
   const tb=tabs.map((t,i)=>'<button class="rt-tab" type="button" role="tab" id="rt-tab-'+id+'-'+i+'" aria-controls="rt-panel-'+id+'-'+i+'" aria-selected="'+(!i)+'" tabindex="'+(i?-1:0)+'"><span aria-hidden="true">0'+(i+1)+'</span>'+bi(...t[0])+'</button>').join('');
   const panels=tabs.map((t,i)=>{
    const ls=t[2].filter(x=>at(x[0]));
    return '<div id="rt-panel-'+id+'-'+i+'" class="rt-panel" role="tabpanel" aria-labelledby="rt-tab-'+id+'-'+i+'"'+(i?' hidden':'')+'><h3>'+bi(...t[1])+'</h3><div class="rt-panel-links">'+(ls.length?ls.map(x=>link(...x)).join(''):link('med-proof','Xem hồ sơ chuyên môn','Clinical capabilities'))+'</div></div>';
   }).join('');
   cap.replaceWith(node('<section class="rt-section rt-cap" '+tone+'><div class="rt-wrap">'+hdr('Năng lực y khoa','Clinical capabilities',link('med-proof','Xem toàn bộ năng lực','Explore clinical capabilities','rt-more'))+'<div class="rt-split"><figure class="rt-feature">'+picture(capPhoto,id==='phuc'?'Mặt tiền Bệnh viện Y học cổ truyền Nguyên Phúc':undefined)+'</figure><div class="rt-brief"><div class="rt-tabs" role="tablist" aria-label="Năng lực y khoa">'+tb+'</div>'+panels+'</div></div></div></section>'));
  }
  const read=[...home.querySelectorAll('section')].find(x=>x.querySelector('.hn-grid,.tth-read-grid')&&x.querySelector('a[href^="#health-article-"]'));
  const originals=new Map();
  const reg=window.tthEditorialPreview?.[id];
  if(reg)for(const [k,v] of Object.entries(reg)){
   if(at(k))originals.set(k,[v.title[0],v.title[1],'./hospital-media/'+v.image+'-editorial.webp',v.alt?.[0]]);
  }
  for(const section of [at('news')?.content,read])for(const a of (section?.querySelectorAll('a[href^="#health-article-"]')??[])){
    const k=a.getAttribute('href').slice(1);
    const title=a.querySelector('h3,.hn-title,.tth-local-title')?.textContent?.trim();
    const img=a.querySelector('img');
    if(!originals.has(k)&&at(k)&&title&&img)originals.set(k,[title,'',img.getAttribute('src'),img.alt]);
  }
  if(read&&originals.size){
   const cards=[...originals].slice(0,4).map(([k,[v,e,src,alt]])=>'<article class="rt-reading"><a class="rt-read-photo" href="#'+esc(k)+'" tabindex="-1" aria-hidden="true">'+picture(src,alt)+'</a><div class="rt-read-body"><h3>'+(e?bi(v,e):esc(v))+'</h3>'+link(k,'Đọc bài','Read article')+'</div></article>').join('');
   read.replaceWith(node('<section class="rt-section rt-journal" '+tone+'><div class="rt-wrap">'+hdr('Kiến thức sức khỏe','Health information',link('news','Xem tất cả bài viết','Browse health articles','rt-more'))+'<div class="rt-articles" style="--rt-count:'+Math.min(originals.size,4)+'">'+cards+'</div></div></section>'));
  }
  const pkg=home.querySelector('.sp-pkg-home')?.closest('section');
  const page=at('med-packages');
  const pics=[...(pkg?.querySelectorAll('.sp-pkg-thumb img')??[])].map(x=>x.getAttribute('src'));
  if(pkg&&page&&pics.length>=2){
   const phucChecks=id==='phuc';
   if(!phucChecks)((window.tthMigrationTitles??={})[id]??={})['med-packages']=['Tư vấn gói khám và sàng lọc','Check-up and screening enquiries'];
   const checkups=[
    ['care-checkup-person','Khám sức khỏe cá nhân','Individual health check','Kiểm tra sức khỏe chủ động','Preventive health check','./hospital-media/np-consult.webp'],
    ['care-checkup-business','Khám sức khỏe doanh nghiệp','Corporate health checks','Tổ chức khám theo nhu cầu và số lượng nhân viên','Plan a group check by needs and headcount','./hospital-media/phuc-fac.webp'],
   ];
   const slides=phucChecks?checkups.map(([k,v,e,p,pe,img])=>
    '<article class="rt-package"><figure>'+picture(img)+'</figure><div class="rt-package-body"><h3>'+bi(v,e)+'</h3><p>'+bi(p,pe)+'</p><div class="rt-package-facts"><span class="rt-duration">'+bi('Thời gian xác nhận khi hẹn','Confirm timing when arranging the visit')+'</span><strong>'+bi('Nhận báo giá theo hạng mục','Request an itemised quotation')+'</strong></div>'+link(k,'Xem thông tin và hỏi giá','See details and ask fees')+'</div></article>'
   ).join(''):u.pair.map(([k,v,e,intro,introEn],i)=>{
    const traditional=id==='phuc'&&i===0;
    const dest=traditional?(at('care-clinical-assessment')?'care-clinical-assessment':'treatment'):(at(k)?k:'treatment'),guide=id==='phuc'?'med-book':'guide';
    return '<article class="rt-package"><figure>'+picture(pics[i])+'</figure><div class="rt-package-body"><span class="rt-label">'+bi('Khám và tư vấn','Consultations')+'</span><h3>'+bi(v,e)+'</h3><ul class="rt-package-includes">'+highlights[id][i][0].map((x,j)=>'<li>'+bi(x,highlights[id][i][1][j])+'</li>').join('')+'</ul><div class="rt-package-facts"><span class="rt-duration">'+bi('Thời lượng theo hạng mục','Duration varies by service')+'</span><strong>'+bi('Liên hệ để biết chi phí','Contact the hospital for fees')+'</strong></div><details><summary>'+bi('Xem chi tiết','View details')+'</summary><p>'+bi(intro,introEn)+'</p>'+link(dest,traditional?'Xem nhóm khám và chăm sóc':'Xem dịch vụ',traditional?'Explore assessment and care':'Explore service')+' '+link(guide,id==='phuc'?'Liên hệ bệnh viện':'Hướng dẫn đến khám',id==='phuc'?'Contact the hospital':'Visit guide')+'</details></div></article>';
   }).join('');
   const view=(main)=>'<section id="'+(main?'rt-home-packages-'+id:'rt-package-page-'+id)+'" '+(main?'data-rt-slider-host ':'')+'class="rt-section rt-packages rt-checkups" '+tone+'><div class="rt-wrap">'+hdr(phucChecks?'Gói khám sức khỏe':(main?'Tư vấn gói khám và sàng lọc':'Các lựa chọn tư vấn'),phucChecks?'Health check-ups':(main?'Check-up and screening enquiries':'Consultation options'),main?link('med-packages','Xem tất cả','View all','rt-more'):'')+'<div class="rt-package-grid">'+slides+'</div>'+(phucChecks&&!main?'<nav class="rt-panel-links" aria-label="Dịch vụ khác">'+link('care-clinical-assessment','Khám và chăm sóc','Assessment and care')+' '+link('med-service-1','Phục hồi chức năng','Rehabilitation')+'</nav>':'')+'</div></section>';
   pkg.replaceWith(node(view(true)));page.innerHTML=view(false);
  }
  d.body=r.innerHTML;
 }
})(DATA);

/* One photo-led clinical capacity section; move the actual legacy details inside its tabs. */
((sites)=>{
 const lanes=[
  {'med-equipment':'Explore equipment and procedures that support diagnosis and treatment.','med-case':'Explore the care journey and health follow-up.'},
  {'med-quality':'Care pathways, quality management and patient safety.','med-outcomes':'Information and methods for evaluating care outcomes.'},
  {'med-research':'Continuing professional development.','med-cooperation':'Connections with clinical specialists and partner units.'}
 ];
 for(const id of ['tri','chau','thao','phuc','tam','tth']){
  const d=sites[id];if(!d)continue;
  const doc=document.createElement('template');doc.innerHTML=d.body;
  const home=doc.content.querySelector('template[id="tpl-home"]')?.content;if(!home)continue;
  const primary=home.querySelector('.rt-cap');if(!primary)continue;
  const panels=[...primary.querySelectorAll('.rt-panel')];
  const duplicate=[...new Set([...home.querySelectorAll('.unified-clinical-grid')].map(g=>g.closest('section.un-section')).filter(s=>s&&!s.contains(primary)&&s.querySelector('.un-head a[href="#med-proof"]')))];
  if(!duplicate.length||panels.length!==lanes.length)continue;
  const entries=new Map();
  for(const sec of duplicate)for(const card of sec.querySelectorAll('.unified-clinical-grid > .unified-clinical-card')){
   const key=card.querySelector('h3 a[href^="#"]')?.getAttribute('href')?.slice(1);
   if(key&&!entries.has(key))entries.set(key,card);
  }
  if(entries.size!==6||!lanes.every(group=>Object.keys(group).every(k=>entries.has(k)&&doc.content.querySelector('template[id="tpl-'+k+'"]'))))continue;
  const bi=(v,e)=>{const f=document.createDocumentFragment();for(const [lang,label] of [['vi',v],['en',e]]){const span=document.createElement('span');span.className='tth-official-bi';span.lang=lang;span.textContent=label;f.append(span)}return f};
  for(const [index,group] of lanes.entries()){
   const panel=panels[index], links=panel.querySelector('.rt-panel-links'); if(!links)continue;
   for(const [key,copy] of Object.entries(group)){
    const source=entries.get(key),src=source.querySelector('h3 a');
    const old=links.querySelector('a[href="#'+key+'"]');
    const a=old||document.createElement('a');a.href='#'+key;a.className='rt-link rt-cap-topic';
    const icon=source.querySelector('svg.unified-symbol')?.cloneNode(true);
    if(icon){icon.setAttribute('focusable','false');icon.setAttribute('aria-hidden','true');}
    const body=document.createElement('span');body.className='rt-cap-topic-copy';
    const title=document.createElement('strong');title.className='rt-cap-topic-title';
    if(old)title.append(...old.childNodes);else title.textContent=src.textContent;
    const detail=document.createElement('span');detail.className='rt-cap-topic-summary';
    detail.append(bi(source.querySelector(':scope > p')?.textContent?.trim()||'',copy));
    body.append(title,detail);a.replaceChildren(...(icon?[icon]:[]),body);
    if(!old)links.append(a);
   }
  }
  if([...entries.keys()].every(k=>primary.querySelector('.rt-cap-topic[href="#'+k+'"]'))){
    for(const sec of duplicate)sec.remove();
    primary.dataset.rtCapConsolidated='true';d.body=doc.innerHTML;
  }
 }
})(DATA);

/* Homepage clinical cards: real landscape file per topic where created;
   already-approved editorial illustrations are contextual, not facility photos. */
((sites)=>{
 const files=(...x)=>x.map(n=>'./hospital-media/'+n+'.webp');
 const map={
  tri:files(...Array.from({length:8},(_,i)=>'topic-tri-'+i)),
  chau:files(...Array.from({length:8},(_,i)=>'topic-chau-'+i)),
  thao:['./hospital-media/tt-dental-general.webp','@@PHOTO7@@','@@PHOTO128@@',...files('tt-dental-ortho','tt-dental-restoration','tt-dental-implant','tt-dental-kids','tt-dental-consult')],
  phuc:['./hospital-media/np-neck-editorial.webp','./hospital-media/np-rehab-editorial.webp','./hospital-media/np-rehab.webp','@@PHOTO105@@','@@PHOTO105@@','./hospital-media/np-rehab-editorial.webp','@@PHOTO156@@','@@PHOTO155@@'],
  tam:[...files('tt-consult','tt-skin'),'@@PHOTO136@@',...files('tt-home-two-clinical','tt-eyes','tt-nose','tt-body'),'@@PHOTO143@@'],
  tth:files('tt-dental-general','tt-dental-consult','tt-dental-ortho','tt-dental-implant','tt-dental-consult','tt-nose','tt-skin','tt-consult')
 };
 for(const [id,images] of Object.entries(map)){
  const d=sites[id];if(!d)continue;
  const doc=document.createElement('template');doc.innerHTML=d.body;
  const home=doc.content.querySelector('template[id="tpl-home"]')?.content;if(!home)continue;
  for(const card of home.querySelectorAll('.un-topics > a.un-topic[href^="#clinical-"]')){
   const m=card.getAttribute('href').match(/^#clinical-(\d+)$/),url=m&&images[+m[1]];
   if(!url||card.querySelector('img,.un-topic-media'))continue;
   const media=document.createElement('span');media.className='un-topic-media';
   const img=document.createElement('img');img.src=url;img.alt='';img.width=384;img.height=216;img.loading='lazy';img.decoding='async';
   const credit=document.createElement('span');credit.className='un-topic-credit';
   for(const [lang,label] of [['vi','Ảnh minh họa AI'],['en','AI illustration']]){const mark=document.createElement('span');mark.className='tth-official-bi';mark.lang=lang;mark.textContent=label;credit.append(mark)}
   media.append(img,credit);card.classList.add('un-topic-illustrated');card.dataset.qc92Curated='1';card.prepend(media);
  }
  d.body=doc.innerHTML;
 }
})(DATA);
