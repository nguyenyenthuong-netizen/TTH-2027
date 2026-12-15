((sites)=>{
'use strict';
const d=sites.tth;if(!d)return;
const frag=document.createElement('template');frag.innerHTML=d.body;
const page=k=>frag.content.querySelector('template[id="tpl-'+k+'"]');
const home=page('home')?.content;const service=page('services'),treatment=page('treatment');
if(!home||!service||!treatment)return;
const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const bi=(v,e)=>'<span class="tth-official-bi" lang="vi">'+escape(v)+'</span><span class="tth-official-bi" lang="en">'+escape(e)+'</span>';
const a=(k,v,e,c='ttas-button')=>'<a class="'+c+'" href="#'+k+'">'+bi(v,e)+'</a>';
const tagline=(v,e)=>'<p class="ttas-kicker">'+bi(v,e)+'</p>';
const p=(v,e)=>'<p>'+bi(v,e)+'</p>';
const headline=(v,e,l='h2')=>'<'+l+'>'+bi(v,e)+'</'+l+'>';
const asset=n=>'./hospital-media/tt-'+n+'.webp';
const figure=(n)=>'<figure class="ttas-figure'+(n.startsWith("dental-")?" ttas-figure-wide":"")+'"><img alt="" loading="lazy" decoding="async" '+(n.startsWith("dental-")?"width=720 height=358":"width=584 height=438")+' src="'+asset(n)+'"><figcaption>'+bi('Ảnh minh họa tạo bằng AI, không phải ảnh khách hàng hoặc kết quả điều trị.','AI-generated illustration; not a patient photo or treatment result.')+'</figcaption></figure>';
const treatments=[
 ['eyes',107,'Thẩm mỹ mắt','Aesthetic eye surgery','Trao đổi nhu cầu về vùng mí mắt và những điều cần biết trước khi quyết định.','Discuss concerns about the eye area and questions to ask before deciding.'],
 ['nose',108,'Thẩm mỹ mũi','Aesthetic nose surgery','Thăm khám để trao đổi về dáng mũi, cấu trúc và lựa chọn phù hợp.','Discuss nasal shape, structure and suitable options at your consultation.'],
 ['breast',109,'Thẩm mỹ ngực','Aesthetic breast surgery','Tìm hiểu nội dung cần trao đổi về mục tiêu, sức khỏe và thời gian hồi phục.','Prepare to discuss your goals, health and recovery with the care team.'],
 ['body',111,'Tạo hình thành bụng','Abdominoplasty','Thăm khám để hiểu phạm vi can thiệp và cách chuẩn bị.','Understand the scope of treatment and preparation at your consultation.'],
 ['skin',117,'Chăm sóc da','Skin care','Trao đổi về tình trạng da và hướng chăm sóc phù hợp sau đánh giá.','Discuss your skin concerns and suitable care after an assessment.'],
];
const linkDetail=(id,v,e)=>a('med-service-'+id,v,e,'ttas-text');
const dentalTreatments=[
 ['dental-ortho',100,'Niềng răng – chỉnh nha','Orthodontics','Trao đổi về tình trạng khớp cắn và phương án chỉnh nha.','Discuss bite alignment and orthodontic options.'],
 ['dental-restoration',101,'Răng sứ thẩm mỹ','Cosmetic dental crowns','Tìm hiểu lựa chọn phục hình phù hợp sau thăm khám.','Explore restoration options after an examination.'],
 ['dental-implant',102,'Trồng răng Implant','Dental implants','Tìm hiểu các bước thăm khám và chuẩn bị phục hồi răng mất.','Explore assessment and preparation for replacing a missing tooth.'],
 ['dental-kids',103,'Răng trẻ em','Paediatric dentistry','Chuẩn bị cho lần khám răng của trẻ.','Prepare for your child’s dental visit.'],
 ['dental-general',106,'Dịch vụ Răng Hàm Mặt khác','Other dental services','Xem hướng dẫn liên hệ để xác nhận nhu cầu khám.','Contact the hospital to confirm the care you need.']
];
const createServiceGrid=(entries=treatments)=>'<div class="ttas-grid">'+entries.map(([n,id,v,e,t,u])=>'<article class="ttas-card">'+figure(n)+'<div class="ttas-card-body">'+headline(v,e,'h3')+p(t,u)+a('med-service-'+id,'Xem chi tiết: '+v,'View details: '+e,'ttas-text')+'</div></article>').join('')+'</div>';
const navDual=()=>'<nav aria-label="Danh mục chuyên môn / Service categories" class="ttas-dual">'+
 '<article>'+tagline('Chuyên môn 01','Specialty 01')+headline('Răng Hàm Mặt','Dentistry and Maxillofacial Care','h3')+
 p('Khám răng, chỉnh nha, phục hình, Implant và nha khoa trẻ em.','Dental visits, orthodontics, restorative dentistry, implants and paediatric care.')+
 a('tt-dental','Khám phá Răng Hàm Mặt','Explore Dentistry')+'</article>'+
 '<article>'+tagline('Chuyên môn 02','Specialty 02')+headline('Phẫu thuật tạo hình thẩm mỹ','Aesthetic Plastic Surgery','h3')+
 p('Thẩm mỹ mắt, mũi, ngực, tạo hình cơ thể và chăm sóc da.','Eye, nose, breast and body procedures, and skin care.')+
 a('tt-aesthetic','Khám phá thẩm mỹ','Explore Aesthetics')+'</article></nav>';
const experiences=[['Tạo hình thành bụng','Abdominoplasty','Một khách hàng từng thực hiện tạo hình thành bụng bày tỏ sự hài lòng với trải nghiệm tại bệnh viện và gửi lời cảm ơn đội ngũ bác sĩ.','A person who had abdominoplasty described a positive experience at the hospital and thanked the clinical team.'],['Chăm sóc da','Skin care','Một khách hàng tìm đến dịch vụ chăm sóc da qua lời giới thiệu của bạn bè và cho biết hài lòng với trải nghiệm của mình.','A person who heard about skin care from friends described a positive experience.']];
const experienceCards='<div class="ttas-experience-grid">'+experiences.map(([v,e,d,u])=>'<article>'+headline(v,e,'h3')+p(d,u)+'</article>').join('')+'</div>';
const attribution='<p class="ttas-attribution">'+bi('Tóm lược từ chia sẻ do Bệnh viện Thái Thượng Hoàng công bố; không đại diện cho kết quả điều trị.','Summarised from accounts published by Thai Thuong Hoang Hospital; these do not represent treatment outcomes.')+'</p>';
const feedback='<section class="ttas-feedback">'+headline('Trải nghiệm khách hàng','Customer experience')+experienceCards+attribution+
 p('Cần hỏi trước khi đến hoặc muốn góp ý sau buổi khám? Liên hệ trực tiếp với bệnh viện. Không gửi thông tin sức khỏe cá nhân qua kênh công khai.','Have a question before your visit or feedback afterwards? Contact the hospital directly. Do not share personal health information through public channels.')+
 a('med-reviews','Xem hướng dẫn gửi góp ý','How to share feedback')+'</section>';
const allAesthetic='<div class="ttas-extra">'+linkDetail(110,'Hút mỡ, cấy mỡ','Liposuction and fat transfer')+linkDetail(112,'Thẩm mỹ gương mặt','Facial aesthetics')+linkDetail(113,'Căng chỉ sinh học','Thread lift')+linkDetail(116,'Trẻ hóa da','Skin rejuvenation')+linkDetail(118,'Điều trị nám, tàn nhang, đồi mồi','Pigmentation care')+'</div>';
const intro='<section class="ttas-intro"><div>'+tagline('Chuyên môn Thái Thượng Hoàng','Thai Thuong Hoang specialties')+
 headline('Khám thẩm mỹ bắt đầu từ tư vấn','Aesthetic care starts with a consultation')+
 p('Bác sĩ thăm khám, trao đổi về nhu cầu, lựa chọn phù hợp, rủi ro và kế hoạch theo dõi trước khi bạn quyết định.','A clinician can assess your needs and discuss suitable options, risks and follow-up before you decide.')+
 a('med-book','Liên hệ tư vấn','Contact the hospital')+'</div>'+figure('consult')+'</section>';
const aestheticFeatures='<section class="ttas-featured">'+headline('Dịch vụ thẩm mỹ nổi bật','Featured aesthetic services')+createServiceGrid()+allAesthetic+'</section>';
const wrap=x=>'<div class="ttas-module">'+x+'</div>';
const insert=(key,titleV,titleE,html)=>{
 let t=page(key);if(!t){t=document.createElement('template');t.id='tpl-'+key;frag.content.append(t);}t.innerHTML=html;
 ((window.tthMigrationTitles??={}).tth??={})[key]=[titleV,titleE];
};
const directory=service.content;
const groups=[...directory.querySelectorAll('.tth-content-specialty')];
const dental=groups.find(x=>x.querySelector('a[href="#med-service-100"]'));
const aest=groups.find(x=>x.querySelector('a[href="#med-service-107"]'));
const skin=groups.find(x=>x.querySelector('a[href="#med-service-117"]'));
const dentalDetails=dental?.outerHTML??'';
const aestheticDetails=(aest?.outerHTML??'')+(skin?.outerHTML??'');
insert('tt-dental','Răng Hàm Mặt','Dentistry and Maxillofacial Care',wrap('<section class="ttas-intro"><div>'+tagline('Chuyên môn Thái Thượng Hoàng','Thai Thuong Hoang specialties')+headline('Dịch vụ Răng Hàm Mặt','Dentistry and maxillofacial services')+p('Chọn dịch vụ để xem thông tin và chuẩn bị trước khi đến khám.','Choose a service for information and to plan your visit.')+a('med-book','Liên hệ đặt lịch','Contact the hospital to book')+'</div>'+figure('dental-consult')+'</section><section class="ttas-featured">'+headline('Dịch vụ Răng Hàm Mặt nổi bật','Featured dental services')+createServiceGrid(dentalTreatments)+'</section>'+dentalDetails+'<div class="ttas-extra">'+a('services','Về danh mục chuyên môn','Back to service categories','ttas-text')+'</div>'));
insert('tt-aesthetic','Phẫu thuật tạo hình thẩm mỹ','Aesthetic Plastic Surgery',wrap(intro+aestheticFeatures+aestheticDetails+feedback+'<div class="ttas-extra">'+a('services','Về danh mục chuyên môn','Back to service categories','ttas-text')+'</div>'));
for(const [n,id,v,e,t,u] of [...treatments,...dentalTreatments]){
 const detail=page('med-service-'+id);if(!detail)continue;
 const cta=a('med-book','Liên hệ tư vấn','Contact the hospital');
 const isDental=n.startsWith('dental-');
 const back=a(isDental?'tt-dental':'tt-aesthetic',isDental?'Về nhóm Răng Hàm Mặt':'Về nhóm thẩm mỹ',isDental?'Back to Dentistry':'Back to Aesthetics','ttas-text');
 const extra='<section class="ttas-intro ttas-detail"><div>'+tagline('Thông tin trước buổi khám','Before your appointment')+headline(v,e)+p(t,u)+cta+'<div>'+back+'</div></div>'+figure(n)+'</section>';
 detail.content.prepend(document.createRange().createContextualFragment(wrap(extra)));
}
for(const [legacy,current] of [['care-dentistry','tt-dental'],['care-aesthetics','tt-aesthetic']]){
 const t=page(legacy);if(t)t.innerHTML=page(current).innerHTML;
 else insert(legacy,...window.tthMigrationTitles.tth[current],page(current).innerHTML);
}
const doctorPage=page('doctors');
if(doctorPage){
 const editorial='<section class="ttas-intro"><div>'+tagline('Đội ngũ bác sĩ','Our clinicians')+headline('Chọn bác sĩ theo nhu cầu thăm khám','Find a clinician for your visit')+p('Xem thông tin chuyên môn trong hồ sơ từng bác sĩ. Vui lòng liên hệ bệnh viện để xác nhận lịch tiếp nhận trước khi đến.','Explore each clinician’s published profile and contact the hospital to confirm availability before visiting.')+a('med-book','Hỏi lịch thăm khám','Ask about availability')+'</div><figure class="ttas-figure"><img alt="" loading="lazy" decoding="async" width="584" height="438" src="'+asset('consult')+'"><figcaption>'+bi('Ảnh minh họa tạo bằng AI, không phải hình ảnh đội ngũ bác sĩ của bệnh viện.','AI-generated illustration, not a photograph of the hospital’s clinicians.')+'</figcaption></figure></section>';
 doctorPage.content.prepend(document.createRange().createContextualFragment(wrap(editorial)));
}
const overview=wrap('<div class="ttas-entry">'+headline('Hai chuyên môn của bệnh viện','The hospital’s two specialties')+p('Chọn nhóm chuyên môn hoặc mở trực tiếp dịch vụ bạn quan tâm.','Choose a specialty or go directly to a service.')+'</div>'+navDual()+aestheticFeatures);
for(const t of [service,treatment])t.content.prepend(document.createRange().createContextualFragment(overview));
const mainRoot=home.querySelector('.ck-home')||home;
const hero=home.querySelector('.hero');
const stale=[...home.querySelectorAll('section')].filter(s=>/^Nhóm chuyên môn|^Dịch vụ và kỹ thuật/.test(s.querySelector('h2')?.textContent.trim()??''));
const introHome=wrap('<div class="ttas-entry">'+headline('Chọn chuyên môn bạn cần','Choose the specialty you need')+'</div>'+navDual()+aestheticFeatures+feedback);
if(stale.length){stale[0].insertAdjacentHTML('afterend',introHome);for(const sec of stale){sec.hidden=true;sec.classList.add("ttas-retired");}}
else if(hero)hero.insertAdjacentHTML('afterend',introHome);
else mainRoot.prepend(document.createRange().createContextualFragment(introHome));
if(hero){
 const copy=hero.querySelector('.wrap > div');
 if(copy) copy.insertAdjacentHTML('beforeend','<div class="ttas-hero-actions">'+a('tt-dental','Răng Hàm Mặt','Dentistry')+a('tt-aesthetic','Phẫu thuật tạo hình thẩm mỹ','Aesthetic Plastic Surgery')+'</div>');
}
const feedbackNav=frag.content.querySelector('header a[href="#med-reviews"]');
if(feedbackNav)feedbackNav.innerHTML=bi('Trải nghiệm khách hàng ›','Customer experience ›');
const reviews=page('med-reviews');if(reviews&&!reviews.content.querySelector('.ttas-explanation'))reviews.content.prepend(document.createRange().createContextualFragment(wrap('<section class="ttas-entry ttas-explanation">'+headline('Trải nghiệm khách hàng','Customer experience')+experienceCards+attribution+p('Bệnh viện tiếp nhận câu hỏi và góp ý về việc đặt lịch, hướng dẫn đến khám và quá trình hỗ trợ. Vui lòng dùng các kênh liên hệ bên dưới.','The hospital welcomes questions and feedback about booking, visit guidance and support. Please use the contact channels below.')+'</section>')));
d.body=frag.innerHTML;
})(DATA);
