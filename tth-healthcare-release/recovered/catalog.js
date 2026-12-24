(()=>{
const payload=document.getElementById('pagesData');if(!payload)return;
const pages=JSON.parse(payload.textContent), rows={}, edits=new Map();
const tidy=s=>String(s||'').replace(/\s+/g,' ').trim();
const text=e=>tidy(e?.textContent);
const slug=s=>tidy(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const general='kham-suc-khoe-tong-quat';
const docFor=(k)=>{if(edits.has(k))return edits.get(k);const d=new DOMParser().parseFromString(pages[k],'text/html');edits.set(k,d);return d;};
const template=d=>d.querySelector('template#tpl')?.content;
const base=(a)=>a?.getAttribute('href')?.split(/[?#]/)[0];
const branchKey=k=>k?.match(/^MS_(TTH(?:Vinh|HaTinh|QuangBinh))_/)?.[1]||k?.match(/^Microsite_(TTH(?:Vinh|HaTinh|QuangBinh))\./)?.[1]||'';
const sitesOf=c=>[...new Map([...c.querySelectorAll('a[href^="Microsite_TTH"]')].filter(a=>pages[base(a)]).map(a=>[base(a),{route:base(a),name:text(a)||base(a),branch:branchKey(base(a))}])).values()];
const saveRow=o=>{const prev=rows[o.id]||{};rows[o.id]={...prev,...o,sites:[...new Map([...(prev.sites||[]),...(o.sites||[])].map(s=>[s.route,s])).values()],desc:prev.desc||o.desc,img:prev.img||o.img,cost:o.cost||prev.cost,terms:o.terms||prev.terms};};
const bind=(a,url)=>{a.href=url;a.dataset.catalogRoute=url;};
const detail=(id,from,branch)=>(id===general?'DichVu_ChiTiet.html':'Demo_ChiTiet.html')+'?'+new URLSearchParams(id===general?{from,branch}:{catalog:id,from,branch});
const booking=(title,from,branch,category)=>'DatLich_Offline.html?'+new URLSearchParams({nav_subject:title,nav_from:from,nav_object:category,branch});
const css=`
#app .catalog-grid{align-items:stretch!important;grid-auto-rows:1fr!important}
#app .catalog-grid>.catalog-card{display:flex!important;flex-direction:column!important;align-self:stretch!important;min-height:0!important;min-width:0!important;height:100%!important;max-height:none!important}
#app .catalog-card>.catalog-copy{display:flex!important;flex-direction:column!important;flex:1 1 auto!important;min-height:0!important;min-width:0!important}
#app .catalog-card .catalog-bottom{margin-top:auto!important;min-width:0}
#app .catalog-card .catalog-buttons{grid-template-columns:repeat(2,minmax(0,1fr))!important;align-items:stretch!important}
#app .catalog-card .catalog-buttons>a{box-sizing:border-box;min-width:0;min-height:46px!important;text-align:center;white-space:normal!important;justify-content:center;line-height:1.28}
#app .catalog-card a[href^="Microsite_"]{max-width:100%;white-space:normal!important;overflow-wrap:anywhere}
#app .catalog-card .catalog-copy>h3,#app .catalog-card .catalog-copy>p{display:block!important;overflow:visible!important;-webkit-line-clamp:unset!important;overflow-wrap:anywhere}
#app .fx .fx-grid{align-items:stretch!important;grid-auto-rows:1fr!important}
#app .fx .fx-card:not([hidden]){height:100%!important}
#app .fx .fx-actions{margin-top:auto!important}
#app .catalog-detail{--ink:#143457;--calblue:#0b3990;--line:#d7e6f6;color:var(--ink);max-width:1210px;margin:0 auto 32px}
#app .catalog-detail a:focus-visible,#app .catalog-detail select:focus-visible{outline:3px solid #1b78d0;outline-offset:3px}
#app .cat-back{display:inline-flex;margin:0 0 14px;color:#103e8f;text-decoration:none;font-weight:750;font-size:14px}
#app .cat-intro{display:grid;grid-template-columns:1.35fr 1fr;overflow:hidden;min-height:230px;border:1px solid var(--line);border-radius:16px;background:#edf5ff}
#app .cat-intro.cat-nophoto{grid-template-columns:1fr;min-height:0}
#app .cat-intro>div{padding:26px clamp(20px,4vw,42px);align-self:center}
#app .cat-intro img{margin:0;display:block;width:100%;height:100%;min-height:230px;max-height:310px;object-fit:cover}
#app .cat-kicker{font-size:13px;font-weight:800;color:#0b459b}
#app .cat-intro h1{font-size:clamp(30px,4vw,48px);line-height:1.15;margin:8px 0 12px;color:#103569;overflow-wrap:anywhere}
#app .cat-intro p{line-height:1.6;margin:0;max-width:68ch}
#app .cat-body{display:grid;grid-template-columns:1.5fr 1fr;gap:16px;margin-top:16px;align-items:start}
#app .cat-panel{min-width:0;padding:21px 23px;border:1px solid var(--line);border-radius:13px;background:#fff}
#app .cat-panel h2{font-size:21px;margin:0 0 12px;color:#123d78}
#app .cat-panel h3{font-size:16px;margin:14px 0 6px}
#app .cat-panel p,#app .cat-panel li{line-height:1.55;overflow-wrap:anywhere}
#app .cat-panel ul{padding-left:20px}
#app .rehab-stack{display:grid;align-content:start;gap:14px;min-width:0}
#app .rehab-eyebrow{font-size:11px;font-weight:800;letter-spacing:.06em;color:#12519b;margin-bottom:7px}
#app .rehab-audience{padding:12px 14px;background:#edf5ff;border-radius:8px}
#app .cat-panel .rehab-steps{list-style:none;counter-reset:rehab;margin:14px 0 0;padding:0}
#app .rehab-steps li{counter-increment:rehab;padding:10px 0 10px 42px;position:relative;border-bottom:1px solid #e0ebf6}
#app .rehab-steps li:last-child{border-bottom:0;padding-bottom:0}
#app .rehab-steps li:before{content:counter(rehab);position:absolute;left:0;top:12px;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#e4efff;color:#114c99;font-weight:750}
#app .rehab-steps h3{margin:0 0 4px;color:#123e76}
#app .rehab-steps p{margin:0}
#app .rehab-related{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:8px}
#app .rehab-tile{display:grid;gap:4px;min-height:59px;text-decoration:none;background:#f4f8fd;border:1px solid #dce8f7;border-radius:8px;padding:9px 12px;color:#103e79}
#app .rehab-source-link{display:block;margin-top:12px;font-weight:700}
#app .cat-note{border-left:3px solid #4d87c9;background:#f2f7fd;padding:9px 12px;font-size:13px;margin-top:16px;color:#325073}
#app .cat-select{width:100%;min-height:44px;border:1px solid #bacfe9;border-radius:8px;padding:7px;font:inherit;margin:6px 0 12px;background:#fff}
#app .cat-go{display:inline-flex;min-height:44px;padding:8px 16px;align-items:center;justify-content:center;background:var(--calblue);color:#fff;border-radius:8px;text-decoration:none;font-weight:750}
@media(max-width:760px){#app .cat-intro,#app .cat-body{grid-template-columns:1fr}#app .cat-intro img{min-height:0;max-height:225px}}
`;
const navRuntime=`
window.addEventListener('click',e=>{
 const source=e.target.closest?.('a[data-rehab-source]');
 if(source&&['benhvientthhatinh.vn','www.benhvientthhatinh.vn','benhvientthvinh.vn','www.benhvientthvinh.vn'].includes(source.hostname)){e.stopImmediatePropagation();return;}
 const a=e.target.closest?.('a[data-catalog-route]');
 if(!a||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.button!==0)return;
 const to=a.dataset.catalogRoute;
 if(!/^[\\w-]+\\.html(?:[?#][^\\s]*)?$/.test(to)||window.parent===window)return;
 e.preventDefault();e.stopImmediatePropagation();window.parent.postMessage({type:'TTH_WEBSITE_OFFLINE_NAV',target:to},'*');
},true);`;
let instances=0;
const keys=['DichVu_DanhSach.html','GoiKham_DanhSach.html','UuDai_DanhSach.html','Main.html',...Object.keys(pages).filter(k=>/^MS_.*_DichVu\.html$|^Microsite_TTH.*\.html$/.test(k))].filter(k=>pages[k]);
for(const k of keys){
 const d=docFor(k), t=template(d);if(!t)continue;
 const main=t.querySelector('main');if(!main)continue;
 for(const c of main.querySelectorAll('article.card')){
   const title=text(c.querySelector('h3,h4'));if(!title)continue;
   const matching=[...c.querySelectorAll('a')].find(a=>['DichVu_ChiTiet.html','MS_TTHVinh_DichVuDacThu.html','UuDai_ChiTiet.html'].includes(base(a)));
   if(!matching)continue;
   const body=c.lastElementChild;if(body?.tagName!=='DIV')continue;
   const lead=text(body.querySelector('h3 + p,h3 + div,h4 + p,h4 + div'));
   const offer=base(matching)==='UuDai_ChiTiet.html';
   const category=offer?'Ưu đãi':/^Liệu trình|trị liệu/i.test(title)?'Liệu trình':'Gói khám';
   const id=(offer?'uu-dai-':'')+slug(title);
   const sites=sitesOf(c);
   const footer=matching.parentElement;
   const priceContainer=footer?.previousElementSibling;
   const rawCost=!offer&&/giá|chi phí/i.test(text(priceContainer))?text(priceContainer?.querySelector('strong')):'';
   const cost=/\d/.test(rawCost)?rawCost:'';
   const terms=offer?[...body.querySelectorAll('span')].find(e=>/^Thời gian áp dụng$/i.test(text(e)))?.parentElement?.querySelector('strong')?.textContent:'';
   const img=c.querySelector('img')?.getAttribute('src');
   saveRow({id,title,category,desc:lead,img,cost,terms:tidy(terms),sites,list:offer?'UuDai_DanhSach.html':category==='Liệu trình'?'DichVu_DanhSach.html':'GoiKham_DanhSach.html'});
   const scoped=branchKey(k);
   const branch=scoped&&sites.some(x=>x.branch===scoped)?scoped:sites.length===1?sites[0].branch:'';
   const route=detail(id,k,branch);
   bind(matching,route);
   const book=[...c.querySelectorAll('a')].find(a=>/^(Đặt lịch|Tư vấn)$/i.test(text(a)));
   if(book){
    if(branch)bind(book,booking(title,k,branch,category));
    else {bind(book,route);book.textContent='Chọn cơ sở';}
    if(book.parentElement===footer)footer.classList.add('catalog-buttons');
   }
   if(cost&&priceContainer){
     const lab=priceContainer.querySelector('span');if(lab&&!/tham khảo/i.test(text(lab)))lab.textContent=text(lab).replace(/^Giá/i,'Giá tham khảo');
   }
   if(scoped)for(const a of c.querySelectorAll('a[href^="Microsite_TTH"]'))if(branchKey(base(a))!==scoped&&sites.some(x=>x.branch===scoped))a.remove();
   c.classList.add('catalog-card');body.classList.add('catalog-copy');
   if(c.parentElement?.style.display==='grid'){
     c.parentElement.classList.add('catalog-grid');
     c.parentElement.style.setProperty('grid-auto-rows','1fr','important');
     c.parentElement.style.setProperty('align-items','stretch','important');
   }
   (footer===body?matching:footer?.parentElement===body?footer:footer?.parentElement)?.classList.add('catalog-bottom');
   c.dataset.catalogId=id;instances++;
 }
}
if(pages['DichVu_KyThuat.html']){
 const k='DichVu_KyThuat.html',d=docFor(k),t=template(d);
 for(const g of t?.querySelectorAll('.fx-grid')||[]){g.style.setProperty('grid-auto-rows','1fr','important');g.style.setProperty('align-items','stretch','important');}
 for(const c of t?.querySelectorAll('.fx-card')||[]){
   const title=text(c.querySelector('h3')),category='Kỹ thuật', id='ky-thuat-'+slug(title);if(!title)continue;
   const sites=sitesOf(c),intro=text(c.querySelector('.fx-card-head p')),cost=text(c.querySelector('.fx-price'));
   const actions=c.querySelector('.fx-actions');if(!actions)continue;
   const specialty=c.dataset.kind||'';const spLink=actions.querySelector('a:not(.fx-primary)');const clinic=base(spLink);
   saveRow({id,title,category,desc:intro,cost,clinic,specialty,sites,list:k});
   const q=detail(id,k,sites.length===1?sites[0].branch:'');
   if(spLink){bind(spLink,q);spLink.textContent='Chi tiết';spLink.setAttribute('aria-label','Xem chi tiết '+title);}
   else {const a=d.createElement('a');a.textContent='Chi tiết';bind(a,q);actions.append(a);}
   const book=actions.querySelector('a.fx-primary');
   if(book){if(sites.length===1&&sites[0].branch)bind(book,booking(title,k,sites[0].branch,category));else {bind(book,q);book.textContent='Chọn cơ sở';}}
   c.dataset.catalogId=id;instances++;
 }
}
if(pages['MS_TTHVinh_DichVuDacThu.html']){
 const k='MS_TTHVinh_DichVuDacThu.html',d=docFor(k),t=template(d),m=t?.querySelector('main');
 for(const h of m?.querySelectorAll('h2,h3')||[])if(/^Đặt lịch khám sức khỏe tổng quát tại/i.test(text(h)))h.textContent='Đăng ký tư vấn thai sản trọn gói tại Bệnh viện Đa khoa TTH Vinh';
 for(const a of m?.querySelectorAll('a')||[]){
  if(text(a)==='Dịch vụ & Gói khám'&&a.getAttribute('href')==='#')bind(a,'MS_TTHVinh_DichVu.html');
  if(text(a)==='Tiếp tục đặt lịch'&&a.getAttribute('href')==='#')bind(a,booking('Thai sản trọn gói',k,'TTHVinh','Gói khám'));
 }
}
const rehabData={
 'lieu-trinh-phuc-hoi-chuc-nang-sau-dot-quy':{
  department:'Phục hồi chức năng sau đột quỵ · TTH Hà Tĩnh',
  audience:'Người đã qua giai đoạn cấp và có nhu cầu được đánh giá khả năng vận động, đi lại hoặc tự thực hiện các sinh hoạt hằng ngày sau đột quỵ.',
  blocks:[
   ['Đánh giá chức năng','Trao đổi hồ sơ điều trị, mức hỗ trợ hiện tại và những việc người bệnh muốn tự làm lại. Nhân viên chuyên môn đánh giá khả năng vận động và sinh hoạt.'],
   ['Tập vận động có hướng dẫn','Tập các khả năng như ngồi, chuyển tư thế, giữ thăng bằng hoặc đi lại tùy theo mức độ và chỉ định.'],
   ['Hoạt động trị liệu','Luyện các thao tác phục vụ sinh hoạt hằng ngày; người chăm sóc có thể được hướng dẫn cách hỗ trợ phù hợp.']
  ],
  timing:'Bệnh viện không công bố số buổi hoặc thời lượng cố định cho liệu trình này. Kế hoạch tập, thời lượng mỗi buổi và mốc đánh giá lại được xác định sau buổi đánh giá chức năng.',
  preparation:'Có thể mang giấy ra viện, kết quả chẩn đoán hình ảnh gần đây, danh sách thuốc đang dùng và hồ sơ phục hồi trước đó nếu có.',
  pricing:'Chưa có giá trọn liệu trình được xác nhận từ nguồn công khai. Hỏi cơ sở về phí khám đánh giá, đơn giá kỹ thuật, số buổi dự kiến và khoản ngoài phạm vi BHYT nếu có.',
  phone:['0911 92 91 92','0911929192'],
  contact:'https://www.benhvientthhatinh.vn/lien-he',
  rates:'https://www.benhvientthhatinh.vn/tin-tuc/bang-gia-dich-vu-benh-vien',
  links:[
   ['Chuyên khoa','Khoa Phục hồi chức năng TTH Hà Tĩnh','https://www.benhvientthhatinh.vn/public/chuyen-khoa/khoa-phuc-hoi-chuc-nang'],
   ['Bài và video','Hoạt động phục hồi chức năng sau đột quỵ','https://benhvientthhatinh.vn/tin-tuc/khoi-phuc-cac-chuc-nang-da-mat-sau-dot-quy-bang-cac-bai-tap-phuc-hoi-chuc-nang'],
   ['Hướng dẫn','Hướng dẫn khám tại TTH Hà Tĩnh','MS_TTHHaTinh_HuongDan.html']
  ]
 },
 'lieu-trinh-vat-ly-tri-lieu-cot-song':{
  department:'Khoa Y học cổ truyền – Phục hồi chức năng · TTH Vinh',
  audience:'Người có đau vùng cổ hoặc thắt lưng, hạn chế vận động và muốn được thăm khám để biết vật lý trị liệu có phù hợp hay không.',
  blocks:[
   ['Thăm khám và đánh giá vận động','Trao đổi về vị trí đau, công việc và sinh hoạt bị ảnh hưởng; bác sĩ đánh giá trước khi lựa chọn phương án.'],
   ['Thực hiện kỹ thuật theo chỉ định','Khoa công bố các kỹ thuật như siêu âm điều trị và kéo giãn cột sống cổ hoặc thắt lưng. Không mặc định mọi người bệnh đều cần thực hiện các kỹ thuật này.'],
   ['Theo dõi và điều chỉnh','Tại các lần hẹn, trao đổi về thay đổi triệu chứng và khả năng vận động để cơ sở xem xét điều chỉnh kế hoạch.']
  ],
  timing:'Không có thời lượng buổi hoặc số buổi chuẩn chung được công bố. Bác sĩ tư vấn lịch thực hiện, khoảng cách giữa các buổi và thời điểm đánh giá lại sau khi thăm khám.',
  preparation:'Có thể mang phim hoặc kết quả chụp gần đây, đơn thuốc và hồ sơ điều trị cột sống đã có để bác sĩ đối chiếu.',
  pricing:'Chưa có giá trọn liệu trình được xác nhận từ nguồn công khai. Bệnh viện có danh mục giá theo kỹ thuật; hỏi phí khám, đơn giá từng chỉ định và tổng chi phí dự kiến trước khi thực hiện.',
  phone:['0948 956 622','0948956622'],
  contact:'https://www.benhvientthvinh.vn/lien-he',
  rates:'https://benhvientthvinh.vn/danh-muc/bang-gia-dich-vu',
  links:[
   ['Chuyên khoa','Khoa Y học cổ truyền – Phục hồi chức năng TTH Vinh','https://www.benhvientthvinh.vn/chuyen-khoa/khoa-y-hoc-co-truyen-phuc-hoi-chuc-nang'],
   ['Danh mục','Dịch vụ và kỹ thuật tại TTH Vinh','MS_TTHVinh_DichVu.html'],
   ['Hướng dẫn','Hướng dẫn khám tại TTH Vinh','MS_TTHVinh_HuongDan.html']
  ]
 },
};

for(const key of Object.keys(rehabData))if(rows[key])rows[key].rehab=rehabData[key];
const runtimeDetail=function(data){
 const q=new URLSearchParams(window.__TTH_OFFLINE_ROUTE_QUERY__||'');
 let item=data[q.get('catalog')];if(!item?.title)return;
 const host=document.querySelector('#app main');if(!host)return;
 const el=(tag,x,cls)=>{const n=document.createElement(tag);if(x)n.textContent=x;if(cls)n.className=cls;return n;};
 const link=(title,href,cls)=>{const a=el('a',title,cls);a.href=href;a.dataset.catalogRoute=href;return a;};
 const root=el('div','','catalog-detail');root.dataset.catalogDetail=item.id;
 const from=q.get('from');root.append(link('← Quay lại danh mục',from&&/^(?:DichVu_DanhSach|DichVu_KyThuat|GoiKham_DanhSach|UuDai_DanhSach|Main|MS_\w+|Microsite_\w+)\.html$/.test(from)?from:item.list,'cat-back'));
 const intro=el('section','','cat-intro'+(item.img?'':' cat-nophoto')),copy=el('div');
 copy.append(el('div',item.category+(item.specialty?' · '+item.specialty:''),'cat-kicker'),el('h1',item.title));
 if(item.desc)copy.append(el('p',item.desc));
 intro.append(copy);if(item.img){const img=el('img');img.src=item.img;img.alt='Ảnh minh họa: '+item.title;intro.append(img);}
 root.append(intro);
 if(item.rehab){
  const r=item.rehab, site=item.sites[0];
  const mk=(tag,s,c)=>el(tag,s,c);
  const out=(name,href,cls)=>{
   if(!/^https:\/\//.test(href))return link(name,href,cls);
   const a=mk('a',name,cls);a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.dataset.rehabSource='1';return a;
  };
  const box=(k,h)=>{const sec=mk('section','','cat-panel rehab-panel');if(k)sec.append(mk('div',k,'rehab-eyebrow'));sec.append(mk('h2',h));return sec;};
  const body=mk('div','','cat-body rehab-body'), left=mk('div','','rehab-stack'), right=mk('aside','','rehab-stack');
  const content=box('01 · NỘI DUNG','Liệu trình gồm những gì?');
  content.append(mk('p',r.audience,'rehab-audience'));
  const steps=mk('ol','','rehab-steps');for(const [title,desc] of r.blocks){const li=mk('li');li.append(mk('h3',title),mk('p',desc));steps.append(li);}content.append(steps);left.append(content);
  const timing=box('02 · LỊCH THỰC HIỆN','Thời gian và số buổi');timing.append(mk('p',r.timing),mk('h3','Hồ sơ nên mang theo'),mk('p',r.preparation));left.append(timing);
  const related=box('04 · ĐỌC THÊM','Thông tin liên quan');
  const links=mk('div','','rehab-related');for(const [label,title,href] of r.links){const a=out('',href,'rehab-tile');a.append(mk('small',label),mk('strong',title));links.append(a);}related.append(links);related.style.marginTop="16px";
  const booking=box('CƠ SỞ TIẾP NHẬN','Đăng ký đánh giá');
  booking.append(mk('strong',site.name),mk('p',r.department));
  const dest='DatLich_Offline.html?'+new URLSearchParams({branch:site.branch,nav_subject:item.title,nav_object:item.category,nav_from:'Demo_ChiTiet.html'});
  booking.append(link('Mở biểu mẫu đặt lịch đánh giá',dest,'cat-go'),out('Liên hệ bệnh viện · '+r.phone[0],r.contact,'rehab-source-link'));right.append(booking);
  const cost=box('03 · CHI PHÍ','Giá và bảo hiểm');cost.append(mk('p',r.pricing),out('Xem bảng giá dịch vụ công bố',r.rates,'rehab-source-link'));
  cost.append(mk('p','Bảng giá kỹ thuật không phải báo giá trọn liệu trình.','cat-note'));right.append(cost);
  body.append(left,right);root.append(body,related);
  host.replaceChildren(root);document.title=item.title+' – TTH Healthcare';return;
 }

 const body=el('div','','cat-body'),info=el('section','','cat-panel'),action=el('section','','cat-panel');
 info.append(el('h2',item.category==='Ưu đãi'?'Điều kiện và thời gian áp dụng':'Cơ sở và thông tin chi phí'));
 if(item.terms)info.append(el('p','Thời gian theo mẫu: '+item.terms+'.'));
 if(item.sites.length){const ul=el('ul');for(const x of item.sites){const li=el('li');li.append(link(x.name,x.route));ul.append(li);}info.append(ul);}
 else info.append(el('p','Chưa có danh sách cơ sở trong bản xem thử.'));
 if(item.cost)info.append(el('p','Chi phí tham khảo: '+item.cost+'.'));
 if(item.clinic)info.append(link('Xem chuyên khoa '+(item.specialty||''),item.clinic));
 info.append(el('div',item.category==='Ưu đãi'?'Ưu đãi trong bản xem thử, không xác nhận còn hiệu lực.':'Thông tin xem thử. Phạm vi thực hiện và chi phí do cơ sở xác nhận.','cat-note'));
 action.append(el('h2',item.category==='Ưu đãi'?'Hỏi về ưu đãi':'Chọn cơ sở'));
 if(item.sites.length){
   const select=el('select','','cat-select');select.id='catalog-branch';
   const lab=el('label','Bệnh viện');lab.htmlFor=select.id;action.append(lab,select);
   for(const x of item.sites){const o=el('option',x.name);o.value=x.branch||x.route;select.append(o);}
   if([...select.options].some(x=>x.value===q.get('branch')))select.value=q.get('branch');
   const btn=link(item.category==='Ưu đãi'?'Xem đầu mối liên hệ':'Mở biểu mẫu đặt lịch','HuongDan_LienHe.html','cat-go');
   const change=()=>{const dest=item.category==='Ưu đãi'?item.sites.find(x=>(x.branch||x.route)===select.value)?.route:'DatLich_Offline.html?'+new URLSearchParams({branch:select.value,nav_subject:item.title,nav_object:item.category,nav_from:'Demo_ChiTiet.html'});btn.href=dest||'HuongDan_LienHe.html';btn.dataset.catalogRoute=dest||'HuongDan_LienHe.html';};
   select.addEventListener('change',change);change();action.append(btn);
 }else action.append(link('Xem đầu mối liên hệ','HuongDan_LienHe.html','cat-go'));
 body.append(info,action);root.append(body);host.replaceChildren(root);
 document.title=item.title+' – TTH Healthcare';
};
if(pages['Demo_ChiTiet.html']){
 const d=docFor('Demo_ChiTiet.html'),s=d.createElement('script');
 s.textContent="document.addEventListener('DOMContentLoaded',()=>{("+runtimeDetail.toString()+")("+JSON.stringify(rows).replace(/</g,'\\u003c')+");},{once:true});";
 d.body.append(s);
}
if(pages['DichVu_ChiTiet.html']){
 const d=docFor('DichVu_ChiTiet.html'),s=d.createElement('script');
 function packageBooking(){
  const map=['TTHVinh','TTHHaTinh','TTHQuangBinh'];
  const root=document.querySelector('#app .pkg'),guide=root?.querySelector('[data-guide]');
  if(!guide)return;
  const a=document.createElement('a');a.className='cta';a.textContent='Mở biểu mẫu đặt lịch';guide.before(a);
  guide.classList.replace('cta','second');
  const change=()=>{
   const pressed=root.querySelector('[data-location][aria-pressed=true]');
   const branch=map[Number(pressed?.dataset.location)||0];
   const href='DatLich_Offline.html?'+new URLSearchParams({branch,nav_subject:'Khám sức khỏe tổng quát',nav_from:'DichVu_ChiTiet.html',nav_object:'Gói khám'});
   a.href=href;a.dataset.catalogRoute=href;
  };
  const n=map.indexOf(new URLSearchParams(window.__TTH_OFFLINE_ROUTE_QUERY__||'').get('branch'));if(n>0)root.querySelectorAll('[data-location]')[n]?.click();
  change();
  root.addEventListener('click',e=>{if(e.target.closest('[data-location]'))queueMicrotask(change);});
 }
 s.textContent="document.addEventListener('DOMContentLoaded',("+packageBooking.toString()+"),{once:true});";d.body.append(s);
}
for(const [k,d] of edits){
 const st=d.createElement('style');st.textContent=css;d.head.append(st);
 const rt=d.createElement('script');rt.textContent=navRuntime;d.head.prepend(rt);
 pages[k]='<!doctype html>'+d.documentElement.outerHTML;
}
payload.textContent=JSON.stringify(pages);
})();
