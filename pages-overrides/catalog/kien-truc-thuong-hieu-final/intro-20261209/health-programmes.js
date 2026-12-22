/* Separate illustrative health activities from verified offers. This is only a review mockup; no registration endpoint is created. */
((sites,raw)=>{
 const ids=['bach','tri','chau','thao','phuc','tam','tth'];
 const bi=(vi,en)=>'<span class="tth-official-bi" lang="vi">'+vi+'</span><span class="tth-official-bi" lang="en">'+en+'</span>';
 const labels={past:['Đã diễn ra','Past events'],current:['Đang diễn ra','Ongoing events'],upcoming:['Sắp diễn ra','Upcoming events']};
 const make=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html)e.innerHTML=html;return e};
 const today=()=>new Date().getTime();
 const monthDay=(card)=>{
   const month=(card.querySelector('.hc-date-month')?.textContent||'').match(/\d+/);
   const day=(card.querySelector('.hc-date strong')?.textContent||'').match(/\d+/);
   const time=(card.querySelector('.hc-event-meta')?.textContent||'').match(/(\d\d):(\d\d)\s*[–-]\s*(\d\d):(\d\d)/);
   if(!month||!day)return null;
   const date='2026-'+month[0].padStart(2,'0')+'-'+day[0].padStart(2,'0');
   const start=Date.parse(date+'T'+(time?time[1]+':'+time[2]:'00:00')+':00+07:00');
   const end=Date.parse(date+'T'+(time?time[3]+':'+time[4]:'23:59')+':00+07:00');
   return {start,end};
 };
 const rewrite=(root)=>{
   for(const a of root.querySelectorAll('a[href]')){
     const h=a.getAttribute('href'),m=h.match(/^#med-program-(\d+)$/);
     if(m){a.href='#health-event-'+m[1];if(a.hasAttribute('data-nav'))a.dataset.nav='health-event-'+m[1];}
     else if(h==='#programs'){a.href='#health-programs';if(a.hasAttribute('data-nav'))a.dataset.nav='health-programs';}
     else if(h==='#med-program-register'){a.replaceWith(make('span','health-program-demo',bi('Lịch minh họa · Không nhận đăng ký thực tế','Illustrative schedule · No real registration')));}
   }
 };
 for(const id of ids){
   const d=sites[id],original=raw[id];if(!d||!original)continue;
   const src=document.createElement('template');src.innerHTML=original;
   const box=document.createElement('template');box.innerHTML=d.body;
   const get=(r,k)=>r.content.querySelector('template[id="tpl-'+k+'"]');
   const origin=get(src,'programs');if(!origin)continue;
   const cards=[...origin.content.querySelectorAll('.hc-program-card')].map(c=>c.cloneNode(true));
   const groups={past:[],current:[],upcoming:[]};const titles=((window.tthMigrationTitles??={})[id]??={});
   const set=(key,content,title,en)=>{
     let t=get(box,key);if(!t){t=document.createElement('template');t.id='tpl-'+key;box.content.append(t);}
     t.innerHTML=content;titles[key]=[title,en];
   };
   for(const card of cards){
     const target=card.querySelector('a[href^="#med-program-"]')?.getAttribute('href');
     const m=target?.match(/^#med-program-(\d+)$/);if(!m)continue;
     const date=monthDay(card);const now=today();const state=!date||now>date.end?'past':now>=date.start?'current':'upcoming';
     card.dataset.healthEventState=state;
     const badge=make('span','hc-label health-event-state',bi(...labels[state]));
     card.querySelector('.hc-event-badges')?.append(badge);
     rewrite(card);groups[state].push(card);
     const detail=get(src,'med-program-'+m[1]);
     const title=card.querySelector('h3')?.textContent.trim()||'Chương trình sức khỏe';
     if(detail){
        const frag=document.createElement('div');frag.innerHTML=detail.innerHTML;rewrite(frag);
        // Original detail is preserved, with a visible boundary against real registration.
        frag.prepend(make('p','health-program-notice',bi('Chương trình minh họa giao diện. Không phải lịch hoặc dịch vụ đã được bệnh viện công bố.','Interface demonstration only. This is not a confirmed hospital schedule or service.')));
        frag.append(make('a','med-button health-program-demo',bi('Về Chương trình sức khỏe','All health events')));frag.lastElementChild.href='#health-programs';
        set('health-event-'+m[1],frag.innerHTML,title,'Health event');
     }
   }
   const page=make('div','med-wrap health-program-directory');
   page.append(make('p','health-program-notice',bi('Dữ liệu lịch minh họa để kiểm tra bố cục, không phải lịch công bố và không tiếp nhận đăng ký thực tế.','Illustrative schedule for design review; not an official schedule or registration channel.')));
   for(const state of ['current','upcoming','past']){
     const sec=make('section','health-program-group');sec.dataset.state=state;
     sec.append(make('h2','',bi(...labels[state])));
     if(groups[state].length){
       const grid=make('div','hc-program-grid');grid.dataset.count=String(groups[state].length);for(const card of groups[state])grid.append(card.cloneNode(true));sec.append(grid);
     }else sec.append(make('p','health-program-empty',bi('Không có chương trình trong nhóm lịch minh họa này.','No illustrative events in this category.')));
     page.append(sec);
   }
   set('health-programs',page.outerHTML,'Chương trình sức khỏe','Health programmes');
   // Give the existing Sống khỏe menu and footer links the dedicated destination.
   for(const details of box.content.querySelectorAll('details')){
     const summary=details.querySelector('summary')?.textContent||'';if(!details.querySelector('a[href="#news"]')&&!/sống khỏe|kiến thức sức khỏe|health\s*(and|&|news|knowledge)|tin tức/i.test(summary))continue;
     let a=details.querySelector('a[href="#programs"]');
     if(!a){const drop=details.querySelector('.ck-drop,.g-drop,.ttas-drop,.tt-nav-drop')||details.querySelector('div');if(drop){a=make('a','');drop.append(a)}}
     if(a){a.href='#health-programs';a.dataset.nav='health-programs';a.innerHTML=bi('Chương trình sức khỏe','Health programmes')+'<span aria-hidden="true">›</span>';}
   }
   for(const a of box.content.querySelectorAll('a[href="#programs"]')){
     if(/^(Chương trình sức khỏe|Chương trình cộng đồng|Health programmes|Community programmes)$/i.test(a.textContent.trim().replace(/›/g,'').trim())){a.href='#health-programs';if(a.hasAttribute('data-nav'))a.dataset.nav='health-programs'}
   }
   const home=get(box,'home')?.content,oldHome=get(src,'home')?.content;if(home&&oldHome){
     const oldGrid=oldHome.querySelector('.hc-program-grid'),oldSection=oldGrid?.closest('section');
     const currentGrid=home.querySelector('.hc-program-grid');let section=currentGrid?.closest('section');
     if(!section&&oldSection){
       section=oldSection.cloneNode(true);
       const shell=home.querySelector('.ck-home,.un-home');if(shell)shell.append(section);else home.append(section);
     }
     if(section){
       const heading=section.querySelector('.un-head h2');if(heading)heading.innerHTML=bi('Chương trình sắp diễn ra','Upcoming health events');
       const headingText=section.querySelector('.un-head p');if(headingText)headingText.innerHTML=bi('Hoạt động tư vấn, giáo dục sức khỏe, sàng lọc và kết nối cộng đồng · Lịch minh họa','Consultations, education, screening and community activities · Illustrative schedule');
       const link=section.querySelector('.un-head a');if(link){link.href='#health-programs';link.innerHTML=bi('Xem tất cả','View all')+' <span aria-hidden="true">›</span>';}
       const grid=section.querySelector('.hc-program-grid');if(grid){grid.replaceChildren(...groups.upcoming.slice(0,3).map(c=>c.cloneNode(true)));grid.dataset.count=String(groups.upcoming.slice(0,3).length);if(!groups.upcoming.length){grid.replaceWith(make('p','health-program-empty',bi('Không có chương trình sắp diễn ra trong lịch minh họa. Xem danh mục đầy đủ để tra cứu các hoạt động đã diễn ra.','No upcoming illustrative events. View the full directory for past events.')))}}
     }
   }
   d.body=box.innerHTML;
 }
})(DATA,window.tthHealthProgrammeSource||{});
delete window.tthHealthProgrammeSource;
/* The separate offers catalogue is a demonstration. Official promotions are retained unchanged. */
((sites)=>{
 const cfg={
 bach:['#344d69','#eef4fa',[['Tai Mũi Họng','ENT','Kiểm tra tai và thính lực','Ear and hearing check','490.000','390.000','135','Thăm khám tai và trao đổi kết quả','Ear assessment and results consultation'],['Mắt','Eye care','Kiểm tra thị lực chủ động','Preventive vision check','390.000','290.000','126','Đo thị lực và tư vấn chăm sóc mắt','Vision assessment and eye-care advice'],['Răng Hàm Mặt','Dentistry','Chăm sóc răng miệng định kỳ','Routine oral care','490.000','350.000','43','Kiểm tra răng, nướu và tư vấn chăm sóc','Dental and gum assessment and oral-care advice']]],
 tri:['#21683e','#eef5f0',[['Tai và thính lực','Ear and hearing','Kiểm tra tai và thính lực','Ear and hearing check','490.000','390.000','135','Khám tai và trao đổi kết quả thính lực','Ear assessment and hearing consultation'],['Mũi xoang','Nasal and sinus','Khám mũi xoang chủ động','Preventive nasal and sinus check','450.000','320.000','123','Thăm khám, trao đổi triệu chứng mũi xoang','Consultation about nasal and sinus symptoms'],['Tai Mũi Họng','ENT','Tư vấn chăm sóc tai mũi họng','ENT care consultation','350.000','250.000','33','Trao đổi nhu cầu thăm khám và chăm sóc','Discuss assessment and care needs']]],
 chau:['#1f5596','#f0f6fb',[['Mắt học đường','School-age eye care','Kiểm tra thị lực học đường','School-age vision check','350.000','250.000','5','Đo thị lực và tư vấn bảo vệ mắt','Vision assessment and eye-care advice'],['Mắt người trưởng thành','Adult eye care','Khám mắt toàn diện','Comprehensive eye check','490.000','390.000','126','Trao đổi sức khỏe mắt và kết quả thăm khám','Eye-health assessment and consultation'],['Khúc xạ','Refraction','Kiểm tra khúc xạ','Refraction assessment','390.000','290.000','42','Đánh giá thị lực và trao đổi nhu cầu kính','Vision assessment and eyewear discussion']]],
 thao:['#505963','#f3f5f6',[['Răng Hàm Mặt','Dentistry','Chăm sóc răng miệng định kỳ','Routine oral care','490.000','350.000','43','Kiểm tra răng, nướu và hướng chăm sóc','Dental and gum assessment and oral-care advice'],['Chỉnh nha','Orthodontics','Tư vấn chỉnh nha ban đầu','Initial orthodontic assessment','550.000','390.000','128','Thăm khám và trao đổi về khớp cắn','Assessment and bite consultation'],['Nha chu','Periodontal care','Kiểm tra sức khỏe nướu','Gum health check','390.000','290.000','36','Trao đổi tình trạng nướu và chăm sóc','Gum assessment and care advice']]],
 phuc:['#785500','#fbf5e8',[['Phục hồi chức năng','Rehabilitation','Đánh giá vận động ban đầu','Initial mobility assessment','490.000','390.000','116','Đánh giá khả năng vận động và tư vấn','Mobility assessment and consultation'],['Y học cổ truyền','Traditional medicine','Khám Y học cổ truyền','Traditional medicine consultation','390.000','290.000','105','Trao đổi tình trạng sức khỏe và chăm sóc','Review health concerns and care options'],['Cơ xương khớp','Musculoskeletal health','Tư vấn phục hồi vận động','Mobility rehabilitation consultation','550.000','420.000','133','Trao đổi mục tiêu phục hồi, theo đánh giá bác sĩ','Discuss rehabilitation goals after clinician assessment']]],
 tam:['#a12634','#fcf1f2',[['Thẩm mỹ','Aesthetics','Khám và tư vấn thẩm mỹ','Aesthetic consultation','490.000','350.000','124','Trao đổi nhu cầu thẩm mỹ và các bước đánh giá','Discuss aesthetic goals and assessment steps'],['Chăm sóc da','Skin care','Tư vấn chăm sóc da','Skin care consultation','450.000','320.000','136','Đánh giá tình trạng da và trao đổi hướng chăm sóc','Skin assessment and care guidance'],['Tạo hình','Aesthetic surgery','Tư vấn tạo hình thẩm mỹ','Aesthetic surgery consultation','550.000','390.000','147','Thăm khám, trao đổi phương án phù hợp','Consultation on appropriate options']]],
 tth:['#503267','#f4eef7',[['Răng Hàm Mặt','Dentistry','Kiểm tra sức khỏe răng miệng','Oral health check','490.000','350.000','43','Thăm khám răng miệng và tư vấn chăm sóc','Dental assessment and oral-care advice'],['Phẫu thuật tạo hình','Aesthetic surgery','Khám và tư vấn tạo hình','Aesthetic surgery assessment','590.000','450.000','124','Trao đổi nhu cầu và bước đánh giá trước can thiệp','Discuss goals and pre-procedure assessment'],['Chăm sóc da','Skin care','Tư vấn chăm sóc da','Skin care consultation','450.000','320.000','136','Đánh giá tình trạng da, trao đổi chăm sóc','Skin assessment and care advice']]]};
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const bi=(v,e)=>'<span class="tth-official-bi" lang="vi">'+esc(v)+'</span><span class="tth-official-bi" lang="en">'+esc(e)+'</span>';
 const caption=bi('Ưu đãi minh họa','Illustrative offer');
 const notice=bi('Ưu đãi mẫu để duyệt giao diện, chưa được bệnh viện công bố. Giá là số liệu minh họa, không phải báo giá và không nhận đăng ký.','Sample offers for design review only. Prices are illustrative, not a quotation or registration channel.');
 const link=(k,v,e,cls='rt-link')=>'<a class="'+cls+'" href="#'+k+'">'+bi(v,e)+'</a>';
 for(const [id,[accent,tint,data]] of Object.entries(cfg)){
   const d=sites[id];if(!d)continue;const box=document.createElement('template');box.innerHTML=d.body;const get=k=>box.content.querySelector('template[id="tpl-'+k+'"]');const home=get('home')?.content;if(!home)continue;
   const shell=home.querySelector('.ck-home,.un-home');if(!shell)throw Error(id+' home shell missing');
   const pack=[...shell.children].find(s=>s.matches('section')&&(s.matches('.rt-checkups')||s.querySelector('.sp-pkg-home,.pkg-final-grid')||[...s.querySelectorAll('h2')].some(h=>/gói khám|gói chăm sóc|check.up/i.test(h.textContent))));if(!pack)throw Error(id+' package block missing; offer placement cannot be guaranteed');
   const titles=((window.tthMigrationTitles??={})[id]??={});const set=(k,html,title,en)=>{let t=get(k);if(!t){t=document.createElement('template');t.id='tpl-'+k;box.content.append(t)}t.innerHTML=html;titles[k]=[title,en];};
   const card=(r,n)=>{const [cat,ce,title,te,old,promo,pic,desc,de]=r;const k='offer-demo-'+n;const photo='<figure><img src="@@PHOTO'+pic+'@@" width="720" height="405" alt="Ảnh minh họa AI / Illustrative image" loading="lazy"></figure>';
     const price='<div class="sp-offer-price"><del>'+bi(old+' đ mẫu',old+' VND sample')+'</del><strong>'+bi(promo+' đ mẫu',promo+' VND sample')+'</strong></div>';
     set(k,'<div class="med-wrap"><p class="health-program-notice">'+notice+'</p><article class="spoffer-main">'+photo+'<div><p class="spoffer-meta">'+bi(cat,ce)+' · '+caption+'</p><h3>'+bi(title,te)+'</h3>'+price+'<p>'+bi(desc,de)+'</p><ul><li>'+bi('Hạng mục thực hiện do bác sĩ xác định sau đánh giá.','A clinician determines appropriate services after assessment.')+'</li><li>'+bi('Giá và thời hạn chỉ là ví dụ thiết kế; bệnh viện cần công bố trước khi áp dụng.','Price and dates are sample data; official confirmation is required.')+'</li></ul>'+link('offer-programs','Về Chương trình ưu đãi','All offers','spoffer-link spoffer-primary')+'</div></article></div>',title,te);
     return '<article class="rt-package sp-offer-card" data-offer-demo="true">'+photo+'<div class="rt-package-body"><span class="rt-label">'+caption+'</span><h3>'+link(k,title,te,'sp-offer-title')+'</h3><p>'+bi(desc,de)+'</p>'+price+link(k,'Xem chi tiết ưu đãi','View offer details')+'</div></article>';};
   const items=data.map(card);
   if(id==='tth'&&get('tt-implant-offer')){items.unshift('<article class="rt-package sp-offer-card" data-offer-confirmed="true"><figure><img src="./hospital-media/tt-dental-implant.webp" alt="Ảnh minh họa trụ Implant" width="720" height="405"></figure><div class="rt-package-body"><span class="rt-label">'+bi('Theo công bố · Đến hết 31/12/2026','As announced · Through 31 December 2026')+'</span><h3>'+link('tt-implant-offer','Miễn phí công nghệ Dimo khi trồng Implant','Dimo technology fee waived for implants','sp-offer-title')+'</h3><p>'+bi('Miễn 100% phí dẫn đường Dimo, không bao gồm các chi phí Implant khác.','The waiver covers guidance fees only, not other implant costs.')+'</p><div class="sp-offer-price"><strong>'+bi('0 đ phí Dimo','0 VND Dimo fee')+'</strong></div>'+link('tt-implant-offer','Xem chi tiết ưu đãi','View offer details')+'</div></article>')}
   const tone=' data-rt-brand="'+id+'" style="--rt-accent:'+accent+';--rt-brand-tint:'+tint+'"';
   const section=document.createElement('section');section.className='rt-section rt-packages sp-offers-home';section.id='sp-offers-'+id;section.setAttribute('data-rt-brand',id);section.style.setProperty('--rt-accent',accent);section.style.setProperty('--rt-brand-tint',tint);section.innerHTML='<div class="rt-wrap"><header class="rt-head"><h2>'+bi('Chương trình ưu đãi','Special offers')+'</h2>'+link('offer-programs','Xem tất cả','View all','rt-more')+'</header><p class="sp-offer-notice">'+bi('Các mức giá mẫu được đánh dấu minh họa.','Sample prices are clearly labelled as illustrative.')+'</p><div class="rt-package-grid sp-offer-grid">'+items.join('')+'</div></div>';
   for(const s of [...shell.children])if(s!==pack&&s.matches('.rt-offer,.ttas-promos.ttprogram')&&!s.querySelector('a[href="#health-programs"]'))s.remove();
   // Keep the pair in its approved order, before About the hospital / Doctors.
   // Do not move the location/branch finder directly below the hero.
   const ordered=[...shell.children];
   const anchor=ordered.find(el=>el!==pack&&el.matches('section')&&
      [...el.querySelectorAll('h2')].some(h=>/đội ngũ bác sĩ|đội ngũ chuyên gia|về bệnh viện|giới thiệu bệnh viện|clinicians|our doctors|about the hospital/i.test(h.textContent)));
   if(anchor&&ordered.indexOf(anchor)<ordered.indexOf(pack)){anchor.before(section,pack)}else pack.before(section);
   if(id==='tth'){
     // The previous editorial Dimo banner is nested inside ttlux-below instead of a direct child.
     // Its confirmed detail route is retained by this single offer carousel.
     for(const old of shell.querySelectorAll('#tt-offer-view,.ttas-promos.ttprogram'))if(!section.contains(old))old.remove();
     for(const wrapper of shell.querySelectorAll('.ttlux-below'))if(!wrapper.querySelector('h1,h2,h3,p,img,video,a,button,form'))wrapper.remove();
     // Retain the independent health-event catalogue and its home section.
     for(const stale of [...shell.children])if(stale!==section&&stale.matches('section.un-section')){
       const heading=stale.querySelector('h2')?.textContent.replace(/\s+/g,' ').trim()||'';
       if(/^Chương trình và ưu đãi\s*(?:Programmes and offers)?$/i.test(heading)&&!stale.querySelector('a[href="#health-programs"]'))stale.remove();
     }
   }
   set('offer-programs','<div class="med-wrap"><p class="health-program-notice">'+notice+'</p><section class="rt-section rt-packages sp-offers-directory"'+tone+'><div class="rt-package-grid sp-offer-grid">'+items.join('')+'</div></section>'+link('programs','Xem thông tin ưu đãi đã công bố','View confirmed programme information','spoffer-link')+'</div>','Chương trình ưu đãi','Special offers');
   for(const menu of box.content.querySelectorAll('details')){const sum=menu.querySelector('summary')?.textContent||'';if(!/khám\s*&\s*điều trị|khám và điều trị|examination.*treatment|care.*treatment/i.test(sum))continue;const drop=menu.querySelector('.ck-drop,.g-drop,.ttas-drop,.tt-nav-drop')||menu.querySelector('div');if(drop&&!drop.querySelector('a[href="#offer-programs"]'))drop.insertAdjacentHTML('beforeend',link('offer-programs','Chương trình ưu đãi','Special offers'));}
   d.body=box.innerHTML;
 }
})(DATA);
