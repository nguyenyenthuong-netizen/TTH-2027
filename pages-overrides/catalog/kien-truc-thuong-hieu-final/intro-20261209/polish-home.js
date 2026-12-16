((data)=>{
 const ids=['tri','chau','thao','phuc','tam','tth'];
 for(const id of ids){
  const d=data[id];if(!d)continue;
  const shell=document.createElement('template');shell.innerHTML=d.body;
  const home=shell.content.querySelector('template[id="tpl-home"]')?.content;
  if(!home)continue;
  for(const grid of home.querySelectorAll('.loc-grid'))if(grid.querySelector(':scope > .loc-card'))grid.classList.add('rt-location-compact');
  if(id==='tth'){
   for(const x of home.querySelectorAll('.tth-home-visit,.ttas-feedback,.ttprogram-advice,section.un-quick'))x.remove();
   const program=home.querySelector('.ttprogram-grid');if(program&&!program.querySelector('a[href="#tt-implant-offer"]'))program.closest('section')?.remove();
   for(const n of home.querySelectorAll('nav,.ck-quick,.un-quick')){
    const links=[...n.querySelectorAll('a')].map(a=>a.textContent.trim().replace(/[›»→]/g,'').trim());
    if(links.length===3&&links[0].startsWith('Chuyên môn')&&links[1].startsWith('Bác sĩ')&&links[2].startsWith('Hướng dẫn'))n.remove();
   }
   const journal=home.querySelector('.rt-journal');if(journal){
    const h=journal.querySelector('.rt-head h2');
    if(h)h.innerHTML='<span class="tth-official-bi" lang="vi">Sống khỏe</span><span class="tth-official-bi" lang="en">Health articles</span>';
    const nav=journal.querySelector('.rt-topics');
    if(nav)nav.innerHTML='<a class="rt-chip" href="#news"><span class="tth-official-bi" lang="vi">Xem tất cả bài viết</span><span class="tth-official-bi" lang="en">Browse health articles</span></a>';
   }
  }
  d.body=shell.innerHTML;
 }
})(DATA);
