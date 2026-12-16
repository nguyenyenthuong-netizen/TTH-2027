/* The Nguyên Trí data is a clearly labelled preview; never submitted to a hospital. */
((sites)=>{
 const site=sites.tri;if(!site)return;
 const root=document.createElement('template');root.innerHTML=site.body;
 const page=id=>root.content.querySelector('template[id="tpl-'+id+'"]')?.content;
 const list=page('doctors'),book=page('med-book');if(!list||!book)return;
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const bi=(vi,en)=>'<span class="tth-official-bi" lang="vi">'+esc(vi)+'</span><span class="tth-official-bi" lang="en">'+esc(en)+'</span>';
 const visitUrl=(i,day=0,time='')=>{
  const lang=new URLSearchParams(location.search).get('lang')==='en'?'en':'vi';
  const p=new URLSearchParams({site:'tri',page:'med-book',lang,sample_doc:String(i),sample_day:String(day)});
  if(time)p.set('sample_slot',time);
  return '?'+p.toString();
 };
 const d=[
  {i:0,city:'Vinh',service:'med-service-0',vi:'Nội soi Tai Mũi Họng',en:'Ear, nose and throat endoscopy',pkg:'Khám mũi xoang',pkgen:'Nasal and sinus assessment'},
  {i:1,city:'Hà Tĩnh',service:'med-service-1',vi:'Đo thính lực',en:'Hearing assessment',pkg:'Khám tai và thính lực',pkgen:'Ear and hearing assessment'}
 ];
 const refs=(o,visit=false)=>'<div class="tri-related">'+
  (page(o.service)?'<a href="#'+o.service+'">'+bi(o.vi,o.en)+'</a>':'')+
  '<a href="#med-packages">'+bi(o.pkg,o.pkgen)+'</a>'+
  (visit?'<a href="#guide">'+bi('Chuẩn bị trước khi đến khám','Prepare for your visit')+'</a>':'')+'</div>';
 const note=list.querySelector('.med-disclaimer');if(note)note.innerHTML=bi('Bản xem thử có 2 hồ sơ minh họa. Đây không phải danh sách bác sĩ đang công tác.','Two fictional profiles are shown for demonstration. This is not the hospital’s roster.');
 const roster=list.querySelector('.doctor-profile-grid');if(roster)roster.classList.add('tri-roster');
 const cards=[...list.querySelectorAll('.doctor-profile-card')];
 const slots=[];
 for(const o of d){
  const profile=page('med-doctor-'+o.i),card=cards.find(x=>x.querySelector('[href="#med-doctor-'+o.i+'"]'));
  if(card){
   const copy=card.querySelector('.tth-showcase-copy'),desc=copy?.querySelector('p:not(.loc-doctor-label)');
   if(desc){desc.innerHTML=bi('Tai Mũi Họng','Ear, nose and throat');desc.classList.add('tri-card-spec');}
   copy?.querySelector('.actions')?.insertAdjacentHTML('beforebegin',refs(o));
  }
  if(!profile)continue;
  const main=profile.querySelector('.med-wrap'),lead=main?.querySelector('.doctor-profile-lead'),tables=main?.querySelectorAll('.med-table');
  if(!main||!lead||tables?.length<2)continue;
  main.classList.add('tri-profile');
  const rows=[...tables[1].querySelectorAll('tr')].map(row=>({day:row.querySelector('th')?.textContent?.trim(),times:(row.querySelector('td')?.textContent||'').match(/\b\d{2}:\d{2}\b/g)||[]})).filter(x=>x.day&&x.times.length);
  const doc=lead.querySelector('h2')?.textContent.split('·')[0].trim();
  slots.push({...o,doc,rows});
  const summary=lead.querySelector('p');if(summary)summary.innerHTML=bi(o.vi+' · '+o.city+' (hồ sơ mẫu)',o.en+' · '+o.city+' (sample profile)');
  const leadLink=lead.querySelector('a.med-button');if(leadLink){leadLink.removeAttribute('onclick');leadLink.setAttribute('href',visitUrl(o.i));leadLink.dataset.triDoctor=String(o.i);leadLink.innerHTML=bi('Chọn khung giờ mẫu','Choose a sample time');}
  const heading=tables[1].previousElementSibling;if(heading?.matches('h3'))heading.remove();
  const cal=document.createElement('section');cal.className='tri-slots';
  cal.innerHTML='<h3>'+bi('Lịch khám minh họa','Sample weekly schedule')+'</h3><p>'+bi('Chọn giờ để xem quy trình mẫu. Không giữ chỗ hay gửi yêu cầu cho bệnh viện.','Choose a time to try the flow. This does not reserve or send an appointment.')+'</p>'+
    rows.map((r,j)=>'<div class="tri-day"><strong>'+bi(r.day,'Day '+r.day.slice(-1))+'</strong><div>'+r.times.map(t=>'<a class="tri-time" href="'+visitUrl(o.i,j,t)+'" data-tri-doctor="'+o.i+'" data-tri-day="'+j+'" data-tri-time="'+t+'">'+t+'</a>').join('')+'</div></div>').join('');
  tables[1].replaceWith(cal);
  const care=document.createElement('section');care.className='tri-profile-care';care.innerHTML='<h3>'+bi('Dịch vụ, gói khám và hướng dẫn liên quan','Related services, check-ups and visit guidance')+'</h3>'+refs(o,true);
  cal.after(care);
 }
 const placeholder=book.querySelector('#demo-book-form');
 if(placeholder&&slots.length===2){const panel=document.createElement('section');panel.className='tri-book-card';panel.setAttribute('data-tri-demo-book','');panel.setAttribute('data-tri-slots',JSON.stringify(slots));placeholder.replaceWith(panel);const heading=book.querySelector('.med-wrap>h2');if(heading?.textContent.trim()==='Đặt lịch khám')heading.remove();for(const x of book.querySelectorAll('.qc124p-block'))x.remove();}
 site.body=root.innerHTML;
})(DATA);
