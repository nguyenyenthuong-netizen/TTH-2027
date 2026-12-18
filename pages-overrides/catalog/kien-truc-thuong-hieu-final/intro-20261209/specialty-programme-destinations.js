/* One programme standard across the six specialist sites. This changes no booking endpoint. */
((sites)=>{
 'use strict';
 const scopes=['tri','chau','thao','phuc','tam','tth'];
 const bi=(vi,en)=>'<span class="tth-official-bi" lang="vi">'+vi+'</span><span class="tth-official-bi" lang="en">'+en+'</span>';
 const link=(to,vi,en,cls='spoffer-link')=>'<a class="'+cls+'" href="#'+to+'">'+bi(vi,en)+'</a>';
 const nav=()=>'<nav class="spoffer-actions" aria-label="Thông tin khám">'+
  link('services','Xem dịch vụ','Browse services')+
  link('med-packages','Xem gói khám','View check-ups')+
  link('med-prices','Tra cứu chi phí','Check fees')+'</nav>';
 for(const site of scopes){
  const d=sites[site];if(!d)continue;
  const box=document.createElement('template');box.innerHTML=d.body;
  const get=k=>box.content.querySelector('template[id="tpl-'+k+'"]');
  const directory=get('programs');if(!directory)continue;
  const empty='<section class="spoffer-frame spoffer-empty"><h2>'+bi('Chưa có chương trình mở đăng ký','No programmes currently open for registration')+'</h2>'+
   '<p>'+bi('Chưa có chương trình hoặc ưu đãi được xác nhận trên trang này. Bạn có thể tra cứu dịch vụ, gói khám và thông tin chi phí của bệnh viện.','No programmes or offers are confirmed on this page. You can browse this hospital’s services, check-ups and fee information.')+'</p>'+nav()+'</section>';
  const dimo=site==='tth'&&get('tt-implant-offer');
  if(dimo){
   directory.innerHTML='<section class="spoffer-frame"><header><h2>'+bi('Chương trình và ưu đãi đang áp dụng','Current programmes and offers')+'</h2></header>'+
    '<article class="spoffer-main"><figure><img src="./hospital-media/tt-dental-implant.webp" width="720" height="405" alt=""><figcaption>'+bi('Ảnh minh họa trụ Implant','Dental implant illustration')+'</figcaption></figure>'+
    '<div><p class="spoffer-meta">'+bi('Răng Hàm Mặt · Đến hết 31/12/2026','Dentistry · Through 31 December 2026')+'</p><h3>'+bi('Miễn phí công nghệ Dimo khi trồng Implant','Dimo technology fee waived for implants')+'</h3><p class="spoffer-price">'+bi('0 đ phí dẫn đường Dimo','0 VND for Dimo guidance')+'</p>'+
    '<ul><li>'+bi('Chỉ miễn phí sử dụng hệ thống dẫn đường Dimo.','The fee waiver only covers Dimo guidance.')+'</li><li>'+bi('Không gồm các chi phí Implant khác.','Other implant treatment costs are not covered.')+'</li></ul>'+
    link('tt-implant-offer','Xem chi tiết ưu đãi','View offer details','spoffer-link spoffer-primary')+'</div></article></section>';
  }else if(site!=='phuc'){
   directory.innerHTML=empty;
  }
  if(site==='phuc'||dimo) {d.body=box.innerHTML;continue}
  const legacy='<section class="spoffer-frame spoffer-empty"><h2>'+bi('Chương trình chưa mở đăng ký','Programme registration is not open')+'</h2>'+
  '<p>'+bi('Trang này không có lịch hoặc ưu đãi đã xác nhận. Xem danh mục chương trình để kiểm tra thông báo hiện hành.','This page does not have a confirmed schedule or offer. Check the programme directory for published updates.')+'</p>'+
  link('programs','Về Chương trình và ưu đãi','Back to programmes and offers','spoffer-link spoffer-primary')+nav()+'</section>';
  for(const p of box.content.querySelectorAll('template[id^="tpl-med-program-"]'))p.innerHTML=legacy;
  d.body=box.innerHTML;
 }
})(DATA);
