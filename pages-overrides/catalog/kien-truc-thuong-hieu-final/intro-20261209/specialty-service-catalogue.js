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
   if(g&&!g.querySelector('a[href="#treatment"]')){const a=document.createElement('a');a.href='#treatment';a.dataset.nav='treatment';a.innerHTML=bi('Hướng dẫn khám và điều trị','Consultation and treatment guidance')+'<span aria-hidden="true">›</span>';g.prepend(a)}
  }
  // The current footer lists page links under one corresponding section; package/guide
  // links keep their original routes (filter alias/guide), while the group title follows the header.
  for(const h of box.content.querySelectorAll('footer h2,footer h3'))if(/^Khám\s*(?:và|&)\s*điều trị$/i.test(h.textContent.trim()))h.innerHTML=bi(...title);
  site.body=box.innerHTML;
 }
})(DATA);
