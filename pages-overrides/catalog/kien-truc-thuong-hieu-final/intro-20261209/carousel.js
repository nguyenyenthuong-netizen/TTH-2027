(() => {
 const sel='[data-rt-slider-host]';
 const states=new WeakMap();
 const linkNames={vi:['Slide trước','Slide tiếp theo','Chạy slide','Tạm dừng','Điều khiển slide'],en:['Previous slide','Next slide','Play slideshow','Pause','Slideshow controls']};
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
  head.append(bar);
  const pair=section.classList.contains('rt-checkups');
  const facts=pair&&cards.length===2?cards.map(c=>{
   const details=c.querySelector('.rt-package-body>details');
   if(!details)return null;
   const part=document.createElement('div');part.className='rt-package-second';
   part.setAttribute('aria-label',en?'Visit details':'Thông tin chi tiết');
   part.append(...[...details.children].filter(x=>x.tagName!=='SUMMARY').map(x=>x.cloneNode(true)));
   if(!part.textContent.trim())return null;
   part.hidden=true;details.after(part);return part;
  }):[];
  const visibleCols=()=>pair&&innerWidth>1030?2:1;
  const state={at:0,timer:0,start:null,cols:visibleCols()};states.set(section,state);
  const resize=new ResizeObserver(()=>{
   const cols=visibleCols();
   if(cols!==state.cols){stop();state.at=Math.floor(state.at*state.cols/cols);state.cols=cols;show(0,false);}
  });
  resize.observe(section);
  const abandon=new MutationObserver(()=>{if(!section.isConnected){stop();resize.disconnect();abandon.disconnect()}});
  abandon.observe(document.body,{childList:true,subtree:true});
  const playState=()=>{
    const on=Boolean(state.timer);run.setAttribute('aria-label',labels[on?3:2]);run.setAttribute('aria-pressed',String(on));
    index.setAttribute('aria-live',on?'off':'polite');
  };
  const stop=()=>{if(state.timer)clearInterval(state.timer);state.timer=0;playState()};
  const show=(offset,animate=true)=>{
   const switchInfo=state.cols===2&&facts.length===2&&facts.every(Boolean);
   const count=switchInfo?2:Math.ceil(cards.length/state.cols);
   const to=((state.at+offset)%count+count)%count;
   if(to!==state.at)for(const d of grid.querySelectorAll('details[open]'))d.open=false;
   state.at=to;
   bar.hidden=count<2;
   for(const [i,card] of cards.entries()){
    const visible=switchInfo||Math.floor(i/state.cols)===to;
    if(facts[i])facts[i].hidden=!(switchInfo&&to===1);
    card.hidden=!visible;card.toggleAttribute('inert',!visible);
    if(visible&&animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)card.animate([{opacity:.77},{opacity:1}],{duration:210,easing:'ease-out'});
   }
   section.toggleAttribute('data-rt-detail-slide',switchInfo&&to===1);
   index.textContent=String(to+1).padStart(2,'0')+' / '+String(count).padStart(2,'0');
  };
  const manual=step=>{stop();show(step)};
  prev.addEventListener('click',()=>manual(-1));next.addEventListener('click',()=>manual(1));
  run.addEventListener('click',()=>{
   if(state.timer){stop();return}
   if(bar.hidden)return;
   for(const d of grid.querySelectorAll('details[open]'))d.open=false;
   state.timer=setInterval(()=>{
    if(!section.isConnected||document.hidden||grid.querySelector('.rt-package:not([hidden]) details[open]')){stop();return}
    show(1);
   },5500);playState();
  });
  section.addEventListener('keydown',e=>{
   if(!bar.hidden&&(e.key==='ArrowRight'||e.key==='ArrowLeft')&&!e.target.closest('summary,input,textarea')){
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
 const refreshVisitLabels=()=>{
  const u=new URL(location.href), id=u.searchParams.get('site');
  if(!['phuc','tth'].includes(id))return;
  const isEnglish=document.documentElement.lang==='en';
  const newTitle=isEnglish?'Visits and treatment':'Khám và điều trị';
  if(document.querySelector('#app .tt-visit')){
   const h=document.querySelector('#app .pagehead h1,#app h1');
   if(h&&h.textContent.trim()!==newTitle)h.textContent=newTitle;
   const crumb=document.querySelector('#app .pagehead .crumb');
   if(crumb)for(const n of crumb.childNodes)if(n.nodeType===3&&/Dịch vụ và kỹ thuật|Services and procedures/.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/Dịch vụ và kỹ thuật|Services and procedures/g,newTitle);
   if(/^(Dịch vụ và kỹ thuật|Services and procedures)/.test(document.title))document.title=document.title.replace(/^(Dịch vụ và kỹ thuật|Services and procedures)/,newTitle);
  }
  for(const a of document.querySelectorAll('a[href="#treatment"],a[data-nav-raw="#treatment"]')){
   const t=a.textContent.trim();
   if(!/^(Dịch vụ và kỹ thuật|Services and procedures|Services and treatment)(?:\s*›)?$/i.test(t))continue;
   const walk=document.createTreeWalker(a,NodeFilter.SHOW_TEXT);
   while(walk.nextNode()){
    const n=walk.currentNode;
    n.nodeValue=n.nodeValue.replace(/Dịch vụ và kỹ thuật/g,'Hướng dẫn khám và điều trị').replace(/Services and (?:procedures|treatment)/gi,'Visit and treatment guide');
   }
  }
 };
 const init=()=>{next=false;refreshVisitLabels();document.querySelectorAll(sel).forEach(mount)};
 const scan=()=>{if(!next){next=true;queueMicrotask(init)}};
 new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});
 init();
})();
