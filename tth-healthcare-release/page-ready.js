/* Sandboxed child: report a painted, image-ready destination to the shell. */
(function(){'use strict';
 const token=window.__TTH_SHELL_NAV_ID__;
 if(token===undefined)return;
 const send=(type,data={})=>parent.postMessage({type,token,...data},'*');
 const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 function scroll(){send('TTH_HC_SCROLL',{scroll:{x:scrollX,y:scrollY}});}
 let scrollQueued=false;
 addEventListener('scroll',()=>{if(scrollQueued)return;scrollQueued=true;requestAnimationFrame(()=>{scrollQueued=false;scroll();});},{passive:true});
 async function ready(){
  const root=document.documentElement,previous=root.style.getPropertyValue('scroll-behavior'),priority=root.style.getPropertyPriority('scroll-behavior');
  root.style.setProperty('scroll-behavior','auto','important');
  const position=window.__TTH_SHELL_SCROLL__||{x:0,y:0};
  await frame();await frame();
  scrollTo(Number(position.x)||0,Number(position.y)||0);
  const visible=[...document.images].filter(img=>{const r=img.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;});
  const loaded=img=>new Promise(resolve=>{if(img.complete)return resolve();img.addEventListener('load',resolve,{once:true});img.addEventListener('error',resolve,{once:true});});
  let timedOut=false,timer;
  const painted=Promise.allSettled([
   document.fonts?.ready||Promise.resolve(),
   ...visible.map(async img=>{await loaded(img);if(img.decode&&img.naturalWidth)await img.decode().catch(()=>{});})
  ]);
  await Promise.race([painted,new Promise(resolve=>{timer=setTimeout(()=>{timedOut=true;resolve();},4000);})]);
  clearTimeout(timer);scrollTo(Number(position.x)||0,Number(position.y)||0);
  await frame();await frame();
  if(previous)root.style.setProperty('scroll-behavior',previous,priority);else root.style.removeProperty('scroll-behavior');
  document.documentElement.dataset.tthRenderReady='true';
  send('TTH_HC_READY',{heading:document.querySelector('main h1,#app h1')?.textContent||document.title,images:visible.length,imagesReady:visible.every(img=>img.complete),timedOut,scroll:{x:scrollX,y:scrollY}});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();
