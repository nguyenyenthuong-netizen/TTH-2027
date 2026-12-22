/* One service catalogue for all seven specialist brands; source content and detail destinations are retained. */
((sites)=>{
 const ids=['bach','tri','chau','thao','phuc','tam','tth'], key='service-catalogue';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const bi=(vi,en)=>'<span class="tth-official-bi" lang="vi">'+esc(vi)+'</span><span class="tth-official-bi" lang="en">'+esc(en)+'</span>';
 const labels={medical:['Dịch vụ, kỹ thuật y khoa','Medical services and techniques'],packages:['Gói khám, tầm soát','Health-check and screening packages'],therapy:['Liệu trình điều trị, chăm sóc','Treatment and care programmes']};
 const title=['Dịch vụ & Gói khám','Services & health packages'];
 const colors={bach:'#344d69',tri:'#21683e',chau:'#1f5596',thao:'#505963',phuc:'#785500',tam:'#a12634',tth:'#503267'};
 for(const id of ids){
  const site=sites[id];if(!site)throw Error('Missing specialist '+id);
  const box=document.createElement('template');box.innerHTML=site.body;
  const get=k=>box.content.querySelector('template[id="tpl-'+k+'"]');
  const set=(k,html)=>{let t=get(k);if(!t){t=document.createElement('template');t.id='tpl-'+k;box.content.append(t)}t.innerHTML=html};
  const titles=((window.tthMigrationTitles??={})[id]??={});
  const treatment=get('treatment'),packages=get('med-packages');if(!treatment||!packages)throw Error('Missing catalogue inputs '+id);
  // Every visible package card has a stable detail URL, carrying only existing approved card content.
  const titleOf=(card)=>{const h=card.querySelector('h3');return [h?.querySelector('[lang="vi"]')?.textContent.trim()||h?.textContent.trim()||'',h?.querySelector('[lang="en"]')?.textContent.trim()||'']};
  const sourceCards=[...packages.content.querySelectorAll('.rt-package')];
  if(['tri','chau','thao','tam','tth'].includes(id)){
   if(sourceCards.length!==2)throw Error('Approved package consultation cards missing '+id);
   const targets=new Map();
   for(const [i,card] of sourceCards.entries()){
    const name=titleOf(card);if(!name[0]||!name[1])throw Error('Package title missing '+id+' '+i);
    const route='med-package-'+i;targets.set(name[0],route);
    const clone=card.cloneNode(true),body=clone.querySelector('.rt-package-body'),details=body?.querySelector(':scope > details');
    if(!body||!details)throw Error('Package content missing '+id+' '+i);
    const detail=document.createElement('div');detail.className='svc-package-detail-copy';
    detail.append(...[...details.children].filter(x=>x.tagName!=='SUMMARY').map(x=>x.cloneNode(true)));
    details.replaceWith(detail);body.querySelector('h3')?.remove();
    clone.dataset.packageDetail=route;
    const wrap=document.createElement('div');wrap.className='med-wrap';
    wrap.innerHTML='<p class="health-program-notice">'+bi('Thông tin tư vấn tham khảo; đây chưa phải danh mục gói khám hoặc giá đã công bố. Vui lòng xác nhận nội dung và chi phí trước khi đến.','Consultation information only; this is not a published package or fee. Confirm the scope and cost before visiting.')+'</p>';
    const section=document.createElement('section');section.className='rt-section rt-packages svc-detail-section';section.style.setProperty('--rt-accent',colors[id]);section.append(clone);wrap.append(section);
    wrap.insertAdjacentHTML('beforeend','<p><a class="rt-link" href="#med-packages">'+bi('Về Dịch vụ & Gói khám','Back to services and health packages')+' ›</a></p>');
    set(route,wrap.outerHTML);titles[route]=name;
   }
   const wire=(card)=>{
    const route=targets.get(titleOf(card)[0]);if(!route)return;
    const body=card.querySelector('.rt-package-body');if(!body||body.querySelector('[data-package-detail-link]'))return;
    const details=body.querySelector(':scope > details');
    if(details){details.hidden=true;details.dataset.svcHiddenDetails='1';}
    const a=document.createElement('a');a.href='#'+route;a.className='rt-link svc-package-details-link';a.dataset.packageDetailLink=route;a.innerHTML=bi('Xem chi tiết','View details')+' ›';body.append(a);
   };
   for(const c of sourceCards)wire(c);
   const home=get('home');for(const c of home?.content.querySelectorAll('.rt-checkups .rt-package')||[])wire(c);
  }else if(id==='phuc'){
   const aliases=['care-checkup-person','care-checkup-business'];
   for(const [i,route] of aliases.entries()){const t=get(route),name=titleOf(sourceCards[i]);if(!t||!name[0])throw Error('Verified Phuc package missing '+route);
    set('med-package-'+i,t.innerHTML);titles['med-package-'+i]=name;}
  }
  const originalTreatment=treatment.innerHTML,originalPackages=packages.innerHTML,originalTherapy=id==='phuc'?(get('care-treatment-list')?.innerHTML||''):'';
  const medical=document.createElement('div');
  const seen=new Set();
  if(id==='tth'){
   // Keep existing service photography/content and all unique links from the approved specialty pages.
   const grid=document.createElement('div');grid.className='ttas-grid svc-medical-grid';
   for(const route of ['care-dentistry','care-aesthetics','care-dermatology']){
    const t=get(route);if(!t)throw Error('Missing TTH clinical source '+route);
    const links=[...t.content.querySelectorAll('a[href^="#med-service-"]')];
    // Full original cards take precedence over compact links to the same clinical detail.
    for(const a of links){const target=a.getAttribute('href');if(!get(target.slice(1))||seen.has(target))continue;const card=a.closest('article.ttas-card,.tax-service-grid>article');if(!card)continue;
      const clone=card.cloneNode(true);clone.dataset.svcTarget=target.slice(1);if(!clone.matches('.ttas-card'))clone.classList.add('svc-source-card');grid.append(clone);seen.add(target)}
    for(const a of links){const target=a.getAttribute('href');if(!get(target.slice(1))||seen.has(target))continue;
     const label=a.cloneNode(true);const vi=label.querySelector('[lang="vi"]');const en=label.querySelector('[lang="en"]');const strip=s=>s.replace(/^Xem chi tiết:\s*|^View details:\s*/i,'').trim();
     const v=strip(vi?.textContent||label.textContent),e=strip(en?.textContent||titles[target.slice(1)]?.[1]||v);if(!v||/^(Xem chi tiết|View details)/i.test(v))continue;
     const card=document.createElement('article');card.className='svc-source-card';card.dataset.svcTarget=target.slice(1);
     card.innerHTML='<h3>'+bi(v,e)+'</h3><a class="rt-link" href="'+target+'">'+bi('Xem chi tiết','View details')+' ›</a>';grid.append(card);seen.add(target);
    }
   }
   if(seen.size!==15)throw Error('TTH approved medical service count changed: '+seen.size);
   medical.append(grid);
  }else if(id==='phuc'){
   // This hospital's treatment page is a guide, not a service list. Use the published fee table
   // and retain the original PDF, contact, and every clinical route at their existing destinations.
   const p=get('med-prices');const table=p?.content.querySelector('.tth-content-table');if(!table)throw Error('Nguyen Phuc verified fee table missing');
   const wrap=document.createElement('div');wrap.className='med-wrap tth-verified-brand-local';
   const h=p.content.querySelector('h2'),note=p.content.querySelector('p.articletext');
   if(h)wrap.append(h.cloneNode(true));if(note)wrap.append(note.cloneNode(true));wrap.append(table.cloneNode(true));
   wrap.insertAdjacentHTML('beforeend','<p><a class="rt-link" href="#med-prices">'+bi('Xem bảng giá đầy đủ và thông tin liên hệ','Full fee schedule and contact information')+' ›</a></p>');
   medical.append(wrap);
  }else{
   medical.innerHTML=originalTreatment;
   if(!medical.querySelector('.unified-clinical-grid'))throw Error('Missing medical cards '+id);
  }
  const therapy=originalTherapy||'<div class="med-wrap svc-empty"><h2>'+bi('Thông tin liệu trình đang được xác nhận','Treatment programme information is being verified')+'</h2><p>'+bi('Bản duyệt chưa có danh mục liệu trình được xác nhận. Kế hoạch điều trị hoặc chăm sóc cần được bác sĩ đánh giá và tư vấn phù hợp.','No treatment programmes have been confirmed in this review. Treatment and care plans should follow clinical assessment.')+'</p><a class="rt-link" href="#guide">'+bi('Xem hướng dẫn thăm khám','View patient guidance')+' ›</a></div>';
  const panel=(k,markup,initial)=>'<div class="svc-catalogue-panel" data-svc-panel="'+k+'"'+(initial===k?'':' hidden')+'>'+markup+'</div>';
  const makePage=initial=>'<section class="svc-catalogue" data-service-catalogue="1" style="--svc-accent:'+colors[id]+'" data-active-filter="'+initial+'"><div class="svc-filterbar" role="group" aria-label="Danh mục dịch vụ và gói khám">'+Object.entries(labels).map(([k,l])=>'<button type="button" class="svc-filter" data-svc-filter="'+k+'" aria-pressed="'+(initial===k)+'">'+bi(...l)+'</button>').join('')+'</div>'+panel('medical',medical.innerHTML,initial)+panel('packages',originalPackages,initial)+panel('therapy',therapy,initial)+'</section>';
  set(key,makePage('medical'));titles[key]=title;
  // Existing list links remain valid and enter the same catalogue with the matching filter.
  if(id!=='tth'&&id!=='phuc'){set('treatment',makePage('medical'));titles.treatment=title}
  set('med-packages',makePage('packages'));titles['med-packages']=title;
  if(originalTherapy){set('care-treatment-list',makePage('therapy'));titles['care-treatment-list']=title}
  // Numbered legacy event URLs retain their matching canonical programme detail content.
  for(const t of [...box.content.querySelectorAll('template[id^="tpl-health-event-"]')]){
    const route=t.id.slice(4),legacy=route.replace('health-event-','med-program-');
    set(legacy,t.innerHTML);if(titles[route])titles[legacy]=titles[route];
  }
  for(const root of [box.content,...[...box.content.querySelectorAll('template')].map(t=>t.content)]){
   for(const a of root.querySelectorAll('a[href]')){
    const h=a.getAttribute('href'),m=h.match(/^#med-program-([0-6])$/);
    if(m&&get('health-event-'+m[1])){a.href='#health-event-'+m[1];if(a.hasAttribute('data-nav'))a.dataset.nav='health-event-'+m[1];}
    else if(h==='#med-program-register'){a.href='#health-programs';a.removeAttribute('onclick');if(a.hasAttribute('data-nav'))a.dataset.nav='health-programs';a.innerHTML=bi('Xem chương trình sức khỏe','View health programmes')+' ›';}
   }
  }
  // Rename the one existing top-level item, retaining separate fee and offer destinations.
  const menu=[...box.content.querySelectorAll('details')].find(d=>d.querySelector('summary a[href="#treatment"]')||d.querySelector('a[data-nav="treatment"]'));
  if(!menu)throw Error('Treatment menu not found '+id);
  const summary=menu.querySelector('summary');if(!summary)throw Error('Missing menu summary '+id);
  const main=summary.querySelector('a');if(main){main.href='#'+key;if(main.hasAttribute('data-nav'))main.dataset.nav=key;main.innerHTML=bi(...title)}else{summary.innerHTML=bi(...title)}
  const drop=menu.querySelector('.ck-drop,.g-drop,.ttas-drop,.tt-nav-drop')||menu.querySelector('div');
  if(!drop)throw Error('Missing menu drop '+id);
  // Before the central navigation initializer, the original summary is plain text.
  // Keep the first source dropdown link as the canonical route; the initializer builds the
  // one clickable summary link from this destination. This is an overview link, not a second category.
  const first=drop.querySelector('a[href="#treatment"],a[data-nav="treatment"]')||document.createElement('a');
  if(!first.isConnected&&!drop.contains(first))drop.prepend(first);
  first.href='#'+key;first.dataset.nav=key;first.innerHTML=bi('Xem danh mục','View catalogue')+'<span aria-hidden="true">›</span>';
  for(const a of drop.querySelectorAll('a'))if(a!==first&&['#treatment','#med-packages','#care-treatment-list','#programs'].includes(a.getAttribute('href')))a.remove();
  // Patient guidance from the two historical #treatment pages remains independently available.
  if(id==='tth'||id==='phuc'){
   const guides=[...box.content.querySelectorAll('details')].find(d=>d.querySelector('summary a[href="#guide"]')||d.querySelector('a[data-nav="guide"]'));
   const g=guides?.querySelector('.ck-drop,.g-drop,.ttas-drop,.tt-nav-drop')||guides?.querySelector('div');
   if(g&&!g.querySelector('a[href="#treatment"]')){const a=document.createElement('a');a.href='#treatment';a.dataset.nav='treatment';a.innerHTML=bi('Hướng dẫn khám và điều trị','Consultation and treatment guidance')+'<span aria-hidden="true">›</span>';g.append(a)}
  }
  // The current footer lists page links under one corresponding section; package/guide
  // links keep their original routes (filter alias/guide), while the group title follows the header.
  for(const h of box.content.querySelectorAll('footer h2,footer h3'))if(/^Khám\s*(?:và|&)\s*điều trị$/i.test(h.textContent.trim()))h.innerHTML=bi(...title);
  site.body=box.innerHTML;
 }
})(DATA);
