/* Thai Thuong Hoang only. No sample prices, durations or appointment claims. */
((sites)=>{
 const t=sites.tth;if(!t)return;
 const root=document.createElement('template');root.innerHTML=t.body;
 const home=root.content.querySelector('template[id="tpl-home"]')?.content;
 const page=root.content.querySelector('template[id="tpl-med-packages"]');
 if(!home||!page)return;
 const old=home.querySelector('.sp-pkg-home')?.closest('section');
 if(!old)return;
 const ln=(v,e)=>'<span class="tth-official-bi" lang="vi">'+v+'</span><span class="tth-official-bi" lang="en">'+e+'</span>';
 const data=[
  {k:'Răng Hàm Mặt',e:'Dentistry and Maxillofacial Care',n:'Kiểm tra sức khỏe răng miệng',ne:'Oral health assessment',img:'tt-dental-consult.webp',scope:['Thăm khám răng miệng','Trao đổi về chăm sóc và các bước tiếp theo'],scopeEn:['Oral health examination','Discuss care and next steps'],specialty:'care-dentistry'},
  {k:'Phẫu thuật Tạo hình Thẩm mỹ',e:'Aesthetic Plastic Surgery',n:'Khám và tư vấn tạo hình thẩm mỹ',ne:'Aesthetic surgery assessment',img:'tt-consult.webp',scope:['Trao đổi về nhu cầu và tình trạng sức khỏe','Tìm hiểu phương án và lịch thăm khám'],scopeEn:['Discuss your goals and health history','Explore options and visit scheduling'],specialty:'care-aesthetics'}
 ];
 const card=o=>'<article class="rt-package"><figure><img src="./hospital-media/'+o.img+'" alt="Ảnh minh họa / Illustrative image" width="640" height="360"></figure><div class="rt-package-body"><span class="rt-label">'+ln(o.k,o.e)+'</span><h3>'+ln(o.n,o.ne)+'</h3><ul class="rt-package-includes">'+o.scope.map((x,i)=>'<li>'+ln(x,o.scopeEn[i])+'</li>').join('')+'</ul><div class="rt-package-facts"><span class="rt-duration">'+ln('Thời lượng theo hạng mục','Duration varies by service')+'</span><strong>'+ln('Liên hệ để biết chi phí','Contact the hospital for fees')+'</strong></div><details><summary>'+ln('Xem chi tiết','View details')+'</summary><ul>'+o.scope.map((x,i)=>'<li>'+ln(x,o.scopeEn[i])+'</li>').join('')+'</ul><a class="rt-link" href="#'+o.specialty+'">'+ln('Xem chuyên khoa','Explore specialty')+'</a> <a class="rt-link" href="#med-book">'+ln('Liên hệ bệnh viện','Contact the hospital')+'</a></details></div></article>';
 const block=(id,isHome)=>'<section id="'+id+'" '+(isHome?'data-rt-slider-host ':'')+'class="rt-section rt-packages rt-checkups"><div class="rt-wrap"><header class="rt-head"><h2>'+ln('Gói khám và sàng lọc','Health check-ups')+'</h2>'+(isHome?'<a class="rt-more" href="#med-packages">'+ln('Xem tất cả','View all')+'</a>':'')+'</header><div class="rt-package-grid">'+data.map(card).join('')+'</div></div></section>';
 old.replaceWith(document.createRange().createContextualFragment(block('tth-packages-view',true)));
 page.innerHTML=block('tth-packages-page',false);
 t.body=root.innerHTML;
})(DATA);
