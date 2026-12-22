/* Invariant: healthcare capability belongs in About, never on a clinical homepage.
   Move the original approved blocks, not a substitute; retain route destinations. */
((sites)=>{
 const ids=['bach','tri','chau','thao','phuc','tam','tth'];
 const bi=(vi,en)=>'<span class="tth-official-bi" lang="vi">'+vi+'</span><span class="tth-official-bi" lang="en">'+en+'</span>';
 const norm=s=>s.replace(/\s+/g,' ').trim();
 const capHeading=h=>/^(Năng lực (?:y khoa|bệnh viện)(?:Clinical capabilities|Hospital capabilities)?|Clinical capabilities|Hospital capabilities)$/i.test(norm(h.textContent));
 for(const id of ids){
  const site=sites[id],box=document.createElement('template');box.innerHTML=site.body;
  const get=k=>box.content.querySelector('#tpl-'+k);
  const home=get('home')?.content,about=get('about')?.content;if(!home||!about)throw Error('Missing home/about: '+id);
  const target=about.querySelector(':scope > .med-wrap')||about;
  const blocks=[...new Set([...home.querySelectorAll('h2,h3')].filter(capHeading).map(h=>h.closest('section')).filter(s=>s&&!s.matches('.sp26-entry')))];
  const short=[...home.querySelectorAll('.sp26-caplinks')];
  if(!blocks.length&&!about.querySelector('[data-about-clinical]'))throw Error('No verified clinical capacity block to move: '+id);
  let tthProof=null;
  for(const sec of blocks){
   const headings=[...sec.querySelectorAll('h2,h3')].filter(capHeading);
   const hospital=headings.some(h=>/Năng lực bệnh viện|Hospital capabilities/i.test(norm(h.textContent)));
   if(id==='tth'&&hospital&&sec.matches('.ttcapacity')){
    const story=about.querySelector('.ttcapacity-about');
    if(!story)throw Error('TTH hospital history target missing');
    const copy=story.querySelector('.ttcapacity-copy'),title=headings[0],history=copy?.querySelector('h2');
    if(!copy||!title||!history)throw Error('TTH hospital identity incomplete');
    const oldHistory=document.createElement('h3');oldHistory.className=history.className;oldHistory.innerHTML=history.innerHTML;history.replaceWith(oldHistory);oldHistory.before(title);
    const nav=story.querySelector('.ttcapacity-links'),existing=new Set([...nav.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')));
    for(const a of sec.querySelectorAll('.ttcapacity-links a[href]'))if(a.getAttribute('href')!=='#about'&&!existing.has(a.getAttribute('href'))){existing.add(a.getAttribute('href'));nav.append(a);}
    // Story already preserves exact dates, specialties and full vision + mission.
    // Preserve one copy of the identical proof articles in clinical capacity.
    tthProof=story.querySelector('.ttcapacity-proof')||sec.querySelector('.ttcapacity-proof');
    story.dataset.aboutHospital='1';
    sec.remove();
    continue;
   }
   if(hospital)sec.dataset.aboutHospital='1';else sec.dataset.aboutClinical='1';
   target.append(sec);
  }
  if(tthProof){
   const clinical=about.querySelector('[data-about-clinical] .rt-wrap');
   if(!clinical)throw Error('TTH clinical capacity target missing');
   clinical.append(tthProof);
  }
  // The short-cut group is not a second clinical capability block. Use it for
  // the hospital capability links in About only, excluding the duplicate medical links.
  for(const n of short)n.remove();
  if(!about.querySelector('[data-about-hospital]')){
   const panel=document.createElement('section');panel.className='rt-section';panel.dataset.aboutHospital='1';
   const routes=[
    [id==='tth'||id==='phuc'?'contact':'facilities','Cơ sở vật chất và thông tin bệnh viện','Facilities and hospital information','Tìm thông tin địa điểm, không gian và hướng dẫn liên hệ.','Find the location, facilities and contact guidance.'],
    ['med-quality','Chất lượng và an toàn','Quality and safety','Tìm hiểu nguyên tắc bảo đảm chất lượng và an toàn người bệnh.','Explore the approach to quality and patient safety.'],
    ['doctors','Đội ngũ bác sĩ','Medical team','Tra cứu hồ sơ và chuyên môn của đội ngũ bác sĩ.','Explore clinician profiles and specialties.'],
    ['med-equipment','Công nghệ và trang thiết bị','Technology and equipment','Tìm hiểu các phương tiện hỗ trợ thăm khám và điều trị.','Explore technology supporting examination and care.']
   ].filter(([k])=>get(k));
   panel.innerHTML='<div class="rt-wrap"><header class="rt-head"><h2>'+bi('Năng lực bệnh viện','Hospital capabilities')+'</h2></header><div class="qc-detail-list">'+routes.map(([k,v,e,desc,de])=>'<article><h3><a href="#'+k+'">'+bi(v,e)+'</a></h3><p>'+bi(desc,de)+'</p><a class="rt-link" href="#'+k+'">'+bi('Xem chi tiết ›','View details ›')+'</a></article>').join('')+'</div></div>';
   const first=target.querySelector('[data-about-clinical]');if(first)first.before(panel);else target.append(panel);
  }
  if([...home.querySelectorAll('h2,h3')].some(capHeading)||home.querySelector('.sp26-caplinks'))throw Error('Homepage capacity regression: '+id);
  site.body=box.innerHTML;
 }
})(DATA);
