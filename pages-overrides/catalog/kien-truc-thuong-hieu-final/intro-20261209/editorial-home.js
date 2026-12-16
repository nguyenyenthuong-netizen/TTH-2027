/* Private homepage candidate; insert inside the TTTH DATA adapter before serialization. */
{
 const node=(html)=>document.createRange().createContextualFragment(html);
 const tabSet=[
  ['01','Công nghệ & thiết bị','Technology & equipment','Công nghệ phục vụ thăm khám','Technology used in care','Từ chẩn đoán hình ảnh răng hàm mặt đến trang thiết bị hỗ trợ phẫu thuật.','From dental imaging to equipment supporting surgery.',[['med-equipment','Công nghệ và thiết bị','Technology and equipment'],['med-case','Hành trình điều trị','Care journey']]],
  ['02','Chất lượng & an toàn','Quality & safety','An toàn trong chăm sóc','Patient safety','Xem cách bệnh viện tổ chức kiểm soát chất lượng và theo dõi kết quả chăm sóc.','Explore quality controls and how care outcomes are monitored.',[['med-quality','Chất lượng và an toàn','Quality and safety'],['med-outcomes','Theo dõi sau điều trị','Follow-up after treatment']]],
  ['03','Đào tạo & hợp tác','Training & partnerships','Phát triển chuyên môn','Professional development','Tìm hiểu hoạt động cập nhật chuyên môn và kết nối với các đơn vị y tế.','Explore professional training and clinical partnerships.',[['med-research','Nghiên cứu và đào tạo','Research and training'],['med-cooperation','Hợp tác chuyên môn','Clinical partnerships']]]
 ];
 const cap=home.querySelector('.unified-clinical-grid')?.closest('section');
 if(cap){
  const existing=new Set([...cap.querySelectorAll('a[href^="#"]')].map(a=>a.getAttribute('href').slice(1)));
  const link=(k,v,e)=>a((k==='med-outcomes'&&page(k))||existing.has(k)?k:'med-proof',v,e,'rt-link');
  const tab=(r,i)=>'<button class="rt-tab" type="button" role="tab" id="rt-tab-'+i+'" aria-controls="rt-panel-'+i+'" aria-selected="'+(!i)+'" tabindex="'+(i?-1:0)+'"><span aria-hidden="true">'+r[0]+'</span>'+bi(r[1],r[2])+'</button>';
  const panel=(r,i)=>'<div id="rt-panel-'+i+'" class="rt-panel" role="tabpanel" aria-labelledby="rt-tab-'+i+'"'+(i?' hidden':'')+'>'+headline(r[3],r[4],'h3')+p(r[5],r[6])+'<div class="rt-panel-links">'+r[7].map(l=>link(...l)).join('')+'</div></div>';
  cap.replaceWith(node('<section id="tth-capacity-view" class="rt-section rt-cap"><div class="rt-wrap"><header class="rt-head">'+headline('Năng lực y khoa','Clinical capabilities')+a('med-proof','Xem toàn bộ năng lực','Explore clinical capabilities','rt-more')+'</header><div class="rt-split"><figure class="rt-feature"><img src="'+asset('hospital-exterior')+'" alt="Mặt tiền Bệnh viện Thái Thượng Hoàng" width="960" height="540"><figcaption>'+bi('Bệnh viện Thái Thượng Hoàng','Thai Thuong Hoang Hospital')+'</figcaption></figure><div class="rt-brief"><div class="rt-tabs" role="tablist" aria-label="Năng lực y khoa">'+tabSet.map(tab).join('')+'</div>'+tabSet.map(panel).join('')+'</div></div></div></section>'));
 }
 if(homeReading){
  const cats='<nav class="rt-topics">'+a('news','Sống khỏe','Health articles','rt-chip')+a('tt-hospital-news','Tin bệnh viện','Hospital news','rt-chip')+a('community','Hoạt động cộng đồng','Community outreach','rt-chip')+'</nav>';
  const card=(r,i)=>'<article class="rt-reading"><a class="rt-read-photo" href="#'+r[0]+'" tabindex="-1" aria-hidden="true"><img src="'+asset(r[1])+'" alt="" width="640" height="360"></a><div class="rt-read-body"><span class="rt-label">'+bi(r[0]==='tt-health-eyes'?'Phẫu thuật tạo hình thẩm mỹ':'Răng Hàm Mặt',r[0]==='tt-health-eyes'?'Aesthetic plastic surgery':'Dentistry and maxillofacial care')+'</span>'+headline(r[2],r[3],'h3')+a(r[0],'Đọc bài','Read article','rt-link')+'</div></article>';
  const ordered=[journalData[0],journalData[3],journalData[1],journalData[2]];
  homeReading.replaceWith(node('<section id="tth-journal-view" class="rt-section rt-journal"><div class="rt-wrap"><header class="rt-head">'+headline('Sống khỏe và hoạt động bệnh viện','Health and hospital updates')+cats+'</header><div class="rt-articles">'+ordered.map(card).join('')+'</div></div></section>'));
 }
}
