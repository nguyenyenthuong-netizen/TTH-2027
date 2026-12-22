/* Catalogue/dossier revision 2026-12-22, not clinical operating approval.
   Retains approved presentation, domain placeholders and route contracts. */
((sites)=>{
 const template=html=>{const t=document.createElement('template');t.innerHTML=html;return t;};
 const a=template(sites.architecture.body),c=template(sites.catalog.body),ad=a.content,cd=c.content;
 const get=id=>ad.querySelector('#'+id);
 const rule='Định hướng phân loại nhóm Nguyên: cơ sở từ 3 chuyên khoa trở lên thuộc mô hình Nguyên Bách; cơ sở 1–2 chuyên khoa định vị theo chuyên khoa chủ đạo. Giữ tên thương hiệu và phạm vi dự án đã được xác nhận; trường hợp khác quy tắc phải được xác nhận trước khi đổi thương hiệu. TTH Healthcare và Thái Thượng Hoàng có kiến trúc riêng. Mastersite tổng hợp tất cả chi nhánh và chuyên khoa; microsite chỉ hiển thị phạm vi của cơ sở tương ứng. Tên pháp lý, giấy phép và tình trạng hoạt động phải xác minh riêng.';
 const old='Trong nhóm thương hiệu Nguyên: cơ sở có từ 3 chuyên khoa trở lên';
 function rewriteRules(root){for(const p of root.querySelectorAll('p,div.note'))if(p.textContent.trim().startsWith(old)&&!p.querySelector('p,div'))p.textContent=rule;}
 rewriteRules(ad);rewriteRules(cd);
 // Remove actual duplicates, leave the detailed explanatory rule and unique examples.
 for(const n of get('home').querySelectorAll(':scope > .note'))if(n.textContent.trim()===rule)n.remove();
 const lead=cd.querySelector('.premium-lead');if(lead?.textContent.trim()===rule)lead.textContent='Một cấu trúc quản trị thống nhất, phân biệt thương hiệu, cơ sở và chuyên khoa. Quy tắc đặt tên và trường hợp ngoại lệ được trình bày ngay bên dưới.';
 const change=(root,from,to)=>{const w=document.createTreeWalker(root,4);let n;while(n=w.nextNode())if(n.nodeValue.includes(from))n.nodeValue=n.nodeValue.split(from).join(to);};
 change(ad,'7 thương hiệu y tế độc lập','08 website y tế độc lập (07 bệnh viện/chuỗi bệnh viện và 01 viện dưỡng lão)');
 change(ad,'Một thương hiệu · hai cơ sở độc lập','Bệnh viện chuyên khoa độc lập · 01 cơ sở');
 change(get('tth'),'Hai cơ sở độc lập cùng thương hiệu','Hai website độc lập, không phải hai chi nhánh bệnh viện');
 change(get('tth'),'nhưng có hồ sơ cơ sở, chức năng, dữ liệu tiếp nhận và website riêng.','nhưng có hồ sơ cơ sở, chức năng, dữ liệu tiếp nhận và website riêng. Viện dưỡng lão không phải chi nhánh của bệnh viện; bệnh viện không sử dụng danh mục hệ thống bệnh viện thành viên.');
 const stage6=[...get('accept').querySelectorAll('tr')].find(r=>r.firstElementChild?.textContent==='6. Nghiệm thu vận hành');
 if(stage6){const row=document.createElement('tr');row.innerHTML='<td>5. Hoàn thiện nội dung và kiểm thử tích hợp</td><td>Nhập dữ liệu đã duyệt, so khớp cơ sở/chuyên khoa/bác sĩ, trang đích, nội dung song ngữ, bản đồ URL; kiểm thử đặt lịch giả lập và kết nối CMS/CRM/HIS trên môi trường thử nghiệm.</td><td>Không thất lạc yêu cầu, không sai cơ sở/phạm vi chuyên môn; không gửi dữ liệu người bệnh thật. Có bằng chứng kiểm thử và danh sách điều kiện chưa đạt.</td>';stage6.before(row);}
 const projects={
  bach:['Quảng Ngãi','Kon Tum','Bình Phước','Nam Định','Hà Nam','Uông Bí','Trà Vinh','Cao Bằng','Bình Thuận','Sóc Trăng'].map(x=>[x,'Răng Hàm Mặt · Mắt · Tai Mũi Họng']),
  thao:[['Thanh Hóa','Răng Hàm Mặt · Tai Mũi Họng'],['Đông Hà','Răng Hàm Mặt · Tai Mũi Họng · Da liễu · Thẩm mỹ']],
  chau:[['Đông Hà','Mắt · Nội tiết']],
  healthcare:[['TTH Thái Bình','Bệnh viện (đối chiếu danh mục chuyên môn riêng)'],...['Hòa An','Sơn Tây','Cao Bằng','Tiểu Cần','A Lưới','Lộc Hà','Tháp Mười','Chợ Gạo','An Biên','Thạnh Phú','Phú Tân','Thoại Sơn','La Gi','Thạnh Trị','Uông Bí','Nam Sách'].map(x=>['TTH Clinic – '+x,'Phòng khám (đối chiếu danh mục chuyên môn riêng)'])]
 };
 const table=(heads,rows)=>'<div class="tablewrap"><table><thead><tr>'+heads.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const add=(view,html)=>{const e=document.createElement('section');e.className='section searchable';e.dataset.catalogAudit='20261222';e.innerHTML=html;view.append(e);};
 for(const [id,rows] of Object.entries(projects)){
   const view=get(id);
   const exception=id==='thao'?'<p class="note">Đông Hà có 04 chuyên khoa theo tên dự án Nguyên Thảo trong bảng tiến độ. Đây là ngoại lệ so với định hướng phân loại 1–2 chuyên khoa; chưa tự đổi tên thương hiệu. Cần xác nhận chính thức trước khi triển khai.</p>':'';
   add(view,'<h3>Danh mục dự án đối chiếu ngày 22/12/2026</h3><p>Phạm vi theo bảng tiến độ và cơ sở pháp lý ngày 22/12/2026. Đây là danh mục dự án, không phải xác nhận đã hoạt động hoặc được cấp phép. Không tạo giờ khám, hotline hoặc địa chỉ chưa được duyệt.</p>'+table(['Địa phương / dự án','Phạm vi theo nguồn'],rows)+exception);
 }
 for(const [id,spec,rule] of [['bach','Răng Hàm Mặt · Mắt · Tai Mũi Họng','10 dự án trong bảng tiến độ; phạm vi từng cơ sở phải xác nhận trước công bố.'],['chau','Mắt · Nội tiết','Định vị Mắt; dự án Đông Hà có thêm Nội tiết.'],['thao','Răng Hàm Mặt · Tai Mũi Họng · Da liễu · Thẩm mỹ','Định vị Răng Hàm Mặt; phạm vi dự án Thanh Hóa và Đông Hà khác nhau.']]){
   const card=[...cd.querySelectorAll('.cat-card')].find(e=>e.querySelector('button[onclick="openSite(\''+id+'\')"]'));
   if(card){card.querySelector('.cat-spec').textContent=spec;const desc=card.querySelector('.cat-spec + p');if(desc)desc.textContent=rule;}
 }
 const profiles={
  tth:['Bệnh viện chuyên khoa độc lập; hai lĩnh vực chuyên môn Răng Hàm Mặt và Phẫu thuật tạo hình thẩm mỹ.','Người có nhu cầu khám, điều trị răng hàm mặt hoặc tư vấn tạo hình thẩm mỹ; người nhà bệnh nhân.','Trình bày chuyên khoa, kỹ thuật, bác sĩ, gói khám và quy trình chăm sóc; mô tả giới hạn, chi phí và chỉ định đã duyệt.','Tìm chuyên khoa → dịch vụ/bác sĩ → xem hồ sơ và lịch khám → yêu cầu tư vấn hoặc đặt khám tại bệnh viện.'],
  tam:['Website thương hiệu thẩm mỹ, có microsite khi cơ sở đã được xác nhận; không tự suy diễn danh mục cấp phép.','Người có nhu cầu tư vấn chăm sóc da, thẩm mỹ không phẫu thuật hoặc tạo hình.','Phân biệt tư vấn, can thiệp và chăm sóc sau điều trị; nội dung hình ảnh được duyệt, không quảng cáo bảo đảm kết quả.','Chọn nhu cầu → xem dịch vụ/bác sĩ phù hợp → chọn cơ sở thực hiện → tư vấn.'],
  bach:['Mastersite tổng hợp Răng Hàm Mặt, Mắt và Tai Mũi Họng theo 10 dự án đã đối chiếu; microsite từng cơ sở theo đúng phạm vi.','Người bệnh và gia đình cần phối hợp nhiều chuyên khoa, tra cứu cơ sở gần nhất.','Danh mục chuyên khoa, kỹ thuật, dịch vụ, bác sĩ, gói khám gắn mã cơ sở; phối hợp chuyên khoa, chuyển tuyến và hướng dẫn.','Chọn chuyên khoa hoặc địa phương → xem cơ sở có chuyên khoa đó → xem bác sĩ/dịch vụ → chọn lịch khi có dữ liệu hợp lệ.'],
  elder:['Website riêng về chăm sóc dài hạn; không dùng danh mục đặt khám bệnh viện làm mặc định.','Người cao tuổi và gia đình cần tìm hiểu hình thức lưu trú và chăm sóc.','Loại hình chăm sóc, điều kiện tiếp nhận, phòng ở, nhân sự, an toàn, dinh dưỡng, phí, hợp đồng và quyền của người lưu trú.','Tìm hình thức chăm sóc → xem phòng và điều kiện → tham quan/tư vấn → đánh giá nhu cầu và xác nhận điều kiện tiếp nhận.']
 };
 for(const [id,p] of Object.entries(profiles)){
   const clinical=id!=='elder';
   add(get(id),'<h3>Hồ sơ Marketing và yêu cầu website</h3>'+table(['Hạng mục','Nội dung cần có'],[
      ['Vai trò trong kiến trúc',p[0]],['Đối tượng mục tiêu',p[1]],['Trụ cột nội dung',p[2]],['Hành trình người dùng',p[3]],
      ['Danh mục trang',clinical?'Trang chủ; Về chúng tôi; '+(id==='bach'||id==='tam'?'Hệ thống cơ sở; ':'')+'Chuyên khoa; Dịch vụ & Gói khám (Dịch vụ, kỹ thuật y khoa; Gói khám, tầm soát; Liệu trình điều trị, chăm sóc); Bác sĩ; Ưu đãi; Chương trình; Kiến thức sức khỏe; Hướng dẫn; Liên hệ.':'Trang chủ; Giới thiệu; Chăm sóc; Dinh dưỡng; Vận động; Phòng ở; Đội ngũ; An toàn; Mức phí; Quyền lợi; Tin tức; Liên hệ.'],
      ['Dữ liệu và liên thông',clinical?'Mã thương hiệu, cơ sở, chuyên khoa, dịch vụ, bác sĩ và lịch khám; CMS duyệt y khoa; HIS/CRM chỉ tích hợp sau nghiệm thu.':'Mã cơ sở, hình thức chăm sóc, loại phòng, quy trình tư vấn, phân quyền và đồng ý xử lý dữ liệu.'],
      ['Đo lường','Lượt truy cập theo nguồn, tỷ lệ chuyển đổi hợp lệ, phản hồi và tình trạng xử lý; không dùng số liệu mô phỏng làm kết quả thật.'],
      ['Nghiệm thu','Đúng nhận diện, nội dung và ngôn ngữ; trang đích không sai thương hiệu; không thiếu hình ảnh, chồng lấn hoặc méo hình; kiểm thử bằng thiết bị thật và biên bản nghiệp vụ.']
   ]));
 }
 add(get('data'),'<h3>Quy chuẩn dữ liệu nội dung và điều hướng</h3>'+table(['Đối tượng','Nguồn chuẩn và liên kết'],[
  ['Cơ sở – chuyên khoa','Mã cơ sở và mã chuyên khoa duy nhất; quan hệ nhiều–nhiều. Mastersite tổng hợp; microsite lọc theo cơ sở. Trạng thái dự kiến không cho đặt khám.'],
  ['Bác sĩ – lịch khám','Học hàm/học vị, chuyên khoa, cơ sở, bài viết/video/dịch vụ liên quan; thời gian khả dụng theo ngày và giờ; dữ liệu minh họa không nhận đặt lịch.'],
  ['Dịch vụ & Gói khám','Một danh mục; ba bộ lọc: Dịch vụ, kỹ thuật y khoa; Gói khám, tầm soát; Liệu trình điều trị, chăm sóc. Mỗi nội dung có mã và trang đích; không lặp mục điều hướng.'],
  ['Ưu đãi – gói khám','Mỗi ưu đãi có trang chi tiết, phạm vi áp dụng, giá và điều kiện được duyệt. Ưu đãi nằm trên gói khám; giá minh họa tách khỏi công bố chính thức.'],
  ['Chương trình sức khỏe – cộng đồng','Danh mục và trang chi tiết; trạng thái đã/đang/sắp diễn ra theo thời điểm Việt Nam. Không trộn với ưu đãi. Nội dung trang chủ phải dẫn tới trang đích tương ứng.'],
  ['Điều hướng và ngôn ngữ','Mỗi liên kết giữ thương hiệu và ngữ cảnh cơ sở; URL ổn định, breadcrumb, quay lại danh mục; nhãn VN/EN không lẫn nội dung. Không truyền thông tin nhạy cảm qua URL.'],
  ['Phát hành','Phiên bản mockup để duyệt bố cục, chưa phải vận hành khám chữa bệnh. Đối chiếu pháp lý, y khoa, dữ liệu thật, bảo mật và tích hợp trước phát hành chính thức.']
 ]));
 // Keep the one category and three filters consistent across each specialty's technical profile.
 for(const id of ['bach','tri','chau','thao','phuc','tam','tth']){
   const view=get(id);if(!view)continue;
   change(view,'Chuyên khoa; Dịch vụ; Bác sĩ; Ưu đãi; Gói khám;','Chuyên khoa; Dịch vụ & Gói khám (Dịch vụ, kỹ thuật y khoa; Gói khám, tầm soát; Liệu trình điều trị, chăm sóc); Bác sĩ; Ưu đãi;');
   add(view,'<h3>Kiến trúc danh mục Dịch vụ &amp; Gói khám</h3><p>Một danh mục chung, gồm ba bộ lọc: Dịch vụ, kỹ thuật y khoa; Gói khám, tầm soát; Liệu trình điều trị, chăm sóc. Mỗi nội dung có trang chi tiết tương ứng; đường dẫn chi tiết đã có được giữ hoặc chuyển tiếp đến trang tương ứng. Chương trình ưu đãi, chương trình sức khỏe, chuyên khoa và hướng dẫn thăm khám vẫn là các nội dung độc lập.</p>');
 }
 // The six previous #top links had no anchor. Keep the current dossier section.
 for(const link of ad.querySelectorAll('a[href="#top"]')){
   const view=link.closest('.view');if(!view?.id)continue;
   link.setAttribute('href','#'+view.id);
   link.setAttribute('onclick',"event.preventDefault();this.closest('.view').scrollIntoView({block:'start'});");
 }
 const hero=get('home').querySelector('.hero');if(hero){const d=document.createElement('p');d.textContent='Đối chiếu danh mục dự án và quy chuẩn kỹ thuật: 22/12/2026 · bản rà soát, chưa thay thế phê duyệt kiến trúc.';hero.append(d);}
 // Dossier summary cards must land on the matching section, not the clinical-only subset.
 const dossierRoutes=[['Kiến trúc & hành trình','home'],['Dữ liệu & vận hành','data'],['Kiểm soát y khoa & pháp lý','legal']];
 for(const [label,target] of dossierRoutes){
   const card=[...cd.querySelectorAll('.cat-card')].find(x=>x.querySelector('h3')?.textContent.trim()===label);
   const button=card?.querySelector('button');
   if(!button||!get(target))throw Error('Missing catalog dossier destination: '+label);
   button.setAttribute('onclick',"openProfile('"+target+"')");
 }
 sites.architecture.body=a.innerHTML;sites.catalog.body=c.innerHTML;
})(DATA);
