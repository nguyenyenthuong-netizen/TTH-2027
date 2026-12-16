(() => {
 const sel='#tth-packages-view, #tth-packages-page, [data-rt-slider-host]';
 const states=new WeakMap();
 const linkNames={vi:['Gói trước','Gói tiếp theo','Tự chạy','Tạm dừng','Gói khám'],en:['Previous package','Next package','Play','Pause','Health check-ups']};
 const button=(className, label, html='')=>{
  const b=document.createElement('button');b.type='button';b.className=className;
  b.setAttribute('aria-label',label);b.innerHTML=html;return b;
 };
 function mount(section){
  if(states.has(section))return;
  const grid=section.querySelector('.rt-package-grid'),head=section.querySelector('.rt-head');
  const cards=[...(grid?.querySelectorAll(':scope > .rt-package')??[])];
  if(!head||cards.length<2)return;
  const en=document.documentElement.lang==='en', labels=linkNames[en?'en':'vi'];
  const bar=document.createElement('div');bar.className='ttslide-bar';bar.setAttribute('aria-label',labels[4]);
  const prev=button('ttslide-arrow ttslide-prev',labels[0],'<i aria-hidden="true"></i>');
  const next=button('ttslide-arrow ttslide-next',labels[1],'<i aria-hidden="true"></i>');
  const run=button('ttslide-run',labels[2],'<i class="ttslide-play-glyph" aria-hidden="true"></i>');
  const index=document.createElement('span');index.className='ttslide-index';index.setAttribute('aria-live','polite');
  bar.append(prev,index,next,run);
  const more=head.querySelector('.rt-more');
  if(more)bar.prepend(more);
  head.append(bar);
  const state={at:0,timer:0,start:null};states.set(section,state);
  const playState=()=>{
    const on=Boolean(state.timer);run.setAttribute('aria-label',labels[on?3:2]);run.setAttribute('aria-pressed',String(on));
    index.setAttribute('aria-live',on?'off':'polite');
  };
  const stop=()=>{if(state.timer)clearInterval(state.timer);state.timer=0;playState()};
  const show=(offset,animate=true)=>{
   const to=(state.at+offset+cards.length)%cards.length;
   if(to!==state.at)for(const d of cards[state.at].querySelectorAll('details[open]'))d.open=false;
   state.at=to;
   for(const [i,card] of cards.entries()){
    card.hidden=i!==to;card.toggleAttribute('inert',i!==to);
    card.setAttribute('aria-roledescription',en?'slide':'trang trình chiếu');
    card.setAttribute('role','group');card.setAttribute('aria-label',String(i+1)+' / '+cards.length);
   }
   index.textContent=String(to+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
   if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    cards[to].animate([{opacity:0.77},{opacity:1}],{duration:210,easing:'ease-out'});
   }
  };
  const manual=step=>{stop();show(step)};
  prev.addEventListener('click',()=>manual(-1));next.addEventListener('click',()=>manual(1));
  run.addEventListener('click',()=>{
   if(state.timer){stop();return}
   for(const d of cards[state.at].querySelectorAll('details[open]'))d.open=false;
   state.timer=setInterval(()=>{
    if(!section.isConnected||document.hidden||cards[state.at].querySelector('details[open]')){stop();return}
    show(1);
   },5500);playState();
  });
  section.addEventListener('keydown',e=>{
   if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&!e.target.closest('summary,input,textarea')){
     e.preventDefault();manual(e.key==='ArrowRight'?1:-1);
   }
  });
  section.addEventListener('toggle',e=>{if(e.target.matches?.('details')&&e.target.open)stop()},true);
  section.addEventListener('focusin',e=>{if(grid.contains(e.target))stop()});
  grid.addEventListener('touchstart',e=>{if(e.target.closest('summary,a,button'))return;const p=e.touches[0];if(p)state.start=[p.clientX,p.clientY]},{passive:true});
  grid.addEventListener('touchend',e=>{const s=state.start,p=e.changedTouches[0];state.start=null;if(!s||!p)return;const x=p.clientX-s[0],y=p.clientY-s[1];
   if(Math.abs(x)>47&&Math.abs(x)>Math.abs(y)*1.55)manual(x<0?1:-1);
  },{passive:true});
  grid.addEventListener('touchcancel',()=>{state.start=null},{passive:true});
  section.dataset.ttSlider='ready';show(0,false);playState();
 }
 let next=false;
 const init=()=>{next=false;document.querySelectorAll(sel).forEach(mount)};
 const scan=()=>{if(!next){next=true;queueMicrotask(init)}};
 new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});
 init();
})();
