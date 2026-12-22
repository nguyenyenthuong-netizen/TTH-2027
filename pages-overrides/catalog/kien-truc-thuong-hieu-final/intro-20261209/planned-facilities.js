/* 22/12/2026 facility-to-specialty registry; approved project list, not operating or licensing evidence.
 * Source: catalog-audit-20261222.js at 33f738c57cf22619facd7216c93c79426c981cff:
 * "Danh mục dự án đối chiếu ngày 22/12/2026" and project scopes.
 * No fake addresses, hours, licenses, phone, booking, map, or patient data.
 */
((sites)=>{
 'use strict';
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const bi=(vi,en)=>'<span class="tth-official-bi" lang="vi">'+esc(vi)+'</span><span class="tth-official-bi" lang="en">'+esc(en)+'</span>';
 const specs={
   dental:{vi:'Răng Hàm Mặt',en:'Dentistry and maxillofacial care'},
   eye:{vi:'Mắt',en:'Ophthalmology'},
   ent:{vi:'Tai Mũi Họng',en:'Ear, nose and throat'},
   derm:{vi:'Da liễu',en:'Dermatology'},
   aesthetic:{vi:'Thẩm mỹ',en:'Aesthetic care'},
   endocrine:{vi:'Nội tiết',en:'Endocrinology'}
 };
 const brands={
  bach:{vi:'Nguyên Bách',en:'Nguyen Bach',rows:[
   ['quang-ngai','Quảng Ngãi','Quang Ngai'],['kon-tum','Kon Tum','Kon Tum'],['binh-phuoc','Bình Phước','Binh Phuoc'],['nam-dinh','Nam Định','Nam Dinh'],['ha-nam','Hà Nam','Ha Nam'],['uong-bi','Uông Bí','Uong Bi'],['tra-vinh','Trà Vinh','Tra Vinh'],['cao-bang','Cao Bằng','Cao Bang'],['binh-thuan','Bình Thuận','Binh Thuan'],['soc-trang','Sóc Trăng','Soc Trang']
  ].map(([id,vi,en])=>({id,vi,en,specialties:['dental','eye','ent']}))},
  thao:{vi:'Nguyên Thảo',en:'Nguyen Thao',rows:[{id:'thanh-hoa',vi:'Thanh Hóa',en:'Thanh Hoa',specialties:['dental','ent']},{id:'dong-ha',vi:'Đông Hà',en:'Dong Ha',specialties:['dental','ent','derm','aesthetic']}]},
  chau:{vi:'Nguyên Châu',en:'Nguyen Chau',rows:[{id:'dong-ha',vi:'Đông Hà',en:'Dong Ha',specialties:['eye','endocrine']}]},
  tri:{vi:'Nguyên Trí',en:'Nguyen Tri',rows:[],sampleScope:['ent']},
  tam:{vi:'Nguyên Tâm',en:'Nguyen Tam',rows:[],sampleScope:['aesthetic']}
 };
 const route=(brand,id)=>'project-facility-'+brand+'-'+id;
 const specRoute=(brand,spec)=>'project-specialty-'+brand+'-'+spec;
 const union=b=>[...new Set(b.rows.flatMap(r=>r.specialties))];
 const state=['Dự kiến','Planned project'];
 const plannedNotice=['Cơ sở dự kiến, chưa tiếp nhận đặt khám. Thông tin địa chỉ và thời gian tiếp nhận sẽ được xác nhận.','Planned facilities are not currently accepting appointments. Addresses and intake times will be confirmed.'];
 const sampleNotice=['Cơ sở minh họa, thông tin chưa xác nhận. Không sử dụng để tìm đường hoặc đặt khám.','Illustrative locations with unconfirmed details. Do not use for directions or appointments.'];
 const byId={};for(const [id,b] of Object.entries(brands)){b.rows.forEach(r=>{r.brand=id;r.route=route(id,r.id);r.status='planned';byId[r.route]=r});b.specialtyUnion=union(b)}
 const deepFreeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.freeze(x);Object.values(x).forEach(deepFreeze)}return x};
 const registry={source:'catalog-audit-20261222.js@33f738c57cf22619facd7216c93c79426c981cff',asOf:'2026-12-22',brands,byRoute:byId,specialties:specs};
 window.tthPlannedFacilityRegistry=registry;
 let unique=0;
 const chip=(key,id,link=false)=>link?'<a class="planned-chip" data-project-specialty="'+key+'" href="#'+specRoute(id,key)+'">'+bi(specs[key].vi,specs[key].en)+'</a>':'<span class="planned-chip" data-project-specialty="'+key+'">'+bi(specs[key].vi,specs[key].en)+'</span>';
 const anchor=(to,v,e,cls='loc-action')=>'<a class="'+cls+'" href="#'+esc(to)+'">'+bi(v,e)+'</a>';
 const mk=(tag,cls,html)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(html!==undefined)el.innerHTML=html;return el};
 const actualIds=['bach','thao','chau','tri','tam'];
 for(const id of actualIds){
   const site=sites[id],b=brands[id];if(!site?.body)throw Error('Missing brand DATA: '+id);
   const box=document.createElement('template');box.innerHTML=site.body;
   const get=k=>box.content.querySelector('template[id="tpl-'+k+'"]');
   const titles=((window.tthMigrationTitles??={})[id]??={});
   const set=(key,content,title,en)=>{
     let t=get(key);if(!t){t=document.createElement('template');t.id='tpl-'+key;box.content.append(t);}
     t.innerHTML=content;titles[key]=[title,en];
   };
   const home=get('home')?.content,fac=get('facilities')?.content;
   if(!home||!fac)throw Error('Missing home/facilities template '+id);
   const locs=[...box.content.querySelectorAll('template')].flatMap(t=>[...t.content.querySelectorAll('.loc-section')]).filter(section=>section.querySelector('.loc-grid .loc-card'));
   if(!locs.length)throw Error('Missing approved .loc-section '+id);
   // Extract exactly the already-present sample URLs before replacing display. Never infer legal/operational status.
   const sampleCards=new Map();
   for(const section of locs){
      for(const card of section.querySelectorAll('.loc-grid .loc-card')){
        const target=card.querySelector('a[href^="#med-facility-"]')?.getAttribute('href')?.slice(1);
        if(!target||!get(target)||sampleCards.has(target))continue;
        const loc=card.querySelector('.loc-place')?.textContent?.trim()||card.getAttribute('data-loc')||'Cơ sở mẫu';
        const name=card.querySelector('.loc-copy h3,h3')?.textContent?.trim()||b.vi+' – '+loc;
        const im=card.querySelector('figure img');
        sampleCards.set(target,{target,loc,name,img:im?.getAttribute('src')||'',imageAlt:im?.alt||''});
      }
   }
   // Include direct legacy route templates even if no current card links them.
   for(const t of box.content.querySelectorAll('template[id^="tpl-med-facility-"]')){
      const target=t.id.slice(4);if(sampleCards.has(target))continue;
      const name=t.content.querySelector('h1,h2,h3')?.textContent?.trim()||'Cơ sở mẫu';
      sampleCards.set(target,{target,loc:'Cơ sở mẫu',name,img:''});
   }
   const images=[...sampleCards.values()].map(c=>c.img).filter(Boolean);
   const photo=(src)=>src?'<figure><img src="'+esc(src)+'" alt="Ảnh minh họa / Illustrative facility image" decoding="async" loading="lazy"><figcaption>'+bi('Ảnh minh họa · Không phải ảnh cơ sở dự án','Illustrative image · Not the project facility')+'</figcaption></figure>':'';
   const projectCard=(r,k)=>'<article class="loc-card planned-card" data-project-id="'+esc(r.id)+'" data-project-state="planned" data-project-scope="'+esc(r.specialties.join(','))+'">'+photo(images[k%images.length])+'<div class="loc-copy"><span class="loc-place">'+bi(r.vi,r.en)+'</span><h3>'+bi(b.vi+' – '+r.vi,b.en+' – '+r.en)+'</h3><p class="planned-state">'+bi(...state)+'</p><p>'+bi(r.specialties.length+' chuyên khoa theo dự án',r.specialties.length+' specialties in project scope')+'</p><div class="loc-chips">'+r.specialties.map(k=>chip(k,id)).join('')+'</div>'+anchor(r.route,'Xem phạm vi dự án','View project scope')+'</div></article>';
   const sampleCard=(r)=>'<article class="loc-card planned-legacy-card" data-project-state="sample">'+photo(r.img)+'<div class="loc-copy"><span class="loc-place">'+esc(r.loc)+'</span><h3>'+esc(r.name)+'</h3><p class="planned-state">'+bi('Mẫu chưa xác minh','Unverified sample')+'</p><p>'+bi('Không phải cơ sở đã được xác nhận hoạt động.','Not a confirmed operational facility.')+'</p>'+(b.sampleScope?.length?'<div class="loc-chips">'+b.sampleScope.map(k=>chip(k,id)).join('')+'</div>':'')+anchor(r.target,'Xem thông tin mẫu','View sample information')+'</div></article>';
   const sampleDirectory=()=>sampleCards.size?'<details class="planned-legacy"><summary>'+bi('Cơ sở mẫu chờ xác nhận ('+sampleCards.size+')','Unverified illustrative locations ('+sampleCards.size+')')+'</summary><p>'+bi(...sampleNotice)+'</p><div class="loc-grid sync-grid planned-legacy-grid">'+[...sampleCards.values()].map(sampleCard).join('')+'</div></details>':'';
   const unionMarkup=(withLinks=true)=>{
      const keys=b.specialtyUnion.length?b.specialtyUnion:b.sampleScope||[];
      if(!keys.length)return '';
      return '<div class="planned-scope"><h3>'+bi(b.rows.length?'Chuyên khoa theo phạm vi dự án':'Mô hình chuyên môn minh họa',b.rows.length?'Specialties in project scope':'Illustrative specialty model')+'</h3><div class="loc-chips">'+keys.map(k=>chip(k,id,withLinks&&b.rows.length>0)).join('')+'</div>'+(b.rows.length?'':'<p>'+bi('Chưa có danh mục dự án được xác nhận trong nguồn này.','No confirmed project scope in this source.')+'</p>')+'</div>';
   };
   const filters=()=>{
      const n=++unique;
      // Language-specific option text is supplied by runtime locale updater; static Vietnamese fallback is honest.
      const option=(v,vi,en)=>'<option value="'+esc(v)+'" data-vi="'+esc(vi)+'" data-en="'+esc(en)+'">'+esc(vi)+'</option>';
      return '<div class="loc-filter planned-filter"><label for="planned-area-'+n+'">'+bi('Địa phương','Location')+'<select id="planned-area-'+n+'" data-project-filter="area">'+option('all','Tất cả địa phương','All locations')+b.rows.map(r=>option(r.id,r.vi,r.en)).join('')+'</select></label><label for="planned-scope-'+n+'">'+bi('Chuyên khoa','Specialty')+'<select id="planned-scope-'+n+'" data-project-filter="specialty">'+option('all','Tất cả chuyên khoa','All specialties')+b.specialtyUnion.map(k=>option(k,specs[k].vi,specs[k].en)).join('')+'</select></label><span class="planned-result-count" aria-live="polite">'+bi(b.rows.length+' dự án',b.rows.length+' projects')+'</span></div>';
   };
   for(const section of locs){
      const wrap=section.querySelector(':scope > .wrap')||section;
      const heading=wrap.querySelector('.loc-heading');
      const grid=wrap.querySelector('.loc-grid');
      if(!grid)throw Error('Missing approved loc-grid '+id);
      section.classList.add('planned-network');section.dataset.plannedBrand=id;
      // Preserve the outer layout and section position; remove only the obsolete directory controls and cards.
      if(heading){
        const h=heading.querySelector('h2,h3'),p=heading.querySelector('p');
        if(h)h.innerHTML=bi(b.rows.length?'Hệ thống dự án cơ sở':'Hệ thống cơ sở minh họa',b.rows.length?'Planned network':'Illustrative locations');
        if(p)p.innerHTML=bi(...(b.rows.length?plannedNotice:sampleNotice));
      }else grid.before(mk('header','loc-heading','<h2>'+bi(b.rows.length?'Hệ thống dự án cơ sở':'Hệ thống cơ sở minh họa',b.rows.length?'Planned network':'Illustrative locations')+'</h2><p>'+bi(...(b.rows.length?plannedNotice:sampleNotice))+'</p>'));
      for(const old of wrap.querySelectorAll(':scope > .loc-filter'))old.remove();
      grid.classList.add('planned-grid');
      grid.replaceChildren();
      grid.insertAdjacentHTML('beforebegin',unionMarkup());
      if(b.rows.length){
        grid.insertAdjacentHTML('beforebegin',filters());
        grid.innerHTML=b.rows.map(projectCard).join('');
        grid.insertAdjacentHTML('afterend','<p class="planned-empty" hidden>'+bi('Không có dự án phù hợp bộ lọc.','No projects match these filters.')+'</p>'+sampleDirectory());
      }else {
        grid.innerHTML=[...sampleCards.values()].map(sampleCard).join('');
        if(!sampleCards.size)grid.innerHTML='<p>'+bi('Chưa có cơ sở được xác nhận.','No verified facilities available.')+'</p>';
      }
   }
   // Some releases render different home/facilities sections: ensure both surfaces exist without mutating hero layout.
   for(const target of [home,fac])if(!target.querySelector('.planned-network')){
      const clone=locs[0].cloneNode(true);for(const label of clone.querySelectorAll('label[for]'))label.removeAttribute('for');
      for(const field of clone.querySelectorAll('select[id]'))field.removeAttribute('id');
      const host=target.querySelector('.ck-home,.un-home')||target;host.append(clone);
   }
   // Use existing approved specialist mock photographs, never claim a depicted facility is the planned location.
   const care={
     dental:{photo:'@@PHOTO43@@',vi:'Chăm sóc răng miệng; khám tổng quát, tư vấn phục hình và chỉnh nha.',en:'Oral care, dental check-ups, restorative and orthodontic consultation.'},
     eye:{photo:'@@PHOTO126@@',vi:'Tìm hiểu khám mắt, tật khúc xạ và theo dõi sức khỏe thị giác.',en:'Eye checks, refractive conditions and vision health monitoring.'},
     ent:{photo:'@@PHOTO135@@',vi:'Tìm hiểu chăm sóc tai, mũi xoang, họng và thính lực.',en:'Ear, sinus, throat and hearing care.'},
     derm:{photo:'@@PHOTO124@@',vi:'Tìm hiểu chăm sóc da, các vấn đề da thường gặp và tư vấn dự phòng.',en:'Skin care, common skin concerns and prevention consultation.'},
     aesthetic:{photo:'@@PHOTO124@@',vi:'Tìm hiểu tư vấn thẩm mỹ, chăm sóc và theo dõi phù hợp sau can thiệp.',en:'Aesthetic consultation, care and appropriate follow-up.'},
     endocrine:{photo:'',vi:'Tìm hiểu sức khỏe nội tiết, chuyển hóa và theo dõi định kỳ.',en:'Endocrine and metabolic health and regular monitoring.'}
   };
   const detail=(name,enName,scope,status,notice,backRoute='facilities',heroImage=images[0])=>{
     const planned=status==='planned';
     const cards=scope.map(k=>{
       const c=care[k],src=c.photo||heroImage;
       return '<article class="tth-showcase-card planned-care-card" data-project-care-card="'+k+'">'+(src?'<figure><img src="'+esc(src)+'" alt="Ảnh minh họa chuyên môn / Illustrative care image" loading="lazy" decoding="async"><figcaption>'+bi('Ảnh minh họa','Illustrative image')+'</figcaption></figure>':'')+'<div class="tth-showcase-copy"><h3>'+bi(specs[k].vi,specs[k].en)+'</h3><p>'+bi(c.vi,c.en)+'</p>'+(planned?anchor(specRoute(id,k),'Xem phạm vi chuyên khoa','View specialty scope','button outline'):'')+'</div></article>';
     }).join('');
     return '<section class="loc-section planned-facility-detail" data-project-facility-detail="1" data-project-state="'+status+'"><div class="wrap"><div class="planned-facility-hero"><header class="loc-heading"><span class="planned-state">'+bi(...(planned?state:['Mẫu chưa xác minh','Unverified sample']))+'</span><h2>'+bi(name,enName)+'</h2><p>'+bi(...notice)+'</p><p>'+bi('Định hướng chăm sóc sức khỏe theo từng chuyên khoa, với thông tin minh họa để tìm hiểu phạm vi dự kiến.','Explore the planned specialty scope through illustrative care information.')+'</p></header>'+photo(heroImage)+'</div><div class="planned-scope"><h3>'+bi(planned?'Chuyên khoa theo phạm vi dự án':'Mô hình chuyên môn minh họa',planned?'Specialties in project scope':'Illustrative specialty model')+'</h3>'+(scope.length?'<div class="loc-chips">'+scope.map(k=>chip(k,id,planned)).join('')+'</div><p>'+bi('Nội dung dưới đây là minh họa theo nhóm chuyên khoa, không phải danh mục dịch vụ đang tiếp nhận.','The following is illustrative specialty information, not a list of currently available services.')+'</p><div class="planned-care-grid">'+cards+'</div>':'<p>'+bi('Phạm vi chuyên môn chưa xác nhận.','Specialty scope is not verified.')+'</p>')+'</div><p class="planned-no-booking">'+bi('Chưa tiếp nhận đặt khám tại cơ sở này.','Appointments are not accepted at this location.')+'</p><nav class="planned-detail-nav">'+anchor(backRoute,'Về hệ thống cơ sở','Back to locations')+'</nav></div></section>';
   };
   for(const [i,r] of b.rows.entries())set(r.route,detail(b.vi+' – '+r.vi,b.en+' – '+r.en,r.specialties,'planned',plannedNotice,'facilities',images[i%images.length]),b.vi+' – '+r.vi,b.en+' – '+r.en);
   // Preserve every old URL but retire any old false addresses, hours, statuses and unsupported specialty claims.
   for(const r of sampleCards.values())set(r.target,detail(r.name,r.name,b.sampleScope||[],'sample',sampleNotice,'facilities',r.img||images[0]),r.name+' · Mẫu',r.name+' · Sample');
   // Scope directory pages: links from union chips always land on the exact brand/spec project subset.
   for(const key of b.specialtyUnion){
     const list=b.rows.filter(r=>r.specialties.includes(key));
     set(specRoute(id,key),'<section class="loc-section planned-network planned-specialty-directory" data-planned-brand="'+id+'" data-project-specialty-directory="'+key+'"><div class="wrap"><header class="loc-heading"><h2>'+bi(specs[key].vi,specs[key].en)+'</h2><p>'+bi(...plannedNotice)+'</p></header><div class="loc-grid sync-grid planned-grid">'+list.map(projectCard).join('')+'</div><nav class="planned-detail-nav">'+anchor('facilities','Về hệ thống cơ sở','Back to locations')+'</nav></div></section>',specs[key].vi,specs[key].en);
   }
   // Nguyên Bách's old active specialty cards contained two fields outside the 13-project source.
   // Preserve legitimate card visuals and routes 0–2, remove 3–4 from active directory/menus.
   if(id==='bach'){
     const map={'specialty-0':'ent','specialty-1':'eye','specialty-2':'dental'};
     const oldExtra=h=>/^#?(?:specialty|clinical)-[34]$/.test(h||'');
     for(const root of [home,get('services')?.content,box.content].filter(Boolean)){
       for(const card of root.querySelectorAll('.nb-specialties .tth-showcase-card')){
         const key=(card.getAttribute('data-final-route')||card.querySelector('a[href]')?.getAttribute('href')||'').replace(/^#/,'');
         if(oldExtra(key)){card.remove();continue;}
         const spec=map[key];
         if(!spec)continue;
         const title=card.querySelector('h3');
         if(title)title.innerHTML=bi(specs[spec].vi,specs[spec].en);
         const desc=card.querySelector('.tth-showcase-copy p');
         if(desc)desc.innerHTML=bi('Phạm vi có trong 10 dự án · Dự kiến','Included in 10 projects · Planned');
         card.dataset.projectSpecialty=spec;
       }
       for(const a of root.querySelectorAll('a[href]')){
         if(!oldExtra(a.getAttribute('href')))continue;
         const item=a.closest('.tth-directory-grid article,.tth-directory-grid .tth-directory-card,.nb-specialties article');
         if(item&&item!==root){item.remove();continue;}
         if(a.closest('nav,header,details,.tth-directory-grid,.ck-drop,.tt-nav-drop'))a.remove();
       }
     }
     // Some navigation resides inside other nested templates.
     for(const t of box.content.querySelectorAll('template')){
       for(const el of [...t.content.querySelectorAll('[href],[data-final-route],[data-svc-target]')]){
         if(![el.getAttribute('href'),el.getAttribute('data-final-route'),el.getAttribute('data-svc-target')].some(oldExtra))continue;
         const card=el.closest('article,.tth-directory-card,.tth-showcase-card,.service-card,.catalogue-card,.sc-card');
         if(card&&card.querySelectorAll('a[href]').length<=1)card.remove();else el.remove();
       }
     }
     for(const [key,k] of Object.entries(map)){
       const tpl=get(key);
       if(tpl)tpl.content.prepend(mk('section','loc-section planned-service-scope','<div class="wrap"><header class="loc-heading"><h2>'+bi(specs[k].vi+' theo phạm vi dự án',specs[k].en+' in project scope')+'</h2><p>'+bi(...plannedNotice)+'</p></header>'+anchor(specRoute(id,k),'Xem các dự án có chuyên khoa này','See projects with this specialty')+'</div>'));
     }
     for(const key of ['specialty-3','specialty-4','clinical-3','clinical-4'])if(get(key))set(key,
       '<section class="loc-section planned-facility-detail" data-project-state="sample"><div class="wrap"><div class="loc-heading"><h2>'+bi('Trang mẫu ngoài phạm vi dự án đã xác nhận','Sample page outside confirmed project scope')+'</h2><p>'+bi('Chuyên khoa này không nằm trong phạm vi các dự án Nguyên Bách hiện hiển thị. Không tiếp nhận đặt khám.','This specialty is not in the current Nguyen Bach project scope. No appointments are accepted.')+'</p></div>'+anchor('services','Về danh mục chuyên khoa','Back to specialties')+'</div></section>',
       'Trang mẫu chuyên khoa','Sample specialty page');
   }
   // Unified Bách catalogue (and existing aliases) must not imply YHCT/aesthetic or rehabilitation outside the three planned specialties.
   // Keep historical routes as safe sample destinations; preserve other legitimate mock service/package cards.
   if(id==='bach'){
      const unsupported=new Set(['med-service-3','med-service-4','med-package-2']);
      const routeKeys=a=>['href','data-final-route','data-svc-target'].map(k=>(a.getAttribute(k)||'').replace(/^#/,'')).filter(Boolean);
      const routeKey=a=>routeKeys(a).find(k=>/^med-(service|package)-/.test(k))||'';
      for(const k of ['home','service-catalogue','med-packages','treatment','services']){
        const tpl=get(k);if(!tpl)continue;
        const root=tpl.content;
        for(const card of [...root.querySelectorAll('[data-final-route],[data-svc-target]')]){
          if(routeKeys(card).some(r=>unsupported.has(r))){const owner=card.closest('article,.rt-package,.tth-showcase-card,.pkg-card,.tth-directory-card,.service-card,.catalogue-card,.sc-card');if(owner)owner.remove();else card.remove();}
        }
        for(const a of [...root.querySelectorAll('a[href]')]){
           if(!unsupported.has(routeKey(a)))continue;
           const card=a.closest('article,.rt-package,.tth-showcase-card,.pkg-card,.tth-directory-card,.service-card,.catalogue-card,.sc-card');
           if(card){
             const relevant=[...card.querySelectorAll('a[href]')].map(routeKey).filter(r=>/^med-(service|package)-/.test(r));
             if(relevant.length&&relevant.every(r=>unsupported.has(r)))card.remove();else a.remove();
           }else a.remove();
        }
      }
      for(const key of unsupported)if(get(key))set(key,
        '<section class="loc-section planned-facility-detail" data-project-state="sample"><div class="wrap"><div class="loc-heading"><h2>'+bi('Nội dung minh họa ngoài phạm vi dự án','Illustrative content outside current project scope')+'</h2><p>'+bi('Nội dung này không thuộc phạm vi các dự án Nguyên Bách hiện hiển thị. Không tiếp nhận đặt khám.','This content is outside the current Nguyen Bach project scope. No appointments are accepted.')+'</p></div>'+anchor('services','Về danh mục chuyên khoa','Back to specialties')+'</div></section>',
        'Nội dung minh họa','Illustrative content');
   }
   // Master specialty landing page displays verified project union; keep separate existing service information (mockup only).
   // Don't replace approved hero, menus, editorial or service detail routes.
   const service=get('services');
   if(service&&b.rows.length){
      const notice=mk('section','loc-section planned-service-scope','<div class="wrap"><header class="loc-heading"><h2>'+bi('Chuyên khoa theo phạm vi dự án','Specialties in project scope')+'</h2><p>'+bi(...plannedNotice)+'</p></header>'+unionMarkup()+'<p>'+bi('Các dịch vụ dưới đây là minh họa; chưa xác nhận tiếp nhận khám tại cơ sở dự kiến.','The services below are illustrative; intake at planned facilities is not confirmed.')+'</p></div>');
      service.content.prepend(notice);
   }
   site.body=box.innerHTML;
 }
 deepFreeze(registry);
})(DATA);
