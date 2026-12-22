/* About source adapter - planned scope is not evidence of operating services. */
((sites)=>{
 const reg=window.tthPlannedFacilityRegistry;
 if(!reg?.brands)throw Error('About adapter requires canonical planned registry');
 const all=['bach','tri','chau','thao','tam','phuc','tth'];
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const bi=(vi,en)=>'<span class="tth-official-bi" lang="vi">'+esc(vi)+'</span><span class="tth-official-bi" lang="en">'+esc(en)+'</span>';
 const link=(r,v,e,cls='button outline')=>'<a class="'+cls+'" href="#'+esc(r)+'">'+bi(v,e)+'</a>';
 const scopes={
  bach:['Giới thiệu Nguyên Bách Healthcare','About Nguyen Bach Healthcare','Sức khỏe từ cội nguồn','Health from the roots','Danh mục dự án Nguyên Bách hiện xác định 10 cơ sở dự kiến, mỗi cơ sở gồm Răng Hàm Mặt, Mắt và Tai Mũi Họng. Có thể tra cứu phạm vi từng dự án theo địa phương và chuyên khoa.','The current Nguyen Bach project directory identifies 10 planned locations, each covering dentistry, ophthalmology and ENT. Explore project scopes by location and specialty.'],
  thao:['Giới thiệu Nguyên Thảo','About Nguyen Thao','Phạm vi chuyên khoa theo dự án','Specialties by project','Thanh Hóa dự kiến Răng Hàm Mặt và Tai Mũi Họng; Đông Hà dự kiến Răng Hàm Mặt, Tai Mũi Họng, Da liễu và Thẩm mỹ. Danh mục này giúp phân biệt chính xác từng địa điểm.','Thanh Hoa is planned for dentistry and ENT; Dong Ha is planned for dentistry, ENT, dermatology and aesthetic care. This directory distinguishes each project location.'],
  chau:['Giới thiệu Nguyên Châu','About Nguyen Chau','Chuyên khoa Mắt và Nội tiết theo dự án','Planned ophthalmology and endocrinology','Phạm vi dự án Nguyên Châu tại Đông Hà gồm Mắt và Nội tiết. Người xem có thể tìm hiểu từng nhóm chuyên khoa và thông tin dự án trong danh mục.','The Nguyen Chau project scope in Dong Ha includes ophthalmology and endocrinology. Explore each specialty and the project information in the directory.'],
  tri:['Giới thiệu Nguyên Trí','About Nguyen Tri','Tìm hiểu chăm sóc Tai Mũi Họng','Explore ENT care','Nội dung mẫu giới thiệu các nhóm nhu cầu về tai, mũi, họng và thính lực ở từng lứa tuổi. Phạm vi cơ sở và đội ngũ thực tế chưa được xác nhận.','Illustrative information on ear, nose, throat and hearing needs across ages. Actual facilities and clinicians have not been verified.'],
  tam:['Giới thiệu Nguyên Tâm','About Nguyen Tam','Tìm hiểu chăm sóc thẩm mỹ','Explore aesthetic care','Nội dung mẫu giới thiệu các nhóm nhu cầu tư vấn và chăm sóc thẩm mỹ. Phạm vi cơ sở, giấy phép và kỹ thuật thực tế cần được xác nhận trước khi công bố.','Illustrative information on aesthetic consultation and care. Facilities, licensing and actual treatment scope require verification before publication.']
 };
 const desc={
  dental:['Tìm hiểu dự phòng, sức khỏe răng miệng và các nhu cầu phục hồi ăn nhai.','Explore preventive oral care and restorative needs.'],
  ent:['Tìm hiểu các nhu cầu chăm sóc tai, mũi xoang, họng và thính lực.','Explore ear, sinus, throat and hearing care.'],
  eye:['Tìm hiểu kiểm tra thị lực và theo dõi sức khỏe đôi mắt.','Explore vision assessment and eye health monitoring.'],
  derm:['Tìm hiểu chăm sóc da và tư vấn các vấn đề da thường gặp.','Explore skin care and consultation for common skin concerns.'],
  aesthetic:['Tìm hiểu các nhóm nhu cầu tư vấn thẩm mỹ và chăm sóc phù hợp.','Explore aesthetic consultation and appropriate care.'],
  endocrine:['Tìm hiểu chăm sóc sức khỏe nội tiết, chuyển hóa và theo dõi định kỳ.','Explore endocrine and metabolic health and regular monitoring.']
 };
 const image=(src,alt,caption=true)=>src?'<figure class="about-source-photo"><img src="'+esc(src)+'" alt="'+esc(alt)+'" loading="lazy" decoding="async">'+(caption?'<figcaption>'+bi('Ảnh minh họa','Illustrative image')+'</figcaption>':'')+'</figure>':'';
 for(const id of all){
  const v=sites[id];if(!v?.body)throw Error('About brand missing '+id);
  const box=document.createElement('template');box.innerHTML=v.body;
  const tpl=k=>box.content.querySelector('template[id="tpl-'+k+'"]')?.content;
  const ab=tpl('about'),home=tpl('home');if(!ab||!home)throw Error('About template missing '+id);
  if(ab.querySelector('[data-about-content-adapter]'))continue;
  const mk=(html,cls)=>{const el=document.createElement('section');el.className=cls;el.innerHTML=html;return el};
  const sourcePhoto=(key)=>{
    const a=tpl(key);return [...(a?.querySelectorAll('img[src]')||[])].find(im=>im.getAttribute('src')&&!/doctor|portrait|bác sĩ/i.test(im.alt||''));
  };
  if(scopes[id]){
   const b=reg.brands[id],r=b.rows,keys=r.length?b.specialtyUnion:b.sampleScope;
   const [title,enTitle,kicker,enKicker,note,enNote]=scopes[id];
   const primary=sourcePhoto('home');if(!primary)throw Error('About hero photo missing '+id);
   // Replace outdated lead only, retaining useful original clinical examples and evidence sections below.
   if(id==='bach'&&ab.firstElementChild?.matches('.med-wrap'))ab.firstElementChild.remove();
   else {const lead=ab.firstElementChild;if(lead?.tagName==='H2'&&lead.nextElementSibling?.tagName==='P'){lead.nextElementSibling.remove();lead.remove();}}
   const intro=mk('<div class="about-intro-grid"><div class="about-intro-copy"><p class="about-kicker">'+bi(kicker,enKicker)+'</p><h2>'+bi(title,enTitle)+'</h2><p>'+bi(note,enNote)+'</p></div>'+image(primary.getAttribute('src'),primary.alt||title)+'<div class="about-intro-footer"><div class="about-intro-actions">'+link('services','Danh mục chuyên khoa','Specialty directory')+link('facilities',r.length?'Danh mục dự án cơ sở':'Thông tin cơ sở minh họa',r.length?'Project locations':'Illustrative locations')+'</div><p class="about-scope-note">'+bi(r.length?'Thông tin dự kiến; chưa phải danh mục hoạt động và dịch vụ tiếp nhận.':'Mẫu giao diện; thông tin thực tế chưa xác nhận.',r.length?'Planned information; not an operating service or booking directory.':'Interface sample; actual information is not verified.')+'</p></div></div>','about-brand-intro');
   intro.dataset.aboutContentAdapter=id;ab.prepend(intro);
   // Use registry's own scope cards, images and routes, not invented independent specialty entries.
   const cards=keys.map(k=>{
    const ref=r.find(row=>row.specialties.includes(k));
    const care=ref?tpl(ref.route)?.querySelector('[data-project-care-card="'+k+'"]'):null;
    const photo=care?.querySelector('img[src]')||ab.querySelector('.qc124p-block img[src]')||primary;
    const route=r.length?'project-specialty-'+id+'-'+k:'services';
    if(!tpl(route))throw Error('About scope target missing '+id+' '+k);
    return '<article class="about-scope-card" data-about-scope="'+esc(k)+'">'+image(photo.getAttribute('src'),reg.specialties[k].vi+' – ảnh minh họa')+'<div><h3>'+bi(reg.specialties[k].vi,reg.specialties[k].en)+'</h3><p>'+bi(...desc[k])+'</p>'+link(route,r.length?'Xem phạm vi dự án':'Tìm hiểu nhóm chuyên môn',r.length?'View project scope':'Explore the specialty')+'</div></article>';
   }).join('');
   const scope=mk('<h2>'+bi(r.length?'Chuyên khoa theo phạm vi dự án':'Định hướng chuyên môn minh họa',r.length?'Specialties in project scope':'Illustrative specialty model')+'</h2><div class="about-scope-grid">'+cards+'</div>','about-scope-section');
   intro.after(scope);
   if(!ab.querySelector('.planned-network')){
    const cards=r.map(row=>'<article class="about-project-item"><h3>'+bi(row.vi,row.en)+'</h3><p>'+bi(row.specialties.map(k=>reg.specialties[k].vi).join(' • '),row.specialties.map(k=>reg.specialties[k].en).join(' • '))+'</p><p class="planned-state">'+bi('Dự kiến','Planned project')+'</p>'+link(row.route,'Xem dự án','View project')+'</article>').join('');
    const network=mk('<h2>'+bi(r.length?'Hệ thống dự án cơ sở':'Thông tin cơ sở minh họa',r.length?'Planned locations':'Illustrative locations')+'</h2>'+(r.length?'<div class="about-project-grid">'+cards+'</div>':'<p>'+bi('Chưa xác nhận danh sách cơ sở đang hoạt động.','Operating locations are not verified.')+'</p>')+link('facilities',r.length?'Xem toàn bộ danh mục dự án':'Xem danh mục cơ sở minh họa',r.length?'View project directory':'View illustrative locations'),'about-network-summary');
    scope.after(network);
   }else scope.after(ab.querySelector('.planned-network'));
   // Dental/eye detail examples are legitimate but not the full planned scope.
   if(id==='thao'||id==='chau'){
    const h=[...ab.children].find(x=>x.tagName==='H2'&&x.textContent.trim()==='Định hướng phục vụ');
    if(h)h.innerHTML=id==='thao'?bi('Tìm hiểu nhu cầu Răng Hàm Mặt','Explore dental care needs'):bi('Tìm hiểu nhu cầu chăm sóc mắt','Explore eye care needs');
   }
  }else{
   // Preserve official single-hospital content, only align its natural introduction hierarchy.
   const root=id==='tth'?ab.querySelector('.ttinside-general'):ab;
   const intro=root&&[...root.children].find(x=>x.matches('.med-wrap.tth-verified-brand-local')&&x.querySelector('h2')?.textContent.includes('Giới thiệu bệnh viện'));
   if(!intro)throw Error('Verified About hospital introduction missing '+id);
   root.prepend(intro);intro.dataset.aboutContentAdapter=id;
   if(id==='tth'){const first=intro.querySelector('h2')?.nextElementSibling;if(first?.tagName==='P'&&/2002|2012/.test(first.textContent)){first.innerHTML=bi('Bệnh viện Răng hàm mặt và Phẫu thuật tạo hình thẩm mỹ Thái Thượng Hoàng tại Nghệ An tập trung vào hai nhóm chuyên môn Răng Hàm Mặt và Phẫu thuật Tạo hình Thẩm mỹ.','Thai Thuong Hoang Hospital in Nghe An focuses on dentistry and aesthetic plastic surgery.');}}
   
   for(const im of ab.querySelectorAll('img[src]'))if(!im.alt.trim())im.alt=id==='tth'?'Ảnh tư liệu bệnh viện Thái Thượng Hoàng':'Ảnh tư liệu bệnh viện Nguyên Phúc';
  }
  // Keep each original capacity module; enrich the existing evidence link cards with matching source imagery where available.
  for(const section of ab.querySelectorAll('[data-about-hospital],[data-about-clinical]')){
   for(const article of section.querySelectorAll('.qc-detail-list article')){
    if(article.querySelector('img'))continue;
    const a=article.querySelector('a[href^="#"]'),r=a?.getAttribute('href').slice(1);
    if(!r||r==='doctors')continue; // avoid assigning a portrait to the capacity section or showing an unrelated individual.
    const im=sourcePhoto(r);
    if(im){const f=document.createElement('div');f.className='about-evidence-photo';f.innerHTML=image(im.getAttribute('src'),im.alt||'Ảnh minh họa nội dung năng lực');article.prepend(f);}
   }
  }
  if(ab.querySelectorAll('[data-about-hospital]').length!==1||ab.querySelectorAll('[data-about-clinical]').length!==1)throw Error('About capacity count '+id);
  v.body=box.innerHTML;
 }
})(DATA);

