(()=>{
 function choose(btn,focus=false){
  const group=btn.closest('.rt-brief');if(!group)return;
  for(const b of group.querySelectorAll('.rt-tab')){
   const yes=b===btn;b.setAttribute('aria-selected',String(yes));b.tabIndex=yes?0:-1;
   const p=document.getElementById(b.getAttribute('aria-controls'));if(p)p.hidden=!yes;
  }
  if(focus)btn.focus();
 }
 document.addEventListener('click',e=>{const b=e.target.closest('button.rt-tab');if(b)choose(b)});
 document.addEventListener('keydown',e=>{
  const b=e.target.closest('button.rt-tab');if(!b)return;
  const all=[...b.parentElement.querySelectorAll('button')],at=all.indexOf(b),offset={ArrowLeft:-1,ArrowRight:1};
  if(e.key in offset){e.preventDefault();choose(all[(at+offset[e.key]+all.length)%all.length],true);}
  else if(e.key==='Home'||e.key==='End'){e.preventDefault();choose(all[e.key==='Home'?0:all.length-1],true);}
 });
})();
