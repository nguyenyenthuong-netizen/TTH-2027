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
const navDual=()=>'<nav aria-label="Hai chuyên khoa / Two specialties" class="ttas-dual ttas-prime">'+
 '<article><div class="ttas-prime-copy">'+tagline('Chuyên khoa','Specialty')+headline('Răng Hàm Mặt','Dentistry and Maxillofacial Care','h3')+
 p('Chỉnh nha · Nha khoa trẻ em · Phục hình răng · Implant','Orthodontics · Paediatric dentistry · Restorative dentistry · Implants')+
 a('care-dentistry','Xem chuyên khoa','Explore specialty')+'</div>'+figure('dental-consult')+'</article>'+
 '<article><div class="ttas-prime-copy">'+tagline('Chuyên khoa','Specialty')+headline('Phẫu thuật tạo hình thẩm mỹ','Aesthetic Plastic Surgery','h3')+
 p('Thẩm mỹ mắt, mũi, ngực · Tạo hình cơ thể · Chăm sóc da','Eye, nose and breast aesthetics · Body contouring · Skin care')+
 a('care-aesthetics','Xem chuyên khoa','Explore specialty')+'</div>'+figure('consult')+'</article></nav>';
const experiences=[['Tạo hình thành bụng','Abdominoplasty','Một khách hàng từng thực hiện tạo hình thành bụng bày tỏ sự hài lòng với trải nghiệm tại bệnh viện và gửi lời cảm ơn đội ngũ bác sĩ.','A person who had abdominoplasty described a positive experience at the hospital and thanked the clinical team.'],['Chăm sóc da','Skin care','Một khách hàng tìm đến dịch vụ chăm sóc da qua lời giới thiệu của bạn bè và cho biết hài lòng với trải nghiệm của mình.','A person who heard about skin care from friends described a positive experience.']];
const experienceCards='<div class="ttas-experience-grid">'+experiences.map(([v,e,d,u])=>'<article>'+headline(v,e,'h3')+p(d,u)+'</article>').join('')+'</div>';
const attribution='<p class="ttas-attribution">'+bi('Nguồn: mục Cảm nhận khách hàng trong chuyên trang Tuần vàng thẩm mỹ do bệnh viện công bố. Đây là nội dung tóm lược phản hồi cá nhân, không đại diện cho kết quả điều trị.','Source: Customer Experiences on the hospital’s Aesthetics Week page. These summaries reflect individual accounts, not expected treatment outcomes.')+'</p>';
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
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const dimoActive=today>='2026-09-10'&&today<='2026-12-31';
const dimoSource='https://congdankhuyenhoc.vn/mien-phi-100-co-hoi-trai-nghiem-cong-nghe-ai-gps-dan-duong-trong-trong-rang-implant-tai-bv-thai-thuong-hoang-179260910132522753.htm';
if(dimoActive){
 const detail=(labelV,labelE,bodyV,bodyE)=>'<div><dt>'+bi(labelV,labelE)+'</dt><dd>'+bi(bodyV,bodyE)+'</dd></div>';
 const price=(label,vi,en)=>'<tr><th scope="row">'+label+'</th><td>'+bi(vi,en)+'</td></tr>';
 const photo='<figure class="ttdimo-photo"><img src="'+asset('dental-implant')+'" width="720" height="405" alt="'+(document.documentElement.lang==='en'?'Illustration of a dental implant':'Hình minh họa trụ răng Implant')+'"><figcaption>'+bi('Ảnh minh họa trụ Implant', 'Dental implant illustration')+'</figcaption></figure>';
 const call='<a class="ttas-cta" href="tel:0949967337">'+bi('Gọi tư vấn: 094 996 7337','Call 094 996 7337')+'</a>';
 insert('tt-implant-offer','Chi tiết ưu đãi Dimo','Dimo offer details',wrap('<section class="ttdimo-details ttdimo-destination">'+
 '<div class="ttdimo-cover">'+photo+'<div class="ttdimo-intro"><div class="ttdimo-rate">'+bi('Đến hết 31/12/2026','Through 31 December 2026')+'</div>'+
 headline('Miễn phí công nghệ Dimo khi trồng Implant','Dimo technology fee waived for implants')+
 '<div class="ttdimo-price-tag"><strong>'+bi('0 đ','0 VND')+'</strong><span>'+bi('Phí dẫn đường Dimo trong thời gian ưu đãi','Dimo guidance fee during the offer')+'</span></div>'+
 '<p class="ttdimo-lead">'+bi('Dimo hỗ trợ bác sĩ định vị khi đặt trụ Implant. Mức 0 đ chỉ áp dụng cho công nghệ Dimo, không phải tổng chi phí trồng răng.','Dimo helps clinicians navigate implant placement. The 0 VND price covers Dimo technology only, not your total treatment.')+'</p><div class="ttdimo-actions">'+call+'</div></div></div>'+
 '<section class="ttdimo-block ttdimo-price-block">'+headline('Giá trồng Implant tham khảo','Published implant price examples','h3')+
 '<p>'+bi('Giá trích từ bảng công bố lưu trữ của bệnh viện cho phẫu thuật cấy ghép 1 đơn vị, chưa gồm răng sứ. Đây không phải báo giá hiện hành; vui lòng xác nhận trước khi đặt lịch.','Archived examples for single-unit implant surgery. Crowns are excluded. These are not current quotations; please confirm the applicable fees before booking.')+'</p>'+
 '<table><thead><tr><th scope="col">'+bi('Loại trụ','Implant type')+'</th><th scope="col">'+bi('Giá theo bảng công bố','Published price')+'</th></tr></thead><tbody>'+
 price('M3/M2 Fixture','8.000.000 đ','8,000,000 VND')+price('Alef','17.000.000 đ','17,000,000 VND')+price('Conix','25.000.000 đ','25,000,000 VND')+'</tbody></table>'+
 '<a class="ttas-text" href="./hospital-media/tth-dental.pdf#page=18">'+bi('Xem bảng giá Răng Hàm Mặt (PDF, trang 18)','Open dental fee schedule (PDF, page 18)')+'</a></section>'+
 '<section class="ttdimo-block">'+headline('Cách áp dụng ưu đãi','How to use the offer','h3')+'<dl>'+
 detail('Ai có thể hỏi áp dụng','Who can ask about the offer','Khách hàng có nhu cầu trồng Implant tại Bệnh viện Thái Thượng Hoàng. Bác sĩ xác định công nghệ phù hợp sau khi thăm khám.','Patients seeking implants at Thai Thuong Hoang Hospital can ask. A clinician will assess suitability.')+
 detail('Thời hạn','Offer period','Đến hết 31/12/2026. Từ năm 2027, phí công nghệ áp dụng theo biểu giá niêm yết của bệnh viện.','Through 31 December 2026. The hospital’s published Dimo fees apply from 2027.')+
 detail('Đặt lịch và xác nhận chi phí','Book and confirm costs','Gọi hotline đặt lịch tư vấn Implant. Khi khám, hỏi rõ chi phí trụ, răng sứ và các hạng mục khác nếu có trước khi quyết định.','Call to arrange a consultation. Ask about the implant, crown and any other costs before deciding.')+
 detail('Địa điểm','Location','28 Nguyễn Sỹ Sách, phường Thành Vinh, Nghệ An.','28 Nguyen Sy Sach, Thanh Vinh Ward, Nghe An.')+
 '</dl></section><p class="ttdimo-source"><a class="ttas-text" rel="noopener noreferrer" href="'+dimoSource+'">'+bi('Xem thông tin công bố ưu đãi ngày 10/09/2026','Read the 10 September 2026 offer announcement')+'</a> · '+a('programs','Xem các ưu đãi','View all offers','ttas-text')+'</p></section>'));
}
const promo='<section class="ttas-promos ttprogram"><header class="ttprogram-head">'+headline('Chương trình & ưu đãi','Programmes and offers')+
 p('Xem thời hạn và phạm vi áp dụng trước khi đặt lịch.','Check dates and what is covered before booking.')+'</header>'+
 '<div class="ttas-promo-grid ttprogram-grid"><article class="ttprogram-offer">'+tagline('Răng Hàm Mặt','Dentistry')+
 (dimoActive?'<p class="ttprogram-status">'+bi('Theo công bố · Đến hết 31/12/2026','As announced · Through 31 December 2026')+'</p>'+
 headline('Ưu đãi phí công nghệ Dimo khi trồng Implant','Dimo technology fee offer for implants','h3')+
 p('Áp dụng cho phí sử dụng công nghệ Dimo, không bao gồm toàn bộ chi phí trồng răng Implant.','Covers the Dimo technology fee, not the entire implant treatment.')+
 a('tt-implant-offer','Xem phạm vi áp dụng','View offer details','ttprogram-link'):
 '<p class="ttprogram-status ttprogram-neutral">'+bi('Liên hệ để xác nhận','Contact to confirm')+'</p>'+headline('Hỏi chương trình Răng Hàm Mặt','Ask about dental programmes','h3')+
 p('Liên hệ bệnh viện để xác nhận chương trình tại thời điểm đặt lịch.','Contact the hospital to confirm programmes at the time of booking.')+
 a('med-book','Liên hệ bệnh viện','Contact the hospital','ttprogram-link'))+'</article>'+
 '<article class="ttprogram-advice">'+tagline('Phẫu thuật tạo hình thẩm mỹ','Aesthetic Plastic Surgery')+
 '<p class="ttprogram-status ttprogram-neutral">'+bi('Tư vấn · Không phải ưu đãi','Enquiry · Not an offer')+'</p>'+
 headline('Tìm hiểu dịch vụ thẩm mỹ','Explore aesthetic services','h3')+
 p('Xem danh mục dịch vụ hoặc liên hệ để hỏi chi phí và chương trình hiện hành.','Explore services or contact the hospital to ask about costs and any current programmes.')+
 a('care-aesthetics','Xem chuyên khoa','Explore the specialty','ttprogram-link')+
 a('med-book','Liên hệ tư vấn','Contact the hospital','ttprogram-secondary')+'</article></div></section>';
const sharedFeedback='<section class="ttas-feedback">'+headline('Trải nghiệm khách hàng','Customer experience')+
 p('Xem chia sẻ đã được bệnh viện công bố, hoặc gửi góp ý về quá trình thăm khám và hỗ trợ.','Read experiences published by the hospital, or share feedback about your visit and support.')+
 a('med-reviews','Đọc chia sẻ và gửi góp ý','Read stories and share feedback')+'</section>';
service.content.querySelectorAll('.tax-directory-group').forEach((group,index)=>{
 const image=document.createElement('img');
 image.className='tt-directory-image';
 image.src=asset(['dental-ortho','consult','skin'][index]);
 image.alt='';
 group.querySelector('.tax-group-title').append(image);
});

const mainRoot=home.querySelector('.ck-home')||home;
const hero=home.querySelector('.hero');
const stale=[...home.querySelectorAll('section')].filter(s=>/^Nhóm chuyên môn|^Dịch vụ và kỹ thuật/.test(s.querySelector('h2')?.textContent.trim()??''));
const specialtiesOnHome=[{"key":"care-dentistry","icon":"01","v":"Răng Hàm Mặt","e":"Dentistry and Maxillofacial Care","img":"home-dental","items":[[100,"Niềng răng","Orthodontics","brace"],[102,"Trồng răng Implant","Dental implants","implant"],[101,"Răng sứ thẩm mỹ","Dental crowns","crown"],[103,"Nha khoa trẻ em","Paediatric dentistry","child"],[106,"Dịch vụ nha khoa khác","Other dental services","tooth"],["care-dentistry","Tất cả dịch vụ","All dental services","all"]]},{"key":"care-aesthetics","icon":"02","v":"Phẫu thuật tạo hình thẩm mỹ","e":"Aesthetic Plastic Surgery","img":"home-aesthetics","items":[[107,"Thẩm mỹ mắt","Eye surgery","eye"],[108,"Thẩm mỹ mũi","Nose surgery","nose"],[111,"Tạo hình thành bụng","Abdominoplasty","body"],[109,"Thẩm mỹ ngực","Breast surgery","breast"],[117,"Chăm sóc da","Skin care","skin"],["care-aesthetics","Tất cả dịch vụ","All aesthetic services","all"]]}];
const homeServiceIcons={"brace":"<path d=\"M3 9c3-2 15-2 18 0M3 15c3 2 15 2 18 0M5 12h14\"/><rect x=\"7.5\" y=\"10\" width=\"3\" height=\"4\" rx=\".7\"/><rect x=\"13.5\" y=\"10\" width=\"3\" height=\"4\" rx=\".7\"/>","implant":"<path d=\"M8 8c-2.5-3 0-5 2-5 1 0 1.5.7 2 .7s1-.7 2-.7c2 0 4.5 2 2 5-1 1-2 2-2 3h-4c0-1-1-2-2-3zm2 3v7l2 2 2-2v-7m-4 3 4-1m-4 4 4-1\"/>","crown":"<path d=\"M6 9c-2-3 0-6 3-6 1 0 2 .8 3 .8s2-.8 3-.8c3 0 5 3 3 6-1 1-1 2-1 4 0 3-1 7-2.6 7C13 20 13 15 12 15s-1 5-2.4 5C8 20 7 16 7 13c0-2 0-3-1-4zm1 2c3 1 7 1 10 0\"/>","child":"<circle cx=\"12\" cy=\"12\" r=\"8\"/><path d=\"M9 11h.01m6 0h.01M9 14a4 4 0 0 0 6 0M11 4c3 1 3 4 0 4\"/>","tooth":"<path d=\"M6 9c-2-3 0-6 3-6 1 0 2 .8 3 .8s2-.8 3-.8c3 0 5 3 3 6-1 1-1 2-1 4 0 3-1 7-2.6 7C13 20 13 15 12 15s-1 5-2.4 5C8 20 7 16 7 13c0-2 0-3-1-4z\"/>","eye":"<path d=\"M2 12s3.5-5 10-5 10 5 10 5-3.5 5-10 5-10-5-10-5z\"/><circle cx=\"12\" cy=\"12\" r=\"2.4\"/>","nose":"<path d=\"M12 4c.2 2-1.1 5.7-3 9-1.5 2.6.4 4 2.9 4 1.7 0 3.5-.8 4.1-2m-1 4h.01\"/>","body":"<path d=\"M8 4c0 3.8 1.8 5 1.8 7S7 15 7 20m9-16c0 3.8-1.8 5-1.8 7s2.8 4 2.8 9m-5-5h.01\"/>","breast":"<path d=\"M7 4c0 2-2 3-2.5 6C4 14 7 16 9 15m8-11c0 2 2 3 2.5 6 .5 4-2.5 6-4.5 5m-3-6v4\"/>","skin":"<path d=\"M12 3c-2.2 3.8-5 6.5-5 10a5 5 0 0 0 10 0c0-3.5-2.8-6.2-5-10zm6 1v4m-2-2h4\"/>","all":"<rect x=\"4\" y=\"4\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"14\" y=\"4\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"4\" y=\"14\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"6\" height=\"6\" rx=\"1\"/>"};
const homeServiceLink=(id,v,e,icon)=>'<a class="ttclarity-service '+(icon==="all"?'ttclarity-service-all':'')+'" href="#'+(typeof id==='number'?'med-service-'+id:id)+'"><span class="ttclarity-service-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" focusable="false">'+homeServiceIcons[icon]+'</svg></span>'+bi(v,e)+'</a>';
const heroMarkup='<div class="ttclarity-wrap"><header class="ttclarity-head"><h1><span class="tth-official-bi" lang="vi"><span class="ttclarity-prefix">Bệnh viện Răng Hàm Mặt và Phẫu thuật Tạo hình Thẩm mỹ</span> <span class="ttclarity-name">Thái Thượng Hoàng</span></span><span class="tth-official-bi" lang="en"><span class="ttclarity-prefix">Hospital of Dentistry, Maxillofacial and Aesthetic Plastic Surgery</span> <span class="ttclarity-name">Thai Thuong Hoang</span></span></h1>'+
 '<div class="ttclarity-visit">'+a('med-book','Đặt lịch thăm khám','Book a visit','ttclarity-book')+a('doctors','Tìm bác sĩ','Find a clinician','ttclarity-docs')+'</div></header>'+
 '<div class="ttclarity-grid">'+specialtiesOnHome.map((x,i)=>'<article class="ttclarity-card"><a class="ttvisual-photo ttvisual-photo-'+i+'" href="#'+x.key+'" aria-label="'+(document.documentElement.lang==='en'?x.e:x.v)+'"><img src="'+asset('home-two-clinical')+'" width="1536" height="1024" alt="" decoding="async"></a><div class="ttclarity-top"><a class="ttclarity-entry" href="#'+x.key+'"><span class="ttclarity-index" aria-hidden="true">'+x.icon+'</span>'+headline(x.v,x.e,'h2')+'<span class="ttclarity-explore">'+bi('Xem chuyên khoa','Explore specialty')+' <b aria-hidden="true">›</b></span></a></div>'+
 '<div class="ttclarity-services" aria-label="'+(document.documentElement.lang==='en'?'Featured services':'Dịch vụ tiêu biểu')+'">'+x.items.map(([id,v,e,icon])=>homeServiceLink(id,v,e,icon)).join('')+'</div></article>').join('')+'</div>'+
 '<p class="ttclarity-credit">'+bi('Ảnh minh họa AI','AI-generated illustrations.')+'</p></div>';
const capacityLinks='<nav class="ttcapacity-links" aria-label="Hospital information">'+a('about','Tìm hiểu về bệnh viện','About the hospital','ttcapacity-main')+a('med-equipment','Công nghệ và thiết bị','Technology and equipment','ttcapacity-link')+a('med-proof','Năng lực y khoa','Clinical capabilities','ttcapacity-link')+a('doctors','Xem đội ngũ bác sĩ','Meet our clinicians','ttcapacity-link')+'</nav>';
const capacityProof='<div class="ttcapacity-proof"><article>'+tagline('Răng Hàm Mặt','Dentistry and Maxillofacial Care')+headline('Chẩn đoán CT 3D và lập kế hoạch Implant','3D CT imaging and implant planning','h3')+p('Xem thiết bị chẩn đoán hình ảnh và kỹ thuật lập kế hoạch cấy ghép có hướng dẫn.','View diagnostic imaging equipment and guided implant planning techniques.')+a('med-service-102','Xem dịch vụ Implant','Explore dental implants','ttcapacity-link')+'</article>'+
 '<article>'+tagline('Phẫu thuật tạo hình thẩm mỹ','Aesthetic Plastic Surgery')+headline('Phẫu thuật tạo hình và gây mê hồi sức','Aesthetic surgery and anaesthesia','h3')+p('Xem năng lực phẫu thuật, hỗ trợ gây mê hồi sức và công nghệ Body-Jet được bệnh viện giới thiệu cho một số chỉ định tạo hình cơ thể.','Explore surgical and anaesthesia facilities and Body-Jet technology described by the hospital for selected body contouring procedures.')+a('med-service-110','Xem dịch vụ tạo hình cơ thể','Explore body contouring','ttcapacity-link')+'</article></div>';
const vision=(full=false)=>'<section class="ttcapacity-vision">'+tagline('Định hướng đến năm 2040','Direction to 2040')+headline('Tầm nhìn','Vision',full?'h2':'h3')+
 p('Phát triển theo hướng chuyên khoa sâu, hướng tới trở thành bệnh viện chuyên khoa hàng đầu Việt Nam.','Develop in-depth specialty care with the aim of becoming a leading specialist hospital in Vietnam.')+
 (full?p('Sứ mệnh: Vì một ngành Y khoa Việt Nam phát triển, một cộng đồng khỏe mạnh.','Mission: To advance healthcare in Vietnam and support a healthier community.'):'')+'</section>';
const capacityPhoto='<figure class="ttcapacity-photo"><img loading="lazy" decoding="async" src="'+asset('hospital-exterior')+'" alt="" aria-describedby="ttcapacity-caption"><figcaption id="ttcapacity-caption">'+bi('Mặt tiền bệnh viện tại 28 Nguyễn Sỹ Sách, phường Thành Vinh, Nghệ An.','The hospital at 28 Nguyen Sy Sach, Thanh Vinh Ward, Nghe An.')+'</figcaption></figure>';
const capacity='<section class="ttcapacity">'+
 '<div class="ttcapacity-identity">'+capacityPhoto+'<div class="ttcapacity-copy">'+tagline('Về bệnh viện','About the hospital')+headline('Năng lực bệnh viện','Hospital capabilities')+
 p('Hai chuyên khoa được phát triển tại cùng một bệnh viện: Răng Hàm Mặt và Phẫu thuật Tạo hình Thẩm mỹ.','Two specialties at one hospital: Dentistry and Maxillofacial Care, and Aesthetic Plastic Surgery.')+
 '<dl class="ttcapacity-facts"><div><dt>2002</dt><dd>'+bi('Thành lập phòng khám tiền thân','Founding of the original clinic')+'</dd></div><div><dt>2012</dt><dd>'+bi('Được cấp phép hoạt động bệnh viện','Licensed to operate as a hospital')+'</dd></div></dl>'+capacityLinks+'</div></div>'+capacityProof+vision()+'</section>';
const about=page('about');
if(about){
 const aboutStory='<section class="ttcapacity ttcapacity-about">'+
 '<div class="ttcapacity-identity">'+capacityPhoto+'<div class="ttcapacity-copy">'+tagline('Bệnh viện chuyên khoa tại Nghệ An','Specialist hospital in Nghe An')+headline('Chặng đường phát triển','Our history')+
 p('Tiền thân của bệnh viện là Phòng khám Nha khoa Thái Thượng Hoàng, khai trương năm 2002. Ngày 23/11/2012, Bộ Y tế cấp giấy phép hoạt động cho bệnh viện chuyên khoa Răng Hàm Mặt và Phẫu thuật Tạo hình Thẩm mỹ.','The hospital began as Thai Thuong Hoang Dental Clinic, which opened in 2002. On 23 November 2012, the Ministry of Health licensed the hospital for Dentistry and Maxillofacial Care and Aesthetic Plastic Surgery.')+
 '<div class="ttcapacity-links">'+a('facilities','Xem cơ sở vật chất','See our facilities','ttcapacity-main')+a('doctors','Xem đội ngũ bác sĩ','Meet our clinicians','ttcapacity-link')+'</div></div></div>'+capacityProof+vision(true)+'</section>';
 about.content.prepend(document.createRange().createContextualFragment(wrap(aboutStory)));
}
const below=wrap(capacity+promo+sharedFeedback);
for(const sec of stale){sec.hidden=true;sec.classList.add("ttas-retired");}
if(hero){hero.classList.add('ttlux-home','ttclarity-home','ttvisual-home');hero.innerHTML=heroMarkup;hero.insertAdjacentHTML('afterend','<div class="ttlux-below">'+below+'</div>');}
else mainRoot.prepend(document.createRange().createContextualFragment('<section class="ttlux-home ttclarity-home ttvisual-home">'+heroMarkup+'</section><div class="ttlux-below">'+below+'</div>'));
const journalData=[
 ['health-article-0','dental-ortho','Chỉnh nha ở tuổi trưởng thành','Orthodontics for adults','Những điều bác sĩ đánh giá trước khi lên kế hoạch chỉnh nha.','What clinicians assess before planning orthodontic treatment.'],
 ['health-article-1','dental-consult','Niềng răng trong suốt','Clear aligners','Khi nào có thể cân nhắc khay trong suốt, và nên hỏi bác sĩ điều gì?','When clear aligners may be an option, and what to ask your clinician.'],
 ['health-article-2','dental-kids','Tìm hiểu điều trị sâu răng ở trẻ','Tooth decay care for children','Cách chuẩn bị cho buổi khám răng và trao đổi lựa chọn điều trị cho trẻ.','Prepare for your child’s appointment and discuss treatment options.'],
 ['tt-health-eyes','eyes','Thẩm mỹ mí mắt: Chuẩn bị gì trước buổi tư vấn?','Eyelid surgery: Preparing for consultation','Những câu hỏi về lựa chọn, rủi ro, theo dõi và thời gian nghỉ cần trao đổi với bác sĩ.','Questions to discuss on options, risks, follow-up and time off.']
];
const journalNav=()=>'<nav class="ttjournal-nav">'+a('news','Sống khỏe','Health articles','ttjournal-link')+a('tt-hospital-news','Tin bệnh viện','Hospital news','ttjournal-link')+a('community','Hoạt động cộng đồng','Community outreach','ttjournal-link')+'</nav>';
const journalHead=(tagV,tagE,v,e,descV,descE)=>'<header class="ttjournal-head">'+tagline(tagV,tagE)+headline(v,e)+p(descV,descE)+journalNav()+'</header>';
const journalCard=(r)=>'<article class="ttjournal-card">'+'<a class="ttjournal-photo" href="#'+r[0]+'">'+bi(r[2],r[3])+'<img src="'+asset(r[1])+'" loading="lazy" decoding="async" alt=""></a>'+
 '<div class="ttjournal-card-copy">'+tagline('Ảnh minh họa AI','AI-generated illustration')+headline(r[2],r[3],'h3')+p(r[4],r[5])+a(r[0],'Đọc bài','Read article','ttjournal-link')+'</div></article>';
const journalSection=(v,e,items)=>'<section class="ttjournal-sub'+(items.length===1?' ttjournal-feature':'')+'">'+headline(v,e)+'<div class="ttjournal-grid">'+items.map(journalCard).join('')+'</div></section>';
const healthHub='<div class="ttjournal">'+journalHead('Kiến thức sức khỏe','Health information','Khám và chăm sóc theo chuyên khoa','Care by specialty','Tìm hiểu để chuẩn bị cho buổi khám và trao đổi với bác sĩ.','Find information to prepare for your visit and discussion with a clinician.')+
 journalSection('Răng Hàm Mặt','Dentistry and Maxillofacial Care',journalData.slice(0,3))+
 journalSection('Phẫu thuật tạo hình thẩm mỹ','Aesthetic Plastic Surgery',journalData.slice(3))+'</div>';
insert('news','Sống khỏe','Health articles',healthHub);
const articleAside=(serviceKey,serviceV,serviceE,groupKey,groupV,groupE,otherKey,otherV,otherE)=>'<aside class="ttjournal-side">'+headline('Khám đúng chuyên khoa','Find the right care','h2')+
 a(serviceKey,serviceV,serviceE,'ttjournal-link')+a(groupKey,groupV,groupE,'ttjournal-link')+a('doctors','Xem đội ngũ bác sĩ','Meet our clinicians','ttjournal-link')+a('med-book','Liên hệ đặt lịch','Contact to book','ttjournal-cta')+
 '<div class="ttjournal-related">'+tagline('Đọc thêm','More to read')+a(otherKey,otherV,otherE,'ttjournal-link')+'</div></aside>';
const eyeBody='<div class="ttjournal ttjournal-detail"><div class="ttjournal-reading"><article>'+
 '<figure class="ttjournal-article-photo"><img src="'+asset('eyes')+'" alt="" decoding="async"><figcaption>'+bi('Ảnh minh họa AI, không phải kết quả điều trị.','AI-generated illustration, not a treatment result.')+'</figcaption></figure>'+
 headline('Trước buổi tư vấn, nên chuẩn bị gì?','Before your consultation')+
 p('Hãy nói rõ điều bạn muốn thay đổi ở vùng mí mắt, các vấn đề về mắt từng gặp, tiền sử phẫu thuật và thuốc đang dùng. Buổi tư vấn là lúc để hỏi liệu phẫu thuật có phù hợp hay có lựa chọn khác.','Describe your concerns, any prior eye conditions or operations, and your current medications. Use the consultation to ask if surgery is suitable and what alternatives exist.')+
 headline('Hỏi về rủi ro và theo dõi','Ask about risks and follow-up')+
 p('Bạn có thể hỏi: Tôi cần chuẩn bị gì, theo dõi những dấu hiệu nào sau thủ thuật và liên hệ ai nếu có vấn đề? Hãy trao đổi trước về lịch tái khám, thời gian nghỉ làm và việc đi lại.','Ask how to prepare, what to monitor afterwards and whom to contact with a concern. Discuss follow-up, time off work and travel plans beforehand.')+
 headline('Không chọn lịch chỉ vì một dịp đặc biệt','Do not plan solely around an event')+
 p('Thời gian hồi phục không giống nhau ở mọi người. Nếu có sự kiện quan trọng, hãy nói rõ ngày dự kiến với bác sĩ thay vì tự ấn định thời gian thực hiện.','Recovery varies. If an important event is coming up, share the date with your clinician rather than setting a procedure date yourself.')+
 '<footer>'+p('Tài liệu tham khảo: Bài viết về chăm sóc và hồi phục sau cắt mí do bệnh viện công bố. Nội dung này không thay thế tư vấn trực tiếp.','Reference: The hospital’s article on care and recovery after eyelid surgery. This is not a substitute for an individual consultation.')+
 a('news','Về Sống khỏe','Back to health articles','ttjournal-link')+'</footer></article>'+
 articleAside('med-service-107','Tìm hiểu dịch vụ thẩm mỹ mắt','Explore eye aesthetics','care-aesthetics','Chuyên khoa Phẫu thuật Tạo hình Thẩm mỹ','Aesthetic Plastic Surgery','news','Xem các bài Sống khỏe','Browse health articles')+'</div></div>';
insert(journalData[3][0],journalData[3][2],journalData[3][3],eyeBody);
const hospitalTitle=['Kỳ sát hạch năng lực chuyên môn năm 2026','2026 clinical competency assessment'];
const communityTitle=['Chăm sóc răng miệng tại trường học và doanh nghiệp','Oral healthcare in schools and workplaces'];
function journalStory(k, title, tagV,tagE,bodyV,bodyE, linkV,linkE,img){
 return '<article class="ttjournal-story">'+(img?'<img class="ttjournal-story-photo" src="'+asset(img)+'" alt="" loading="lazy" decoding="async">':'')+
 '<div>'+tagline(tagV,tagE)+headline(title[0],title[1],'h3')+p(bodyV,bodyE)+a(k,linkV,linkE,'ttjournal-link')+'</div></article>';
}
insert('tt-hospital-news','Tin bệnh viện','Hospital news','<div class="ttjournal">'+journalHead('Bệnh viện','Hospital','Thông tin và hoạt động chuyên môn','Hospital updates','Theo dõi hoạt động chuyên môn và thông báo của bệnh viện.','Follow clinical activities and hospital announcements.')+
 journalStory('hospital-news-0',hospitalTitle,'Hoạt động chuyên môn · 14/12/2026','Clinical activity · 14 Dec 2026','Bệnh viện tổ chức đợt sát hạch từ ngày 8 đến 10/12/2026 nhằm đánh giá năng lực chuyên môn của cán bộ, nhân viên.','The hospital held a staff competency assessment from 8 to 10 December 2026.','Đọc bản tin','Read the update','hospital-exterior')+'</div>');
insert('hospital-news-0',hospitalTitle[0],hospitalTitle[1],'<article class="ttjournal ttjournal-copy">'+tagline('Tin bệnh viện · 14/12/2026','Hospital news · 14 Dec 2026')+
 p('Từ ngày 8 đến 10/12/2026, bệnh viện tổ chức kỳ sát hạch năng lực chuyên môn cho cán bộ, nhân viên. Đợt sát hạch nhằm đánh giá năng lực, củng cố kiến thức và nâng cao chất lượng đội ngũ.','From 8 to 10 December 2026, the hospital assessed staff knowledge and practical competency. The assessment aimed to evaluate competency and reinforce staff knowledge.')+
 a('tt-hospital-news','Về Tin bệnh viện','Back to hospital news','ttjournal-link')+'</article>');
insert('community','Hoạt động cộng đồng','Community outreach','<div class="ttjournal">'+journalHead('Gắn kết cộng đồng','Community','Chăm sóc sức khỏe cộng đồng','Community health outreach','Những hoạt động đã triển khai bên ngoài bệnh viện.','Outreach activities delivered beyond the hospital.')+
 journalStory('tt-community-oral',communityTitle,'Hoạt động đã triển khai','Past outreach','Bệnh viện từng tổ chức khám, tư vấn và sàng lọc răng miệng cho học sinh và người lao động tại Nghệ An.','The hospital has provided dental screening and advice to schoolchildren and employees in Nghe An.','Xem hoạt động','Read about the programme',null)+'</div>');
insert('tt-community-oral',communityTitle[0],communityTitle[1],'<article class="ttjournal ttjournal-copy">'+tagline('Hoạt động cộng đồng','Community outreach')+
 p('Hoạt động nha khoa ngoài bệnh viện từng tiếp cận học sinh tiểu học, trung học cơ sở và người lao động tại các doanh nghiệp ở Nghệ An. Nội dung gồm khám, tư vấn và sàng lọc các vấn đề răng miệng.','Outreach included dental check-ups, advice and screening for primary and lower-secondary students and employees in Nghe An.')+
 p('Đây là thông tin về hoạt động đã triển khai, không phải thông báo lịch sự kiện hoặc đăng ký mới.','This is a record of past outreach, not a current event or registration notice.')+
 a('community','Về Hoạt động cộng đồng','Back to community outreach','ttjournal-link')+' '+a('health-article-2','Đọc thêm về chăm sóc răng trẻ em','Read more about children’s dental care','ttjournal-link')+'</article>');
// Replace the former home reading teaser with cards that open the actual articles.
const readMarkup='<div class="ttjournal ttjournal-home">'+journalHead('Đọc và tìm hiểu','Read and explore','Sống khỏe và hoạt động bệnh viện','Health and hospital updates','Đọc theo nhu cầu: kiến thức sức khỏe, thông tin bệnh viện hoặc hoạt động cộng đồng.','Choose health articles, hospital news or community outreach.')+
 '<div class="ttjournal-grid">'+[journalData[0],journalData[3]].map(journalCard).join('')+'</div></div>';

const homeReading=[...home.querySelectorAll('section')].find(sec=>sec.querySelector('.tth-read-grid'));
if(homeReading){(homeReading.querySelector('.wrap')||homeReading).innerHTML=readMarkup;}
if(about)about.content.append(document.createRange().createContextualFragment('<div class="ttjournal">'+journalNav()+'</div>'));
// All three editorial destinations are reachable from the main menu.
const menuLinks=[
 ['news','Sống khỏe','Health articles'],
 ['tt-hospital-news','Tin bệnh viện','Hospital news'],
 ['community','Hoạt động cộng đồng','Community outreach']
];
const navEntry=(k,v,e)=>{
 const item=document.createElement('a');item.href='#'+k;item.dataset.nav=k;
 item.innerHTML=bi(v,e)+'<span class="ttnav-menu-chevron" aria-hidden="true">›</span>';return item;
};
const adaptHeader=(header,lang)=>{
 if(!header)return;
 const dropFor=k=>header.querySelector('summary a[href="#'+k+'"]')?.closest('details')?.querySelector('.ck-drop');
 const editorDrop=dropFor('news'),careDrop=dropFor('treatment'),aboutDrop=dropFor('about');
 if(!editorDrop||!careDrop||!aboutDrop)return;
 const parent=editorDrop.closest('details'),root=parent.querySelector('summary a');
 const locale=lang==='en'?'en':'vi';
 if(editorDrop.dataset.ttnavMenu!==locale||editorDrop.querySelectorAll('[data-ttnav-section]').length!==3){
  parent.classList.add('ttnav-editorial');
  editorDrop.dataset.ttnavMenu=locale;
  const label=locale==='en'?'News & health':'Tin & Sống khỏe';
  if(root.textContent!==label)root.textContent=label;
  const source=root.getAttribute('data-nav-url');
  const make=(key,vi,en)=>{
   const link=navEntry(key,vi,en);
   if(source){
    const u=new URL(source,location.href);u.searchParams.set('page',key);
    link.href=u.pathname+u.search;link.dataset.navRaw=link.getAttribute('href');link.dataset.navUrl=u.href;
    link.dataset.navUnit='tth';link.dataset.navStatus='configured';link.dataset.navAction='page';
   }
   return link;
  };
  editorDrop.replaceChildren(...menuLinks.map(x=>{const link=make(...x);link.dataset.ttnavSection=x[0];return link;}));
  for(const [target,k,v,e] of [[careDrop,'programs','Chương trình & ưu đãi','Programmes & offers'],[aboutDrop,'med-reviews','Trải nghiệm khách hàng','Customer experience']]){
   if(!target.querySelector('a[data-nav="'+k+'"],a[href="#'+k+'"]'))target.append(make(k,v,e));
  }
   const guideAnchor=header.querySelector('summary a[href="#care"],summary a[href="#guide"],summary a[href*="page=guide"]');
   const visitDrop=guideAnchor?.closest('details')?.querySelector('.ck-drop');
   if(visitDrop){
    const isContact=a=>{
     const raw=(a.getAttribute('href')||'').trim(), fixed=a.dataset.nav||'';
     if(['tt-contact','tth-contact-info','contact'].includes(fixed)||a.hasAttribute('data-tth-contact'))return true;
     if(['#tt-contact','#tth-contact-info','#contact'].includes(raw))return true;
     try {const u=new URL(raw,location.href);return u.origin===location.origin&&['tt-contact','contact'].includes(u.searchParams.get('page'));}catch{return false;}
    };
    const matches=[...visitDrop.querySelectorAll('a')].filter(isContact);
    const action=matches.find(a=>a.dataset.nav==='tt-contact')||make('tt-contact','Liên hệ','Contact');
    if(!action.isConnected){if(matches[0])matches[0].replaceWith(action);else visitDrop.append(action);}
    for(const a of matches)if(a!==action)a.remove();
   }
   if(!aboutDrop.querySelector('[data-nav="gallery"]'))aboutDrop.append(make('gallery','Thư viện ảnh','Photo gallery')); }
};
const reviews=page('med-reviews');if(reviews&&!reviews.content.querySelector('.ttas-explanation'))reviews.content.prepend(document.createRange().createContextualFragment(wrap('<section class="ttas-entry ttas-explanation ttreview-published">'+headline('Chia sẻ đã công bố','Published customer experiences')+experienceCards+attribution+p('Bệnh viện tiếp nhận câu hỏi và góp ý về việc đặt lịch, hướng dẫn đến khám và quá trình hỗ trợ. Vui lòng dùng các kênh liên hệ bên dưới.','The hospital welcomes questions and feedback about booking, visit guidance and support. Please use the contact channels below.')+'</section>')));
// The research and contact data stay unchanged. This layer is scoped to this microsite.

const apply=(key,classes,html='')=>{
 const t=page(key);if(!t)return;
 const shell=document.createElement('div');shell.className='ttinside '+classes;shell.dataset.ttPage=key;
 shell.append(t.content);if(html)shell.insertAdjacentHTML('beforeend',html);t.content.append(shell);
};
const nextLinks=(links)=>'<nav class="ttinside-next">'+headline('Đi tiếp','Next steps','h2')+'<div>'+links.map(([key,v,e])=>a(key,v,e,'ttinside-link')).join('')+'</div></nav>';
const book=['med-book','Đặt lịch thăm khám','Book a visit'];
const guide=['guide','Hướng dẫn đến khám','Plan your visit'];
const docs=['doctors','Xem đội ngũ bác sĩ','Meet our clinicians'];
const offers=['programs','Chương trình & ưu đãi','Programmes and offers'];
const dentalNav=['care-dentistry','Răng Hàm Mặt','Dentistry and Maxillofacial Care'];
const aestheticNav=['care-aesthetics','Phẫu thuật tạo hình thẩm mỹ','Aesthetic Plastic Surgery'];
// Use original directory portraits, not illustrative clinicians.
const ddir=page('doctors');
if(ddir){
 const head=ddir.content.querySelector('.ttas-intro');
 head?.querySelector('figure')?.remove();
 if(head)head.classList.add('ttinside-directory-lead');
 const oldTitle=ddir.content.querySelector('.med-wrap > h2');
 if(oldTitle)oldTitle.hidden=true;
 for(const link of ddir.content.querySelectorAll('a.tth-doctor-with-photo[href^="#med-doctor-"]')){
  const prof=page(link.getAttribute('href').slice(1));
  const img=link.querySelector('img');const block=prof?.content.querySelector('.med-wrap');
  if(!img||!block)continue;
  const wrapper=document.createElement('div');wrapper.className='ttinside-profile-top';
  const copy=document.createElement('div');copy.className='ttinside-profile-copy';
  copy.append(...block.childNodes);
  const portrait=document.createElement('figure');portrait.className='ttinside-portrait';
  const approved=copy.querySelector('img')||img.cloneNode();approved.removeAttribute('style');portrait.append(approved);
  const profileTitle=copy.querySelector('h2');if(profileTitle)profileTitle.innerHTML=bi('Thông tin chuyên môn','Clinical profile');
  wrapper.append(portrait,copy);block.append(wrapper);
 }
}

const readContact=(node)=>[...node?.querySelectorAll('a[href^="tel:"]')??[]].find(x=>/^tel:\+?[0-9]+$/.test(x.getAttribute('href')));
const bookPanel=page('med-book')?.content.querySelector('.med-wrap');
if(bookPanel){
 const tel=readContact(bookPanel);const originalEmail=bookPanel.querySelector('a[href^="mailto:"]')?.outerHTML??'';
 if(tel){
  bookPanel.classList.add('ttvisit-book-panel');
  bookPanel.innerHTML='<section class="ttvisit-sheet"><div>'+tagline('Đặt lịch qua tổng đài','Appointments by phone')+headline('Gọi để xác nhận lịch khám','Call to confirm your appointment')+
   p('Tổng đài hỗ trợ chọn chuyên khoa, hỏi lịch bác sĩ và xác nhận thời gian đến. Website không xác nhận lịch trực tuyến.','The hospital can help you choose a specialty, check a clinician’s availability and confirm when to arrive. This website does not confirm appointments online.')+
   '<div class="ttvisit-context" hidden></div>'+ 
   '<a class="ttvisit-hotline" href="'+escape(tel.getAttribute('href'))+'">'+bi('Gọi 094 996 7337','Call 094 996 7337')+'</a>'+
   '</div><div class="ttvisit-steps">'+headline('Ba điều nên hỏi khi gọi','What to ask when you call','h3')+
   '<ol><li>'+bi('Chuyên khoa hoặc dịch vụ phù hợp.','Which specialty or service to choose.')+'</li><li>'+bi('Lịch bác sĩ và thời gian tiếp nhận.','Clinician availability and arrival time.')+'</li><li>'+bi('Giấy tờ cần mang, BHYT và chi phí dự kiến.','Documents to bring, insurance and estimated fees.')+'</li></ol></div></section>'+
   '<div class="ttvisit-shortcuts">'+a('guide','Địa chỉ và hướng dẫn đến khám','Address and visit guide')+a('doctors','Xem bác sĩ','Meet our clinicians')+originalEmail+'</div>';
 }
}
const guidePage=page('guide')?.content;
if(guidePage){
 const blocks=guidePage.querySelectorAll('.med-wrap');const address=blocks[0];const insurance=blocks[1];
 if(address){
  address.classList.add('ttvisit-address');
  for(const self of address.querySelectorAll('a[href="#guide"]'))self.remove();
  const buttons=address.querySelector('.med-actions');
  if(buttons)buttons.insertAdjacentHTML('beforeend',a('facilities','Xem cơ sở và hình ảnh','See the facility and photographs','button outline'));
 }
 if(insurance)insurance.classList.add('ttvisit-insurance');
}
// One verified location and contact record across the TTTH visit journey.
const ttLocation={
 vi:'Số 28 Nguyễn Sỹ Sách, phường Thành Vinh, tỉnh Nghệ An',
 en:'28 Nguyen Sy Sach Street, Thanh Vinh Ward, Nghe An Province',
 tel:'0949967337',
 display:'094 996 7337',
 email:'phongmarketing.na1@tthgroup.vn',
 coordinates:'18.6863701,105.6782271',
 mapsCid:'18049536485277305921'
};
const directions='https://www.google.com/maps/dir//B%E1%BB%86NH+VI%E1%BB%86N+TH%C3%81I+TH%C6%AF%E1%BB%A2NG+HO%C3%80NG+28+Nguy%E1%BB%85n+S%E1%BB%B9+S%C3%A1ch+H%C6%B0ng+B%C3%ACnh+Th%C3%A0nh+ph%E1%BB%91+Vinh,+Ngh%E1%BB%87+An/@18.6863691,105.6782337,16z/data=!4m8!4m7!1m0!1m5!1m1!1s0x3139cfa680f69351:0xfa7cd5cd85680c41!2m2!1d105.6782337!2d18.6863691';
const embedMap='https://www.google.com/maps?cid='+ttLocation.mapsCid+'&output=embed';
const callLink=(c='ttloc-main')=>'<a class="'+c+'" href="tel:'+ttLocation.tel+'">'+bi('Gọi '+ttLocation.display,'Call '+ttLocation.display)+'</a>';
const mapLink=(c='ttloc-secondary')=>'<a class="'+c+'" href="'+escape(directions)+'" target="_blank" rel="noopener noreferrer">'+bi('Chỉ đường trên Google Maps','Directions on Google Maps')+'</a>';
const mapReveal=()=>'<details class="ttloc-map"><summary>'+bi('Xem bản đồ tại đây','Show the map here')+'</summary><div><p>'+bi('Không tải được bản đồ? Mở chỉ đường trực tiếp trên Google Maps.','If the map does not load, open directions directly in Google Maps.')+'</p>'+mapLink()+'</div></details>';
const addressLine=()=>'<address>'+bi(ttLocation.vi,ttLocation.en)+'</address>';
const locationPhoto=(name,v,e)=>'<figure class="ttloc-photo"><a href="'+asset(name)+'" target="_blank" rel="noopener" aria-label="'+escape(v)+'"><img src="'+asset(name)+'" alt="" decoding="async" loading="lazy"></a><figcaption>'+bi(v,e)+'</figcaption></figure>';
const facade=()=>locationPhoto('hospital-exterior','Mặt tiền bệnh viện trên đường Nguyễn Sỹ Sách','Hospital exterior on Nguyen Sy Sach Street');
const teamPhoto=()=>locationPhoto('hospital-team-archive','Ảnh tư liệu đội ngũ trước lối vào bệnh viện','Archive photo of the hospital team at the entrance');
const infoNav=(items)=>'<nav class="ttloc-actions">'+items.join('')+'</nav>';
const contactInfo='<section class="ttloc contact-location"><div class="ttloc-intro">'+facade()+'<div class="ttloc-copy">'+tagline('Địa chỉ bệnh viện','Hospital address')+
 headline('Liên hệ và đến khám','Contact and directions')+addressLine()+
 p('Gọi tổng đài để xác nhận buổi khám, lịch bác sĩ và giấy tờ cần mang.','Call the hospital to confirm your visit, clinician availability and the documents you should bring.')+
 infoNav([callLink(),mapLink()])+mapReveal()+'</div></div>'+
 '<div class="ttloc-grid"><section>'+headline('Đặt lịch hoặc hỏi về dịch vụ','Appointments and service enquiries','h3')+
 p('Trang web không tự xác nhận đặt lịch. Tổng đài hỗ trợ xác nhận lịch và trả lời về dịch vụ.','The website does not confirm appointments. Call the hospital to confirm a time or ask about services.')+
 a('med-book','Xem hướng dẫn đặt lịch','How to book','ttloc-secondary')+'</section>'+
 '<section>'+headline('Liên hệ qua email','Contact by email','h3')+
 '<a class="ttloc-email" href="mailto:'+ttLocation.email+'">'+ttLocation.email+'</a>'+
 p('Dùng cho câu hỏi chung hoặc góp ý. Không gửi bệnh án hay thông tin sức khỏe cá nhân qua email này.','For general enquiries or feedback. Do not send medical records or personal health information to this address.')+'</section></div>'+
 infoNav([a('guide','Hướng dẫn khám và BHYT','Visit and insurance guide','ttloc-secondary'),a('facilities','Xem cơ sở và hình ảnh','See facilities and photographs','ttloc-secondary')])+'</section>';
const facilityContent='<section class="ttloc facility-location"><div class="ttloc-intro">'+facade()+'<div class="ttloc-copy">'+tagline('Cơ sở khám, chữa bệnh','Hospital location')+
 headline('Cơ sở tại Thành Vinh','Thanh Vinh location')+addressLine()+
 p('Xem ảnh mặt tiền để nhận biết lối vào. Nếu chưa rõ nơi tiếp nhận hoặc cần hỗ trợ khi đến, vui lòng gọi tổng đài.','Use the exterior photograph to recognise the entrance. Call the hospital if you need help finding reception or planning your arrival.')+
 infoNav([mapLink('ttloc-main'),a('tt-contact','Xem thông tin liên hệ','Contact information','ttloc-secondary')])+mapReveal()+'</div></div>'+
 '<div class="ttloc-grid"><section>'+headline('Không gian và đội ngũ','Facility and staff','h3')+
 p('Xem ảnh mặt tiền và ảnh tư liệu của bệnh viện ở kích thước lớn.','View a larger version of the exterior and hospital archive photographs.')+a('gallery','Mở thư viện ảnh','Open photo gallery','ttloc-secondary')+'</section>'+
 '<section>'+headline('Chuẩn bị trước khi đến','Before your visit','h3')+
 p('Kiểm tra lịch tiếp nhận, giấy tờ cần mang và thông tin BHYT trước khi đến khám.','Check clinician availability, required documents and health insurance information before travelling.')+
 a('guide','Xem hướng dẫn khám','Plan your visit','ttloc-secondary')+'</section></div></section>';
const galleryContent='<section class="ttloc ttloc-gallery">'+headline('Hình ảnh thực tế tại bệnh viện','Photographs of the hospital')+
 p('Chọn ảnh để xem kích thước lớn.','Open a photograph to view it at full size.')+
 '<div class="ttloc-gallery-grid">'+facade()+teamPhoto()+'</div>'+
 infoNav([a('facilities','Về Cơ sở vật chất','Back to facilities','ttloc-secondary'),a('tt-contact','Liên hệ và chỉ đường','Contact and directions','ttloc-secondary')])+'</section>';
const techContent='<section class="ttloc ttloc-tech"><div class="ttloc-copy">'+tagline('Cơ sở vật chất','Facilities')+
 headline('Thiết bị phục vụ hai chuyên khoa','Technology supporting both specialties')+
 p('Các nhóm kỹ thuật được bệnh viện giới thiệu. Bác sĩ sẽ tư vấn phương án và thiết bị phù hợp sau khi thăm khám.','These are technologies described by the hospital. The clinician can discuss suitable options and equipment after assessing your needs.')+'</div>'+
 '<div class="ttloc-grid"><section>'+tagline('Răng Hàm Mặt','Dentistry and Maxillofacial Care')+headline('Chẩn đoán hình ảnh và lập kế hoạch Implant','Imaging and implant planning','h3')+
 p('Chẩn đoán CT 3D và kỹ thuật lập kế hoạch cấy ghép có hướng dẫn.','3D CT imaging and guided dental implant planning.')+
 a('med-service-102','Xem dịch vụ Implant','Explore dental implants','ttloc-secondary')+'</section>'+
 '<section>'+tagline('Phẫu thuật tạo hình thẩm mỹ','Aesthetic Plastic Surgery')+headline('Thiết bị hỗ trợ phẫu thuật tạo hình','Technology for aesthetic surgery','h3')+
 p('Bệnh viện giới thiệu hệ thống phẫu thuật, hỗ trợ gây mê hồi sức và công nghệ Body-Jet cho một số chỉ định tạo hình cơ thể.','The hospital describes its surgical and anaesthesia facilities and Body-Jet technology for selected body contouring procedures.')+
 a('med-service-110','Tìm hiểu dịch vụ tạo hình cơ thể','Explore body contouring','ttloc-secondary')+'</section></div>'+
 infoNav([a('facilities','Xem cơ sở vật chất','See the facility','ttloc-secondary'),a('med-book','Liên hệ tư vấn','Contact the hospital','ttloc-secondary')])+'</section>';
insert('facilities','Cơ sở vật chất','Facilities',facilityContent);
insert('med-facility','Cơ sở khám, chữa bệnh','Hospital location',facilityContent);
insert('tt-contact','Liên hệ','Contact',contactInfo);
insert('gallery','Thư viện ảnh','Photo gallery',galleryContent);
insert('med-equipment','Công nghệ và thiết bị','Technology and equipment',techContent);

if(guidePage){
 const legacyForm=guidePage.querySelector('#tth-contact-info');
 if(legacyForm)legacyForm.outerHTML='<section id="tth-contact-info" class="ttloc-guide-contact">'+headline('Cần hỗ trợ trước khi đến?','Need help before your visit?')+infoNav([mapLink(),a('tt-contact','Mở thông tin liên hệ','Contact and directions','ttloc-secondary')])+'</section>';
}
if(bookPanel){
 const links=bookPanel.querySelector('.ttvisit-shortcuts');
 if(links){links.querySelector('a[href^="mailto:"]')?.remove();links.insertAdjacentHTML('beforeend',a('tt-contact','Liên hệ và chỉ đường','Contact and directions'));}
}
// Fee schedules, insurance and patient rights remain distinct.
const costLink=(k,v,e)=>a(k,v,e,'ttloc-secondary');
const govRights='https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/3/26-vbhn-vpqh.pdf';
const govInsurance='https://baohiemxahoi.gov.vn/tintuc/Pages/cai-cach-chinh-sach-bhxh.aspx?CateID=0&ItemID=26307';
const authorLink=(url,v,e)=>'<a class="ttloc-secondary" href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+bi(v,e)+'</a>';
const feeHero=(tagV,tagE,titleV,titleE,descV,descE,links)=>'<header class="ttfee-head">'+tagline(tagV,tagE)+headline(titleV,titleE)+p(descV,descE)+(links?infoNav(links):'')+'</header>';
const feeCard=(labelV,labelE,titleV,titleE,descV,descE,links='')=>'<article class="ttfee-card">'+tagline(labelV,labelE)+headline(titleV,titleE,'h3')+p(descV,descE)+(links?infoNav(links):'')+'</article>';
const list=(entries)=>'<ul class="ttfee-list">'+entries.map(([v,e])=>'<li>'+bi(v,e)+'</li>').join('')+'</ul>';
const costD=costLink('care-dentistry','Xem dịch vụ Răng Hàm Mặt','Explore Dentistry');
const costA=costLink('care-aesthetics','Xem dịch vụ tạo hình thẩm mỹ','Explore Aesthetic Plastic Surgery');
const feeNav=costLink('med-prices','Xem thông tin chi phí','See costs and fee schedules');
const insureNav=costLink('med-insurance','Xem hướng dẫn BHYT','Health insurance guide');
const visitNav=costLink('guide','Về hướng dẫn khám','Back to visit guide');
const contactNav=costLink('tt-contact','Xem kênh liên hệ','Contact information');
const archivedPriceDocs=[...page('med-prices')?.content.querySelectorAll('details.tth-content-pdf')??[]].map((doc,i)=>{
 const f=doc.querySelector('a[href$=".pdf"]');
 if(!f)return '';
 const u=f.getAttribute('href');
 if(!/^\.\/hospital-media\/tth-[a-z-]+\.pdf$/.test(u))return '';
 const title=i===0?['Bảng giá Răng Hàm Mặt (35 trang)','Dental fee schedule (35 pages)']:['Bảng giá Thẩm mỹ (40 trang)','Aesthetic fee schedule (40 pages)'];
 return '<a class="ttloc-secondary" href="'+escape(u)+'" target="_blank" rel="noopener noreferrer">'+bi(...title)+'</a>';
}).filter(Boolean);
const archive=archivedPriceDocs.length?'<details class="ttfee-disclosure"><summary>'+bi('Hồ sơ giá công bố ngày 11/01/2023','Fee schedules published on 11 January 2023')+'</summary><div>'+
 p('Tài liệu lưu trữ để tham khảo, không phải báo giá hiện hành. Mở PDF gốc để xem đầy đủ danh mục.','Archive documents for reference, not current quotations. Open the original PDF for the complete schedule.')+
 infoNav(archivedPriceDocs)+'</div></details>':'';
insert('med-prices','Chi phí và bảng giá','Costs and fee schedules','<section class="ttloc ttfee">'+
 feeHero('Chi phí khám, chữa bệnh','Treatment costs','Kiểm tra chi phí trước khi đặt lịch','Check costs before booking','Hai bản giá lưu trữ ở cuối trang không dùng làm báo giá hiện hành. Gọi bệnh viện để xác nhận mức áp dụng cho dịch vụ và thời điểm khám.','The two archive schedules below are not current quotations. Call the hospital to confirm the applicable price for your service and appointment date.',[callLink(),insureNav])+
 '<div class="ttfee-grid">'+
 feeCard('Răng Hàm Mặt','Dentistry','Khám, điều trị và phục hình răng','Dental care and restorations','Hỏi giá khám, chụp phim, vật liệu và những bước điều trị đi kèm. Nếu dự kiến dùng BHYT, hỏi bệnh viện về phần được thanh toán và phần có thể phải tự trả.','Ask about the examination, imaging, materials and related procedures. If you plan to use health insurance, ask which costs may be covered and which you may pay yourself.',[costD])+
 feeCard('Phẫu thuật tạo hình thẩm mỹ','Aesthetic Plastic Surgery','Tư vấn và chi phí theo phương án','Consultation and procedure costs','Hỏi khoản nào đã bao gồm trong báo giá, ví dụ thăm khám, xét nghiệm, gây mê hoặc chăm sóc theo dõi, tùy phương án bác sĩ tư vấn.','Ask what is included, such as consultations, tests, anaesthesia or follow-up, depending on the procedure discussed with your clinician.',[costA])+'</div>'+
 archive+'</section>');
const insuranceSteps=[
 ['Giấy tờ BHYT.','Health insurance details.','Chuẩn bị thông tin thẻ BHYT còn giá trị, bản giấy hoặc bản điện tử. Nếu thẻ chưa có ảnh hoặc dùng mã số BHYT, chuẩn bị giấy tờ chứng minh nhân thân phù hợp.','Bring valid insurance details in paper or digital form. If the card does not have a photo or you use a member number, bring appropriate identification.'],
 ['Chuyển cơ sở hoặc tái khám.','Transfers and follow-up.','Mang phiếu chuyển cơ sở hoặc giấy hẹn khám lại nếu lần khám của bạn thuộc trường hợp cần sử dụng.','Bring a referral or follow-up appointment document if applicable to your visit.'],
 ['Xác nhận phạm vi và chi phí.','Confirm coverage and costs.','Nói rõ dịch vụ dự kiến khi gọi. Tại quầy tiếp nhận, đề nghị kiểm tra quyền lợi theo hồ sơ và hỏi khoản có thể phải tự trả.','Tell the hospital which service you are considering. At reception, ask staff to check your documents and explain potential out-of-pocket costs.']
];
insert('med-insurance','Khám bảo hiểm y tế','Health insurance visits','<section class="ttloc ttfee">'+
 feeHero('Bảo hiểm y tế (BHYT)','Vietnamese health insurance','Chuẩn bị khi khám Răng Hàm Mặt bằng BHYT','Prepare for a dental visit with health insurance','Bệnh viện có hướng dẫn khám răng bằng BHYT. Phạm vi và mức thanh toán được kiểm tra theo hồ sơ và dịch vụ thực tế, không áp dụng chung cho mọi kỹ thuật.','The hospital provides guidance on dental visits with health insurance. Coverage is checked against your documents and the actual service and does not apply to every procedure.',[callLink(),feeNav])+
 '<ol class="ttfee-steps">'+insuranceSteps.map(([v,e,t,u])=>'<li>'+headline(v,e,'h3')+p(t,u)+'</li>').join('')+'</ol>'+
 '<section class="ttfee-note">'+headline('Đi cùng trẻ dưới 6 tuổi','Children under six','h3')+
 p('Theo hướng dẫn BHYT, có thể xuất trình thẻ giấy, thẻ điện tử hoặc mã số BHYT của trẻ. Nếu trẻ chưa được cấp thẻ, chuẩn bị giấy chứng sinh.','For a child under six, present the paper card, digital card or insurance number. If the child has not been issued a card, bring the birth certificate issued at delivery.')+
 infoNav([costD,visitNav,authorLink(govInsurance,'Hướng dẫn thủ tục của BHXH Việt Nam','Guidance from Vietnam Social Security')])+'</section></section>');
insert('med-rights','Quyền người bệnh và bảo mật','Patient rights and privacy','<section class="ttloc ttfee">'+
 feeHero('Thông tin dành cho người bệnh','Patient information','Những điều người bệnh có quyền được biết','What patients have the right to know','Trước khi quyết định, bạn có thể yêu cầu giải thích về tình trạng sức khỏe, lựa chọn khám hoặc điều trị và chi phí dự kiến.','Before deciding, you can ask for an explanation of your condition, care options and estimated costs.',[contactNav,feeNav])+
 '<div class="ttfee-grid ttfee-rights">'+
 feeCard('Thông tin và lựa chọn','Information and choices','Được giải thích trước khi quyết định','Information before deciding','Bạn có thể hỏi về phương pháp, các rủi ro cần lưu ý và lựa chọn phù hợp. Việc đồng ý hoặc từ chối thực hiện theo quy định và các trường hợp ngoại lệ của pháp luật.','Ask about the procedure, relevant risks and available options. Consent and refusal are governed by law, including statutory exceptions.')+
 feeCard('Riêng tư','Privacy','Được bảo mật thông tin sức khỏe','Confidential health information','Thông tin trong hồ sơ bệnh án và thông tin đời tư cần được bảo mật theo quy định. Không gửi bệnh án hoặc ảnh cá nhân qua kênh công khai.','Medical records and private information are protected under applicable law. Do not post records or personal photographs on public channels.')+
 feeCard('Chi phí và hồ sơ','Costs and records','Được hỏi rõ các khoản chi trả','Ask for an explanation of charges','Bạn có thể đề nghị giải thích chi tiết chi phí khám chữa bệnh và hỏi bệnh viện cách tiếp cận hồ sơ theo quy định.','Ask for an itemised explanation of charges and how to access your records under applicable procedures.')+
 feeCard('Phản hồi','Feedback','Gửi góp ý qua kênh riêng','Share feedback privately','Liên hệ bệnh viện để được hướng dẫn gửi góp ý, phản ánh hoặc yêu cầu giải thích sau buổi khám.','Contact the hospital for guidance on submitting feedback, reporting a concern or requesting an explanation after your visit.',[costLink('med-reviews','Cách gửi góp ý','How to share feedback')])+'</div>'+
 '<p class="ttfee-source">'+bi('Tham khảo: Chương II, Luật Khám bệnh, chữa bệnh (Văn bản hợp nhất 26/VBHN-VPQH).','Reference: Chapter II of the consolidated Law on Medical Examination and Treatment (26/VBHN-VPQH).')+'</p>'+
 infoNav([authorLink(govRights,'Đọc văn bản pháp luật','Read the legal text'),visitNav])+'</section>');
for(const [key,dental] of [['care-dentistry',true],['tt-dental',true],['care-aesthetics',false],['tt-aesthetic',false]]){
 const dest=page(key)?.content,lead=dest?.querySelector('.ttas-intro');
 if(lead)lead.insertAdjacentHTML('afterend','<div class="ttloc ttfee-specialty">'+
 headline('Chi phí và chuẩn bị trước khi khám','Costs and visit preparation')+
 infoNav([feeNav,...(dental?[insureNav]:[]),visitNav])+'</div>');
}
// Consolidated institutional and patient information. Avoid illustrative metrics and registrations.
const practiceNotice='https://datafiles.nghean.gov.vn/nan-ubnd/2882/quantritintuc20246/Thai%20thuong%20hoang638542999070333852.pdf';
const panel=(nameV,nameE,heroV,heroE,descV,descE,items,links='')=>'<section class="ttloc ttfee ttfinish">'+feeHero(nameV,nameE,heroV,heroE,descV,descE,links)+'<div class="ttfee-grid">'+items.join('')+'</div></section>';
const plain=(v,e,t,u,links='')=>'<article class="ttfee-card ttfinish-card">'+headline(v,e,'h3')+p(t,u)+(links?infoNav(links):'')+'</article>';
const qaInfo=costLink('med-quality','Chất lượng và an toàn','Quality and safety');
const practiceInfo=costLink('med-research','Đào tạo và hướng dẫn thực hành','Training and supervised practice');
const rightsInfo=costLink('med-rights','Quyền người bệnh và bảo mật','Patient rights and privacy');
const teamInfo=costLink('doctors','Đội ngũ bác sĩ','Meet our clinicians');
const followInfo=costLink('med-followup','Tái khám và theo dõi','Follow-up care');
const insuranceInfo=costLink('med-insurance','Hướng dẫn BHYT','Health insurance guide');
const scheduleInfo=costLink('programs','Xem chương trình hiện hành','See current programmes');
const clinicalNews=costLink('tt-hospital-news','Xem tin bệnh viện','Read hospital news');
const clinicalD=costLink('care-dentistry','Răng Hàm Mặt','Dentistry and Maxillofacial Care');
const clinicalA=costLink('care-aesthetics','Phẫu thuật Tạo hình Thẩm mỹ','Aesthetic Plastic Surgery');
const legalPractice=authorLink(practiceNotice,'Xem công bố của Sở Y tế Nghệ An','Read the Nghe An health authority notice');
const proofPage=panel('Năng lực y khoa','Clinical capabilities','Hai chuyên khoa tại một bệnh viện','Two specialties at one hospital','Tìm hiểu chuyên khoa, bác sĩ, cơ sở và các tài liệu đã công bố của bệnh viện.','Explore specialties, clinical profiles, the facility and published documents.',[
 plain('Răng Hàm Mặt','Dentistry and Maxillofacial Care','Khám và điều trị răng miệng, chỉnh nha, nha khoa trẻ em và phục hình.','Oral care, orthodontics, paediatric dentistry and restorative dentistry.',[clinicalD]),
 plain('Phẫu thuật Tạo hình Thẩm mỹ','Aesthetic Plastic Surgery','Trao đổi nhu cầu, lựa chọn phương án và chăm sóc sau can thiệp với bác sĩ.','Discuss your goals, suitable options and care after a procedure with a clinician.',[clinicalA]),
 plain('Đội ngũ và thiết bị','Clinicians and equipment','Xem hồ sơ bác sĩ theo chuyên môn và nhóm thiết bị phục vụ khám, điều trị.','Browse clinicians by specialty and equipment used in care.',[teamInfo,costLink('med-equipment','Công nghệ và thiết bị','Technology and equipment')]),
 plain('Giấy phép và điều kiện thực hành','Licensing and supervised practice','Thông báo năm 2024 của Sở Y tế Nghệ An dẫn Giấy phép hoạt động số 16/BYT-GPHĐ do Bộ Y tế cấp ngày 31/12/2023.','The 2024 Nghe An health authority notice records operating licence 16/BYT-GPHĐ, issued by the Ministry of Health on 31 December 2023.',[legalPractice,practiceInfo])
 ],[qaInfo]);
insert('med-proof','Năng lực y khoa','Clinical capabilities',proofPage);
const qualityPage=panel('Chất lượng và an toàn','Quality and safety','An toàn trong quá trình thăm khám','Safety during your visit','Những việc người bệnh có thể làm để hiểu rõ phương án, chuẩn bị đúng và biết khi nào cần liên hệ.','Practical steps to understand your proposed care, prepare for it and get help when needed.',[
 plain('Trước khi thực hiện kỹ thuật','Before a procedure','Trao đổi về thuốc đang dùng, dị ứng và tiền sử điều trị. Xác nhận với bác sĩ phương án, rủi ro cần biết và những việc phải chuẩn bị.','Discuss medication, allergies and treatment history. Confirm the proposed procedure, relevant risks and how to prepare.',[rightsInfo]),
 plain('Hướng dẫn sau điều trị','Aftercare instructions','Hỏi bác sĩ về chăm sóc tại nhà, dấu hiệu cần liên hệ và thời điểm tái khám. Làm theo hướng dẫn dành riêng cho ca của bạn.','Ask your clinician about care at home, when to seek help and when to return. Follow the instructions for your own case.',[followInfo]),
 plain('Chất lượng chuyên môn','Clinical competency','Bệnh viện công bố đã tổ chức sát hạch năng lực chuyên môn cho cán bộ, nhân viên từ ngày 8 đến 10/12/2026.','The hospital reported holding a staff competency assessment from 8 to 10 December 2026.',[costLink('hospital-news-0','Đọc tin sát hạch','Read the assessment update')]),
 plain('Phản hồi và hỗ trợ','Feedback and support','Gửi góp ý qua kênh riêng. Trường hợp cấp cứu, gọi 115 hoặc đến cơ sở cấp cứu gần nhất.','Share feedback privately. For an emergency, call 115 or go to the nearest emergency facility.',[costLink('med-reviews','Cách gửi góp ý','How to share feedback'),contactNav])
 ],[visitNav]);
insert('med-quality','Chất lượng và an toàn người bệnh','Quality and patient safety',qualityPage);
insert('safety','Chất lượng và an toàn','Quality and safety',qualityPage);
insert('med-research','Đào tạo và hướng dẫn thực hành','Training and supervised practice',panel('Năng lực chuyên môn','Clinical capabilities','Đào tạo và hướng dẫn thực hành','Training and supervised practice','Xem các hoạt động đào tạo và phạm vi hướng dẫn thực hành đã được công bố.','See published training activities and scope for supervised practice.',[
 plain('Cơ sở hướng dẫn thực hành','Supervised practice facility','Thông báo của Sở Y tế Nghệ An năm 2024 ghi nhận ba chức danh: bác sĩ Răng Hàm Mặt, điều dưỡng nha khoa và kỹ thuật phục hình răng.','The Nghe An health authority notice in 2024 lists dental physicians, dental nurses and dental prosthetics technicians.',[legalPractice]),
 plain('Sát hạch chuyên môn 2026','2026 competency assessment','Đợt sát hạch diễn ra từ ngày 8 đến 10/12/2026. Xem bản tin để biết nội dung bệnh viện đã công bố.','The assessment took place from 8 to 10 December 2026. Read the hospital’s published update.',[costLink('hospital-news-0','Đọc bản tin','Read the update')])
 ],[costLink('med-cooperation','Liên hệ hợp tác chuyên môn','Professional enquiries')]));
insert('med-cooperation','Hợp tác chuyên môn','Professional collaboration',panel('Dành cho cơ sở và đối tác','For institutions and partners','Trao đổi về hợp tác chuyên môn','Discuss professional collaboration','Tổ chức quan tâm có thể liên hệ bệnh viện để trao đổi phạm vi, đầu mối và hồ sơ liên quan.','Organisations can contact the hospital to discuss scope, points of contact and required documentation.',[
 plain('Đào tạo và hướng dẫn thực hành','Training and supervised practice','Xem phạm vi đã được công bố trước khi gửi đề nghị. Việc tiếp nhận thực hành cần được bệnh viện xác nhận.','Review the published scope before making an enquiry. The hospital must confirm acceptance of trainees.',[practiceInfo]),
 plain('Trao đổi, phối hợp chuyên môn','Professional cooperation','Khi liên hệ, nêu tên tổ chức, nội dung cần phối hợp, thời gian dự kiến và thông tin đầu mối. Không gửi bệnh án hay thông tin khách hàng qua email chung.','Include your organisation, scope, proposed dates and contact details. Do not send patient records or other private information to the general inbox.',[contactNav])
 ]));
const journeyItems=[
 plain('Chuẩn bị trước buổi khám','Before your visit','Mang theo giấy tờ và hồ sơ liên quan; chuẩn bị danh sách thuốc đang dùng và những câu hỏi muốn trao đổi.','Bring the documents and records relevant to your visit, a medication list and any questions you want to ask.',[visitNav,insuranceInfo]),
 plain('Trao đổi khi khám','At your consultation','Hỏi về lựa chọn điều trị, phương án phù hợp, chi phí dự kiến và thời điểm cần tái khám.','Ask about suitable treatment options, likely costs and when to return.',[feeNav,rightsInfo]),
 plain('Theo dõi sau điều trị','After treatment','Lưu hướng dẫn bác sĩ đã cung cấp. Nếu không rõ cách chăm sóc hoặc thời điểm tái khám, gọi bệnh viện để được hướng dẫn.','Keep your clinician’s instructions. If you are unsure about aftercare or follow-up, call the hospital.',[followInfo]),
 plain('Khi cần hỗ trợ','When you need help','Gọi bệnh viện nếu cần hỏi lại hướng dẫn. Nếu có tình huống cấp cứu, gọi 115 hoặc đến cơ sở cấp cứu gần nhất.','Call the hospital if you have questions about your instructions. For emergencies, call 115 or go to the nearest emergency facility.',[contactNav])
];
const careJourney=panel('Hướng dẫn người bệnh','Patient guide','Chuẩn bị, thăm khám và theo dõi','Preparation, consultation and follow-up','Hướng dẫn chung để chuẩn bị câu hỏi. Cách chăm sóc cụ thể phải theo chỉ định của bác sĩ.','Use this as a general guide; follow the instructions given by your clinician.',journeyItems,[callLink(),teamInfo]);
insert('care','Chăm sóc trước và sau khám','Before and after your visit',careJourney);
insert('med-case','Hành trình thăm khám','Your care journey',careJourney);
insert('med-followup','Tái khám và theo dõi','Follow-up and monitoring',panel('Sau khám và điều trị','After your visit','Xác nhận lịch tái khám','Confirm your follow-up','Dùng lịch hẹn và hướng dẫn của bác sĩ. Website chưa gửi nhắc lịch tự động hay xác nhận lịch trực tuyến.','Follow the instructions from your clinician. This website does not send automatic reminders or confirm appointments.',[
 plain('Chuẩn bị hồ sơ theo dõi','Prepare follow-up records','Khi gọi, chuẩn bị ngày khám, ngày hẹn và nội dung cần hỏi; mang hồ sơ hoặc kết quả được dặn đến buổi tái khám.','Have your visit date, follow-up date and questions ready when you call. Bring any records or results your clinician requested.',[contactNav]),
 plain('Đổi lịch hoặc có thắc mắc','Rescheduling and questions','Liên hệ bệnh viện để xác nhận thời gian và chuyên khoa cần tái khám, không gửi thông tin sức khỏe vào biểu mẫu công khai.','Contact the hospital to confirm the timing and specialty for follow-up; do not share personal health information in public forms.',[costLink('med-book','Hướng dẫn đặt lịch','How to book')])
 ],[callLink()]));
insert('med-outcomes','Theo dõi kết quả điều trị','Monitoring treatment outcomes',panel('Thông tin người bệnh','Patient information','Trao đổi về kết quả và theo dõi','Discuss outcomes and follow-up','Kết quả cần được bác sĩ đánh giá theo từng người bệnh. Không dùng phản hồi cá nhân thay cho đánh giá chuyên môn hay dự đoán kết quả.','Outcomes should be assessed for each patient by their clinician. Individual experiences are not clinical evidence or a prediction of results.',[
 plain('Đánh giá tại buổi tái khám','Assessment at follow-up','Hỏi bác sĩ về mục tiêu theo dõi, thời điểm đánh giá và những việc cần chuẩn bị trước khi đến.','Ask your clinician about follow-up goals, timing and what to bring.',[followInfo]),
 plain('Góp ý về trải nghiệm','Feedback about your experience','Nếu muốn phản hồi về quá trình chăm sóc, sử dụng đầu mối tiếp nhận riêng của bệnh viện.','Use the hospital’s private contact channel to give feedback about your care.',[costLink('med-reviews','Gửi góp ý','Share feedback')])
 ]));
insert('med-program-register','Hỏi lịch chương trình','Programme enquiries',panel('Chương trình và ưu đãi','Programmes and offers','Xác nhận chương trình trước khi tham gia','Confirm a programme before attending','Website không xác nhận suất đăng ký. Liên hệ để kiểm tra chương trình, thời gian, điều kiện và chi phí nếu có.','The website does not confirm places. Contact the hospital to check dates, eligibility and any costs.',[
 plain('Xem thông báo hiện hành','View current announcements','Ưu đãi có điều kiện và thời hạn riêng. Không sử dụng bài tin cũ để đăng ký.','Offers have individual terms and end dates. Past news is not an invitation to register.',[scheduleInfo,clinicalNews]),
 plain('Liên hệ trực tiếp','Contact the hospital','Tổng đài hỗ trợ xác nhận chương trình đang tiếp nhận.','The hospital can confirm which programmes are currently accepting enquiries.',[callLink(),contactNav])
 ]));
for(const legacy of ['med-program-0','med-program-1','med-program-2','med-program-3','med-program-4','med-program-5','med-program-6']){
 insert(legacy,'Thông tin chương trình','Programme information','<section class="ttloc ttfee ttfinish">'+feeHero('Chương trình và ưu đãi','Programmes and offers','Xem lịch đang tiếp nhận','Check currently available programmes','Trang này không xác nhận một sự kiện đang mở đăng ký. Xem mục Chương trình & ưu đãi hoặc liên hệ bệnh viện.','This page does not confirm an event is currently accepting registrations. See Programmes and offers or contact the hospital.',[scheduleInfo,callLink()])+'</section>');
}
const guidance='<section class="ttloc ttfee ttfinish ttvisit-address">'+feeHero('Hướng dẫn đến khám','Plan your visit','Chuẩn bị trước khi đến bệnh viện','Prepare for your hospital visit','Chọn chuyên khoa, xác nhận giờ tiếp nhận và kiểm tra giấy tờ cần mang.','Choose a specialty, confirm reception times and check which documents to bring.',[callLink(),mapLink()])+'<div class="ttfee-grid">'+
 plain('Địa chỉ bệnh viện','Hospital address',ttLocation.vi,ttLocation.en,[contactNav,costLink('facilities','Xem cơ sở và hình ảnh','See facilities and photographs')])+
 '<div class="ttvisit-insurance">'+plain('Giấy tờ khám và BHYT','Visit documents and health insurance','Mang giấy tờ nhận diện, hồ sơ điều trị liên quan và giấy tờ BHYT nếu dự định sử dụng.','Bring identification, relevant records and health insurance details if you plan to use them.',[insureNav,feeNav])+'</div>'+
 plain('Xác nhận lịch khám','Confirm an appointment','Gọi tổng đài để hỏi lịch bác sĩ và thời gian tiếp nhận. Website không tự xác nhận lịch.','Call to ask about clinician availability and reception times. The website does not confirm appointments.',[teamInfo,costLink('med-book','Hướng dẫn đặt lịch','How to book')])+
 plain('Sau buổi khám','After your visit','Lưu hướng dẫn của bác sĩ và kiểm tra thời điểm cần tái khám.','Keep the clinician’s instructions and confirm the date of your follow-up.',[followInfo,rightsInfo])+
 '</div><div id="tth-contact-info">'+infoNav([contactNav])+'</div></section>';
insert('guide','Hướng dẫn khám','Visit guide',guidance);
// Keep current programme access, without promoting sample legacy dates.
for(const g of home.querySelectorAll('.hc-program-grid')){
 const stale=[...g.querySelectorAll('.hc-program-card')].filter(card=>[...card.querySelectorAll('a[href]')].some(a=>/^#med-program-[0-6]$/.test(a.getAttribute('href'))));
 if(!stale.length)continue;
 for(const card of stale)card.remove();
 if(g.children.length)continue;
 const sec=g.closest('section'),head=sec?.querySelector('h2');
 if(head)head.innerHTML=bi('Chương trình và ưu đãi','Programmes and offers');
 const sub=sec?.querySelector('.un-head p');
 if(sub)sub.innerHTML=bi('Xem thông tin bệnh viện đang công bố và điều kiện áp dụng.','See published programmes, offers and their terms.');
 let more=sec?.querySelector('.un-head a[href="#programs"]');
 if(more){more.innerHTML=bi('Xem chương trình và ưu đãi ›','See programmes and offers ›');g.remove();}
 else{
  const a=document.createElement('a');a.className='med-button';a.href='#programs';
  a.innerHTML=bi('Xem chương trình và ưu đãi','See programmes and offers');
  g.replaceWith(a);
 }
}
const programs=page('programs');
if(programs)programs.content.prepend(document.createRange().createContextualFragment(wrap(promo)));
const reviewsInside=page('med-reviews');
if(reviewsInside){const block=reviewsInside.content.querySelector('.med-wrap');if(block)block.classList.add('ttinside-contact-panel');}
for(const t of frag.content.querySelectorAll('template[id^="tpl-"]')){
 const key=t.id.slice(4);
 if(key==='home')continue;
 if(key==='tt-dental'||key==='care-dentistry'){apply(key,'ttinside-specialty ttinside-dental',nextLinks([book,docs,offers,aestheticNav]));continue;}
 if(key==='tt-aesthetic'||key==='care-aesthetics'){apply(key,'ttinside-specialty ttinside-aesthetics',nextLinks([book,docs,offers,dentalNav]));continue;}
 if(key==='services'||key==='treatment'){apply(key,'ttinside-directory',nextLinks([book,docs,offers]));continue;}
 if(key==='doctors'){apply(key,'ttinside-doctors',nextLinks([guide,book]));continue;}
 if(/^med-doctor-\d+$/.test(key)){apply(key,'ttinside-profile',nextLinks([dentalNav,aestheticNav,guide]));continue;}
 if(/^med-service-\d+$/.test(key)){
  const title=window.tthMigrationTitles?.tth?.[key];
  const id=Number(key.split('-').pop());
  const isIndex=id===2||id===3;
  const name=t.content.querySelector('.tax-summary h2');
  if(title&&name&&!isIndex&&!t.content.querySelector('.ttas-detail')){
   name.innerHTML=bi(title[0],title[1]);name.closest('.tax-summary')?.classList.add('ttnamed-service');
  }
  const isDental=id===0||id===1||id===3||(id>=100&&id<=106);
  const group=isDental?dentalNav:aestheticNav;
  apply(key,'ttinside-service',nextLinks(isIndex?[group,docs,guide]:[group,book,guide]));continue;
 }
 if(/^health-article-\d+$/.test(key)){apply(key,'ttinside-reading');continue;}
 if(key==='programs'||key==='tt-implant-offer'){apply(key,'ttinside-programmes',nextLinks([dentalNav,aestheticNav,book]));continue;}
 if(key==='med-reviews'||key==='experience'){apply(key,'ttinside-reviews',nextLinks([guide,book]));continue;}
 if(key==='guide'||key.startsWith('care-book-')||['med-book','facilities','med-facility','med-prices','tt-contact','gallery'].includes(key)){apply(key,'ttinside-visit');continue;}
 apply(key,'ttinside-general');
}
d.body=frag.innerHTML;
const bootVisitContext=()=>{
 const app=document.getElementById('app');if(!app)return;
 const update=()=>{
  const route=new URLSearchParams(location.search);
  const editorialPage=route.get('page')||'home';
  if(route.get('site')==='tth'&&editorialPage==='guide'){
   for(const form of app.querySelectorAll('form')){
    if(!form.closest('.ttfinish'))form.remove();
   }
  }
  if(route.get('site')==='tth')adaptHeader(document.querySelector('header:has(nav.links)'),route.get('lang'));
  const journalSection=editorialPage==='tt-hospital-news'||editorialPage==='hospital-news-0'?'tt-hospital-news':
   ['community','tt-community-oral'].includes(editorialPage)?'community':
   editorialPage==='news'||editorialPage.startsWith('health-article-')||editorialPage==='tt-health-eyes'?'news':null;
  if(route.get('site')==='tth'&&journalSection){
   const rail=app.querySelector('.tth-rail-links');
   const railKey=journalSection+':'+route.get('lang');
   if(rail&&rail.dataset.ttnavEditorial!==railKey){
    rail.dataset.ttnavEditorial=railKey;
    const links=menuLinks.map(([key,vi,en])=>{
     const target=new URL(location.href);target.hash='';target.search='';
     target.searchParams.set('site','tth');target.searchParams.set('page',key);
     target.searchParams.set('lang',route.get('lang')==='en'?'en':'vi');
     const link=document.createElement('a');link.href=target.href;
     link.textContent=route.get('lang')==='en'?en:vi;
     if(key===journalSection)link.setAttribute('aria-current','page');
     return link;
    });
    rail.replaceChildren(...links);
   }
   for(const link of app.querySelectorAll('.ttjournal-nav a')){
    const selected=link.getAttribute('href')?.split('#').pop()===journalSection;
    if(selected&&link.getAttribute('aria-current')!=='page')link.setAttribute('aria-current','page');
    if(!selected&&link.hasAttribute('aria-current'))link.removeAttribute('aria-current');
   }
  }
  const el=app.querySelector('.ttvisit-context');if(!el)return;
  const ctx=new URLSearchParams(location.search).get('nav_object')??'';
  const title=/^med-(service|doctor)-\d+$/.test(ctx)?window.tthMigrationTitles?.tth?.[ctx]:null;
  if(!title||title.length!==2){el.hidden=true;delete el.dataset.context;return;}
  if(el.dataset.context!==ctx){
   el.dataset.context=ctx;el.innerHTML=bi('Nội dung đang quan tâm: ','Your enquiry: ')+bi(title[0],title[1]);
  }
  el.hidden=false;
 };
 const refresh=()=>requestAnimationFrame(update);
 app.addEventListener('click',e=>{
  const s=e.target.closest('.ttloc-map>summary');
  if(!s||new URLSearchParams(location.search).get('site')!=='tth')return;
  const map=s.parentElement;if(map.querySelector('iframe'))return;
  const fr=document.createElement('iframe');fr.src=embedMap;fr.title=document.documentElement.lang==='en'?'Map of the hospital location':'Bản đồ vị trí bệnh viện';
  fr.referrerPolicy='no-referrer';fr.loading='lazy';map.querySelector('div').prepend(fr);
 });
 const observer=new MutationObserver(refresh);
 observer.observe(app,{childList:true,subtree:true});
 const pageHeader=document.querySelector('header:has(nav.links)');if(pageHeader&&!app.contains(pageHeader))observer.observe(pageHeader,{childList:true,subtree:true});
 addEventListener('popstate',refresh);refresh();
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bootVisitContext,{once:true});
else bootVisitContext();

})(DATA);

