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
