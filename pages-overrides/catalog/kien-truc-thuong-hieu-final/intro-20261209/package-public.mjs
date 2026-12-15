const ids=['tri','chau','thao','phuc','tam','tth'];
function publicPackageCatalog(DATA){
 const wording=(v,e)=>'<span class="tth-official-bi" lang="vi">'+v+'</span><span class="tth-official-bi" lang="en">'+e+'</span>';
 const nav=(dest,v,e,cls='sp-pkg-go')=>'<a class="'+cls+'" href="#'+dest+'">'+wording(v,e)+'</a>';
 const offers={
   tri:['Dịch vụ Tai Mũi Họng','Ear, nose and throat services'],
   chau:['Dịch vụ Nhãn khoa','Eye care services'],
   thao:['Dịch vụ Răng Hàm Mặt','Dental and maxillofacial services'],
   phuc:['Y học cổ truyền và phục hồi chức năng','Traditional medicine and rehabilitation'],
   tam:['Dịch vụ thẩm mỹ','Aesthetic services'],
   tth:['Răng Hàm Mặt và Phẫu thuật Tạo hình Thẩm mỹ','Dentistry and plastic surgery']
 };
 for(const [id,labels] of Object.entries(offers)){
  const d=DATA[id];if(!d)continue;
  const root=document.createElement('template');root.innerHTML=d.body;
  const template=n=>root.content.querySelector('template[id="tpl-'+n+'"]');
  const home=template('home'),catalog=template('med-packages'),price=template('med-prices');
  if(!catalog)continue;
  const oldCards=Array.from((home?.content||root.content).querySelectorAll('.pkg-final-grid .pkg-final-card img'));
  const photo=(index)=>{
   const n=oldCards[index]?.cloneNode();
   if(!n)return '';
   n.alt='';n.removeAttribute('style');n.removeAttribute('id');n.removeAttribute('class');
   return '<figure class="sp-pkg-thumb">'+n.outerHTML+'</figure>';
  };
  const verified=['phuc','tth'].includes(id);
  const help=[['treatment',labels[0],labels[1],'Tìm hiểu dịch vụ, kỹ thuật và đội ngũ chuyên môn.','Explore services, procedures and medical teams.','Xem dịch vụ','Explore services'],
   [verified?'med-book':'guide','Tư vấn trước khi khám','Before your visit','Tìm hiểu cách liên hệ, đăng ký khám và chuẩn bị giấy tờ.','Find out how to contact the hospital and prepare for your visit.',verified?'Liên hệ bệnh viện':'Xem hướng dẫn',verified?'Contact the hospital':'Visit guide']];
  const cards=help.map(([dst,title,en,desc,descEn,cta,ctaEn],index)=>'<article class="sp-pkg-tile">'+photo(index)+'<div class="sp-pkg-copy"><h3>'+wording(title,en)+'</h3><p>'+wording(desc,descEn)+'</p>'+nav(dst,cta,ctaEn)+'</div></article>').join('');
  const grid='<div class="sp-pkg-grid">'+cards+'</div>';
  const content='<section class="sp-pkg"><header class="sp-pkg-head"><h2>'+wording('Tư vấn gói khám','Health check-up enquiries')+'</h2><p>'+wording('Tìm hiểu dịch vụ và các bước chuẩn bị trước khi đến bệnh viện.','Find services and prepare for your visit.')+'</p></header>'+grid+(verified?nav('med-prices','Xem chi phí dịch vụ','View service fees','sp-pkg-fees'):'')+'</section>';
  catalog.innerHTML=content;
  const packageLinks=(target)=>{
   for(const a of target.querySelectorAll('a[href^="#med-package-"]')){a.href='#med-packages';a.innerHTML=wording('Tư vấn gói khám','Health check-up enquiries');}
  };
  const swapHome=(target)=>{
   for(const old of target.querySelectorAll('.pkg-final-grid')){
    const section=old.closest('section')||old.parentElement;
    const x=document.createElement('div');x.className='sp-pkg sp-pkg-home';x.innerHTML=grid;
    old.replaceWith(x);
    const h=section.querySelector('h2'),p=section.querySelector('.un-head p'),button=section.querySelector('.un-head .un-more');
    if(h)h.innerHTML=wording('Gói khám và sàng lọc','Health check-ups and screening');
    if(p)p.innerHTML=wording('Tìm hiểu các lựa chọn khám và cách liên hệ bệnh viện.','Explore your care options and how to reach the hospital.');
    if(button)button.innerHTML=wording('Xem thông tin','View information');
   }
   packageLinks(target);
  };
  swapHome(root.content);if(home)swapHome(home.content);
  for(const t of root.content.querySelectorAll('template[id]')){
   if(/^tpl-med-package-\d+$/.test(t.id)){t.innerHTML=content;continue}
   packageLinks(t.content);
  }
  if(price){
   for(const tr of price.content.querySelectorAll('tr'))if(/giá mẫu|sample price/i.test(tr.textContent))tr.remove();
   for(const tbl of price.content.querySelectorAll('table'))if(!tbl.querySelector('td'))tbl.remove();
   for(const p of price.content.querySelectorAll('p'))if(p.textContent.includes('Bảng sau chỉ minh họa'))p.innerHTML=wording('Liên hệ bệnh viện để được hướng dẫn về chi phí, bảo hiểm và thanh toán.','Contact the hospital about service fees, insurance and payment.');
   for(const n of price.content.querySelectorAll('.med-disclaimer'))n.remove();
  }
  d.body=root.innerHTML;
 }
}
export function publishPackageLayouts(input){
 let s=input.toString('utf8');
 function once(key,replacement){if(s.split(key).length!==2)throw Error('Package marker changed: '+key);s=s.replace(key,()=>replacement)}
 const slot='\nfor(const item of Object.values(DATA)){if(item.contact)';
 once(slot,'\n('+publicPackageCatalog.toString()+')(DATA);'+slot);
 for(const [varName,marker] of [['DEMO_REGISTRY','\nlet demoPref={};'],['NORMALIZED','\nfunction normalizedBooking(book){']]){
  once(marker,'\nfor(const id of '+JSON.stringify(ids)+') if('+varName+'[id]) '+varName+'[id].packages=[];'+marker);
 }
 const css=`#app .sp-pkg{max-width:900px;margin-inline:auto;color:#182e3d}
 #app .sp-pkg-home{max-width:none}
 #app .sp-pkg-head{padding:16px 18px;background:#15313b;border-radius:12px;margin-bottom:12px;color:#fff;border-inline-start:4px solid var(--accent,#086b62)}
 #app .sp-pkg-head h2{font-size:clamp(20px,2.55vw,30px);line-height:1.1;margin:0 0 6px;color:#fff}
 #app .sp-pkg-head p{font-size:14px;margin:0;color:#e1efeb}
 #app .sp-pkg-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:stretch}
 #app .sp-pkg-tile{display:flex;flex-direction:column;overflow:hidden;min-width:0;border:1px solid #d6e1e2;border-radius:12px;background:#fff}
 #app .sp-pkg-thumb{position:relative;aspect-ratio:16/9;margin:0;line-height:0;background:#dde8e4;overflow:hidden}
 #app .sp-pkg-thumb img{width:100%;height:100%;position:absolute;inset:0;object-fit:cover}
 #app .sp-pkg-copy{display:flex;flex-direction:column;flex:1;padding:13px}
 #app .sp-pkg-copy h3{font-size:clamp(16px,2.1vw,23px);line-height:1.18;margin:0 0 6px}
 #app .sp-pkg-copy p{font-size:14px;line-height:1.35;margin:0 0 8px}
 #app .sp-pkg-go,#app .sp-pkg-fees{display:flex;min-height:44px;align-items:center;padding:6px 10px;margin-top:auto;background:#e9f2ef;color:#123e3b;font-weight:750;font-size:13px;border-radius:7px;text-decoration:none}
 #app .sp-pkg-fees{margin-block:10px;background:transparent;width:max-content;max-width:100%;text-decoration:underline}
 #app .sp-pkg :is(a):focus-visible{outline:3px solid var(--accent,#086b62);outline-offset:-3px}
 body[data-public-pkg] :is(.preview-disclosure,.preview-separator){display:none!important}
 @media(max-width:550px){#app .sp-pkg-head{padding:10px 12px}#app .sp-pkg-grid{gap:7px}#app .sp-pkg-copy{padding:8px}#app .sp-pkg-copy p{display:none}#app .sp-pkg-go{font-size:12px;padding-inline:7px}}
 `;
 const watch=`(()=>{const ids=${JSON.stringify(ids)};let q=false;function r(){q=false;
 const on=typeof active==='string'&&ids.includes(active)&&typeof currentHash==='string'&&(currentHash==='#med-packages'||currentHash.startsWith('#med-package-'));
 document.body?.toggleAttribute('data-public-pkg',on);
 for(const n of document.querySelectorAll('.preview-disclosure,.preview-separator')){
  if(on&&!n.hasAttribute('data-pkg-copy-clean')){n.setAttribute('data-pkg-copy-clean','');n.style.setProperty('display','none','important')}
  else if(!on&&n.hasAttribute('data-pkg-copy-clean')){n.removeAttribute('data-pkg-copy-clean');n.style.removeProperty('display')}
 }
 if(!on)return;
 const app=document.querySelector('#app'),host=app?.querySelector('.sp-inner');
 if(host&&host.querySelector('.sp-pkg')){host.style.setProperty('grid-template-columns','minmax(0,1fr)','important');host.querySelector('.sp-copy')?.style.setProperty('grid-column','1','important');host.querySelector('.sp-rail')?.style.setProperty('grid-column','1','important')}
 }function later(){if(!q){q=true;queueMicrotask(r)}} new MutationObserver(later).observe(document.documentElement,{subtree:true,childList:true});addEventListener('hashchange',later);r()})();`;
 const redirect=`(()=>{const u=new URL(location.href);if(!${JSON.stringify(ids)}.includes(u.searchParams.get('site')))return;const old=u.searchParams.get('page')||u.hash.slice(1);if(/^med-package-[0-9]+$/.test(old)){u.searchParams.set('page','med-packages');u.hash='';history.replaceState(history.state,'',u);}})();`;
 once('</head>','<script id="tth-old-package-route">'+redirect+'</script></head>');
 once('</body>','<style id="tth-public-package-layout">'+css+'</style><script id="tth-public-package-layout-js">'+watch+'</script></body>');
 return Buffer.from(s);
}
