
(()=>{
"use strict";
const source=document.getElementById("pagesData");if(!source)return;
let data;try{data=JSON.parse(source.textContent)}catch{return}
const specialtyByBranch={"TTHVinh":{"Nội tổng quát":"ChuyenKhoa_noi-tong-quat.html","Tim mạch":"ChuyenKhoa_TimMach.html","Ngoại tổng quát":"ChuyenKhoa_ngoai-tong-quat.html","Sản phụ khoa":"ChuyenKhoa_san-phu-khoa.html","Hỗ trợ sinh sản":"ChuyenKhoa_ho-tro-sinh-san.html","Răng hàm mặt":"ChuyenKhoa_rang-ham-mat.html","Tai mũi họng":"ChuyenKhoa_tai-mui-hong.html","Mắt":"ChuyenKhoa_mat.html","Da liễu":"ChuyenKhoa_da-lieu.html","Y học cổ truyền – Phục hồi chức năng":"ChuyenKhoa_y-hoc-co-truyen-phuc-hoi-chuc-nang.html","Hồi sức cấp cứu":"ChuyenKhoa_hoi-suc-cap-cuu.html","Chẩn đoán hình ảnh":"ChuyenKhoa_chan-doan-hinh-anh.html","Xét nghiệm":"ChuyenKhoa_xet-nghiem.html"},"TTHHaTinh":{"Nội tổng quát":"ChuyenKhoa_noi-tong-quat.html","Ngoại tổng quát":"ChuyenKhoa_ngoai-tong-quat.html","Sản phụ khoa":"ChuyenKhoa_san-phu-khoa.html","Nhi khoa":"ChuyenKhoa_nhi-khoa.html","Chấn thương chỉnh hình – Y học thể thao":"ChuyenKhoa_chan-thuong-chinh-hinh-y-hoc-the-thao.html","Tai mũi họng":"ChuyenKhoa_tai-mui-hong.html","Răng hàm mặt":"ChuyenKhoa_rang-ham-mat.html","Thận – Tiết niệu":"ChuyenKhoa_than-tiet-nieu.html","Phẫu thuật tạo hình thẩm mỹ":"ChuyenKhoa_phau-thuat-tao-hinh-tham-my.html","Y học cổ truyền":"ChuyenKhoa_y-hoc-co-truyen.html","Hồi sức cấp cứu":"ChuyenKhoa_hoi-suc-cap-cuu.html","Chẩn đoán hình ảnh":"ChuyenKhoa_chan-doan-hinh-anh.html","Xét nghiệm":"ChuyenKhoa_xet-nghiem.html"},"TTHQuangBinh":{"Nội tổng quát":"ChuyenKhoa_noi-tong-quat.html","Tim mạch":"ChuyenKhoa_TimMach.html","Nội tiết":"ChuyenKhoa_noi-tiet.html","Tiêu hóa – Thần kinh":"ChuyenKhoa_tieu-hoa-than-kinh.html","Ung bướu":"ChuyenKhoa_ung-buou.html","Ngoại tổng quát":"ChuyenKhoa_ngoai-tong-quat.html","Chấn thương chỉnh hình – Y học thể thao":"ChuyenKhoa_chan-thuong-chinh-hinh-y-hoc-the-thao.html","Sản phụ khoa":"ChuyenKhoa_san-phu-khoa.html","Nhi khoa":"ChuyenKhoa_nhi-khoa.html","Tai mũi họng":"ChuyenKhoa_tai-mui-hong.html","Răng hàm mặt":"ChuyenKhoa_rang-ham-mat.html","Mắt":"ChuyenKhoa_mat.html","Da liễu":"ChuyenKhoa_da-lieu.html","Y học cổ truyền – Phục hồi chức năng":"ChuyenKhoa_y-hoc-co-truyen-phuc-hoi-chuc-nang.html","Hồi sức cấp cứu":"ChuyenKhoa_hoi-suc-cap-cuu.html","Chẩn đoán hình ảnh":"ChuyenKhoa_chan-doan-hinh-anh.html","Xét nghiệm":"ChuyenKhoa_xet-nghiem.html"}};
const locInfo={
 TTHVinh:{address:"105 Lý Thường Kiệt, phường Thành Vinh, tỉnh Nghệ An",phone:"0948 956 622"},
 TTHHaTinh:{address:"01 Ngô Quyền, phường Trần Phú, tỉnh Hà Tĩnh"},
 TTHQuangBinh:{address:"99 Điện Biên Phủ, phường Đồng Hới, tỉnh Quảng Trị"}
};
const titles={"Ngoại tổng quát":"Cần chuẩn bị gì trước khi khám ngoại tổng quát?","Nội tổng quát":"Cần mang theo những gì khi đi khám nội tổng quát?","Nhi khoa":"Cha mẹ cần chuẩn bị gì khi đưa trẻ đi khám?","Sản phụ khoa":"Cần chuẩn bị gì trước khi đi khám sản phụ khoa?","Tim mạch":"Cần mang theo những kết quả nào khi đi khám tim mạch?","Mắt":"Khám mắt: Những thông tin nên báo cho bác sĩ","Hồi sức cấp cứu":"Thông tin cần cung cấp khi người bệnh được tiếp nhận cấp cứu"};
const images={"Ngoại tổng quát":"khamBenh.jpg","Nội tổng quát":"batMach.jpg","Nhi khoa":"chamSoc.jpg","Sản phụ khoa":"udThaiSan.jpg","Tim mạch":"udTimMach.jpg","Mắt":"mat.jpg","Hồi sức cấp cứu":"tiepDon.jpg"};
const safe=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const plain=x=>x?.textContent.replace(/\s+/g," ").trim()||"";
const rankWords=x=>x.replace(/BSNT/gi,"Bác sĩ nội trú").replace(/BS[.]?CKII/gi,"Bác sĩ chuyên khoa II").replace(/BS[.]?CKI/gi,"Bác sĩ chuyên khoa I").replace(/\bThS[.]?/gi,"Thạc sĩ, ").replace(/\bTTƯT[.,]?/gi,"Thầy thuốc ưu tú, ").replace(/\bBS[.]?/gi,"Bác sĩ").replace(/\.\s*(?=CKII?)/g,", ").replace(/CKII\b/g,"Chuyên khoa II").replace(/CKI\b/g,"Chuyên khoa I").replace(/,\s*,/g,",").replace(/\s+/g," ").trim().replace(/,$/,"");
const cleanRole=x=>x.replace(/\bPT\b/g,"Phẫu thuật").replace(/\bGMHS\b/g,"Gây mê hồi sức").replace(/\bHTSS\b/g,"Hỗ trợ sinh sản");
const doct=Object.keys(data).filter(k=>/^BacSi_HoSo_[\w-]+\.html$/.test(k));
for(const key of doct){
 const doc=new DOMParser().parseFromString(data[key],"text/html");
 const ctx=doc.querySelector("template#tpl")?.content||doc;
 const main=ctx.querySelector("main"), h1=main?.querySelector("h1"), meta=main?.querySelector("dl");
 if(!main||!h1||!meta)continue;
 const head=plain(h1);
 const prefix=head.match(/^(?:(?:TTƯT|TTND|PGS|GS|TS|ThS|BS(?:NT)?|CKII|CKI)[.,\s]*)+/iu)?.[0]||"";
 const fullName=head.slice(prefix.length)||head;
 const rank=rankWords(prefix.trim().replace(/,$/,""));
 const values={};for(const dt of meta.querySelectorAll("dt"))values[plain(dt)]=dt.nextElementSibling;
 const role=cleanRole(plain(values["Chức danh"]));
 const sp=plain(values["Chuyên khoa"]);
 const site=plain(values["Cơ sở"]);
 const siteURL=values["Cơ sở"]?.querySelector("a")?.getAttribute("href")||"";
 const branch=siteURL.match(/^Microsite_(\w+)\.html$/)?.[1]||"";
 const place=locInfo[branch]||{};
 const bd=specialtyByBranch[branch]?.[sp];
 const link=Object.hasOwn(data,bd||"")?bd:"";
 const photo=main.querySelector("img")?.getAttribute("src")||"";
 const headerTrail=main.querySelector("nav");
 const article=doc.createElement("div");
 const showSp=sp?('<span>'+safe(sp)+'</span>'):"";
 const siteTag=siteURL?'<a href="'+safe(siteURL)+'">'+safe(site)+'</a>':site?'<span>'+safe(site)+'</span>':"";
 const direct=place.phone?"tel:"+place.phone.replace(/\D/g,""):siteURL||"TienIch_Hotline.html";
 const contact=place.phone?"Gọi "+place.phone:"Xem thông tin cơ sở";
 const isEmergency=sp==="Hồi sức cấp cứu";
 const care=sp?"Tra cứu thông tin tiếp nhận và dịch vụ "+sp.toLocaleLowerCase("vi")+" tại "+site+".":"Liên hệ cơ sở để được hướng dẫn đến chuyên khoa phù hợp.";
 const next=sp?"Liên hệ cơ sở để xác nhận phạm vi tiếp nhận và lịch khám.":"Vui lòng liên hệ cơ sở trước khi đến.";
 const core=sp?"Đào tạo chuyên sâu về "+sp.toLocaleLowerCase("vi")+".":"Đào tạo chuyên khoa.";
 const cardTitle=sp?sp:"Chuyên khoa tại cơ sở";
 const poster=images[sp]||"khamBenh.jpg";
 const story=titles[sp]||"Chuẩn bị gì trước khi đến khám?";
 const recordAttrs=("<section class='pp-section' id='dich-vu'><h2>Dịch vụ tại cơ sở</h2><article class='pp-card pp-service'><img src='../assets/img/"+safe(poster)+"' alt='Ảnh minh họa chuyên khoa'><div><h3>"+safe(cardTitle)+"</h3><p>"+safe(site)+"</p><a href='"+safe(link)+"'>Xem thông tin chuyên khoa</a></div></article></section>");
 article.innerHTML=`
<style>
#app .pdoc{--ink:#132b44;--brand:#073694;--muted:#4a6279;--border:#d9e5f2;--accent:#ae2538;font:16px/1.62 'Roboto',Arial,sans-serif;color:var(--ink)}
#app .pdoc h1,#app .pdoc h2,#app .pdoc h3{line-height:1.15;color:var(--ink);margin:0;font-weight:800;letter-spacing:-.025em}
#app .pdoc p{margin:0;color:var(--muted)}
#app .pp-hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(260px,30%);gap:26px;align-items:center;background:linear-gradient(122deg,#e9f2fe 0%,#f4f8fe 60%,#e8f1fc 100%);border:1px solid #dae8fa;border-radius:24px;overflow:hidden;padding:29px 40px}
#app .pp-kicker{display:flex;gap:8px;align-items:center;text-transform:uppercase;letter-spacing:.13em;font-size:12px;font-weight:850;color:#903246;margin-bottom:14px}
#app .pp-kicker:before{content:"";width:20px;height:2px;background:#b72c40;display:inline-block}
#app .pp-name{font-size:clamp(32px,4.4vw,61px);color:#0b3273!important;margin:0 0 12px!important}
#app .pp-deg{display:block;font-size:17px;color:#0b5bbb;font-weight:800;letter-spacing:.03em;margin-bottom:8px}
#app .pp-role{font-size:19px;font-weight:700;color:#263f5a!important}
#app .pp-badges{display:flex;flex-wrap:wrap;gap:7px;margin:15px 0 21px}
#app .pp-badges span{border:1px solid #c6daf0;border-radius:999px;background:#fff;color:#27517a;font-size:13px;font-weight:750;padding:5px 11px}
#app .pp-hero .pp-cta,#app .pp-contact .pp-cta{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:7px 16px;background:#0a3993;color:#fff;border:0;border-radius:9px;font-weight:750;text-decoration:none;cursor:pointer;font-size:16px}
#app .pp-hero figure{margin:0;justify-self:center;width:min(100%,252px);border-radius:15px;background:#dceafa;overflow:hidden;border:1px solid #cadbf0}
#app .pp-hero img{display:block;width:100%;height:auto;aspect-ratio:3/4;object-fit:contain}
#app .pp-hero figcaption{font-size:12px;color:#3d5b74;padding:6px 11px;background:#fff}
#app .pp-tabs{border-bottom:1px solid var(--border);padding:15px 0 12px;display:flex;flex-wrap:wrap;gap:9px 23px}
#app .pp-tabs button{font-size:14px;font-weight:750;color:#214d7d;text-decoration:none;background:none;border:0;cursor:pointer;padding:0;font-family:inherit}
#app .pp-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(250px,31%);align-items:start;gap:26px;margin-top:24px}
#app .pp-flow{min-width:0}
#app .pp-contact{border:1px solid #cddff4;border-radius:17px;background:#f3f8fe;padding:19px;position:sticky;top:94px;scroll-margin-top:110px}
#app .pp-contact h2{font-size:24px;margin-bottom:12px}
#app .pp-contact dl{margin:0}
#app .pp-contact dt{font-size:12px;color:#4a6581;text-transform:uppercase;letter-spacing:.06em;font-weight:800;margin-top:10px}
#app .pp-contact dd{margin:1px 0;color:#213e59;font-size:15px}
#app .pp-contact .pp-cta{margin-top:13px;display:flex}
#app .pp-section{padding:2px 0 19px;margin:0 0 20px;border-bottom:1px solid var(--border);scroll-margin-top:100px}
#app .pp-section h2{font-size:clamp(23px,2.6vw,31px);margin-bottom:9px}
#app .pp-section .pp-small{font-size:13px;color:#4f6781}
#app .pp-minor{background:#f6f9fd;border:1px solid var(--border);padding:10px 12px;border-radius:9px;margin-top:11px}
#app .pp-mark{display:inline-block;border-radius:5px;background:#fff4df;color:#775316;font-size:11px;font-weight:850;letter-spacing:.045em;padding:2px 6px;margin-right:5px}
#app .pp-timeline{margin:12px 0 0;padding:0;list-style:none}
#app .pp-timeline li{display:grid;grid-template-columns:95px minmax(0,1fr);gap:9px;padding:6px 0;border-top:1px solid #e5eef8;color:#17374e}
#app .pp-timeline b{color:#1c4670;font-size:14px}
#app .pp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:12px}
#app .pp-card{border:1px solid var(--border);border-radius:13px;background:#fff;overflow:hidden;display:flex;flex-direction:column}
#app .pp-service{display:grid;grid-template-columns:minmax(150px,31%) minmax(0,1fr);margin-top:11px}
#app .pp-service img{width:100%;height:100%;min-height:138px;aspect-ratio:4/3;object-fit:cover}
#app .pp-grid img{width:100%;aspect-ratio:16/9;object-fit:cover}
#app .pp-card >div{padding:11px 13px}
#app .pp-card h3{font-size:18px;margin:3px 0 6px}
#app .pp-card p{font-size:14px;margin:2px 0 6px}
#app .pp-card a{font-size:14px;font-weight:800;color:var(--brand);text-decoration:underline}
@media(max-width:730px){#app .pp-hero{grid-template-columns:minmax(0,1fr);padding:20px;gap:15px;border-radius:16px}#app .pp-hero figure{justify-self:start;width:min(100%,140px)}#app .pp-body{grid-template-columns:minmax(0,1fr);gap:17px}#app .pp-contact{grid-row:1;position:static}#app .pp-service{grid-template-columns:minmax(0,1fr)}#app .pp-service img{min-height:0;height:auto;aspect-ratio:16/9}#app .pp-tabs{gap:8px 14px}}
@media(max-width:450px){#app .pp-grid{grid-template-columns:minmax(0,1fr)}}

#app .pp-badges a{border:1px solid #c6daf0;border-radius:999px;background:#fff;color:#27517a;font-size:13px;font-weight:750;padding:5px 11px;text-decoration:none}#app .pp-contact .pp-cta{width:100%;box-sizing:border-box}#app .pdoc{overflow-wrap:anywhere}#app .pdoc *{min-width:0}#app .pp-contact a:not(.pp-cta){color:#164b84}#app .pp-section:last-child{border-bottom:0;margin-bottom:0}#app .pp-contact .pp-small{font-size:13px}#app .pp-reference{margin-top:8px!important;font-size:13px}#app .pp-card .pp-mark{align-self:flex-start}
</style>
<div class="pdoc" data-layout="tth-doctor-2026-12-11">
 <section class="pp-hero">
  <div><div class="pp-kicker">Đội ngũ bác sĩ</div>${rank?'<div class="pp-deg">'+safe(rank)+'</div>':""}
  <h1 class="pp-name">${safe(fullName)}</h1>${role?'<p class="pp-role">'+safe(role)+'</p>':""}
  <div class="pp-badges">${showSp}${siteTag}</div>
  <button type="button" class="pp-cta" data-doctor-jump="hen-kham">Liên hệ cơ sở</button></div>
  ${photo?'<figure><img src="'+safe(photo)+'" alt="Ảnh chân dung minh họa"><figcaption>Ảnh minh họa</figcaption></figure>':''}
 </section>
 <nav class="pp-tabs" aria-label="Nội dung hồ sơ">
  <button type="button" data-doctor-jump="chuyen-mon">Chuyên môn</button><button type="button" data-doctor-jump="kinh-nghiem">Đào tạo và kinh nghiệm</button>${link?'<button type="button" data-doctor-jump="dich-vu">Dịch vụ tại cơ sở</button>':""}<button type="button" data-doctor-jump="tim-hieu">Tìm hiểu thêm</button>
 </nav>
 <div class="pp-body">
  <div class="pp-flow">
   <section class="pp-section" id="chuyen-mon"><h2>Phạm vi thăm khám</h2>
    <p>${safe(care)}</p><p class="pp-reference">${safe(next)}</p>
   </section>
   <section class="pp-section" id="kinh-nghiem"><h2>Đào tạo và kinh nghiệm</h2><p class="pp-small"><span class="pp-mark">DỮ LIỆU MINH HỌA</span> Không phải thông tin đào tạo hoặc công tác của bác sĩ.</p>
    <ol class="pp-timeline"><li><b>Đào tạo</b><span>Tốt nghiệp chương trình Bác sĩ Y khoa.</span></li><li><b>Chuyên sâu</b><span>${safe(core)}</span></li><li><b>Công tác</b><span>Khám và điều trị tại khoa chuyên môn; tham gia hội chẩn và sinh hoạt chuyên môn.</span></li></ol>
   </section>
   ${link?recordAttrs:""}
   <section class="pp-section" id="tim-hieu"><h2>Tìm hiểu thêm</h2>
    <div class="pp-grid">
     <article class="pp-card"><img src="../assets/img/phongBenh.jpg" alt="Ảnh minh họa bài viết"><div><span class="pp-mark">BÀI VIẾT MẪU</span><h3>${safe(story)}</h3></div></article>
     <article class="pp-card"><img src="../assets/img/videoTuVan.jpg" alt="Ảnh minh họa video"><div><span class="pp-mark">VIDEO MẪU</span><h3>Chuẩn bị giấy tờ và kết quả thăm khám</h3></div></article>
    </div>
   </section>
  </div>
  <aside class="pp-contact" id="hen-kham" aria-label="Nơi khám và liên hệ">
   <h2>Nơi khám và liên hệ</h2><dl>${site?'<dt>Cơ sở</dt><dd>'+safe(site)+'</dd>':""}${place.address?'<dt>Địa chỉ</dt><dd>'+safe(place.address)+'</dd>':""}<dt>Lịch khám</dt><dd>${isEmergency?"Liên hệ cơ sở để được hướng dẫn tiếp nhận.":"Vui lòng liên hệ cơ sở để xác nhận ngày, giờ khám của bác sĩ."}</dd></dl>
   <a class="pp-cta" href="${safe(direct)}">${safe(contact)}</a>
  </aside>
 </div>
</div>`;
 const trail=headerTrail?.cloneNode(true);
 if(trail)main.replaceChildren(trail,article);else main.replaceChildren(article);
 doc.title=[head,sp,"TTH Healthcare"].filter(Boolean).join(" | ");
 let desc=doc.querySelector('meta[name="description"]');if(!desc){desc=doc.createElement("meta");desc.name="description";doc.head.append(desc)}
 desc.content=[head,sp,site].filter(Boolean).join(" · ")+". Thông tin chuyên khoa, cơ sở công tác và hướng dẫn xác nhận lịch khám.";
 const controls=doc.createElement("script");
 controls.textContent='document.addEventListener("click",function(e){const b=e.target.closest("[data-doctor-jump]");if(!b)return;const dest=document.getElementById(b.dataset.doctorJump);if(!dest)return;e.preventDefault();dest.scrollIntoView({behavior:"smooth",block:"start"});});';
 doc.body.append(controls);
 data[key]="<!doctype html>"+doc.documentElement.outerHTML;
}
source.textContent=JSON.stringify(data);
})();
