/* Retain the painted page until its sandboxed replacement is ready. */
(function(){'use strict';
 const pages=JSON.parse(document.getElementById('pagesData').textContent),images=JSON.parse(document.getElementById('imagesData').textContent);
 const catalog=document.getElementById('catalog'),find=document.getElementById('find'),items=document.getElementById('items');
 const names=Object.keys(pages).filter(n=>n!=='Demo_ChiTiet.html');
 const internal=/^(?:CMS_|HeThong_|ThanhPhan_|PhapLy_CanCu|DatLich_LuongHIS)/;
 const cache=new Map(),records=[];let active=document.getElementById('frame'),pending=null,current='',sequence=0,queuedHotline=false;
 history.scrollRestoration='manual';
 function routeFromLocation(){try{return decodeURIComponent(location.hash.slice(1))||'Main.html';}catch{return 'Main.html';}}
 function hideCatalog(){catalog.classList.remove('open');document.getElementById('menu').setAttribute('aria-expanded','false');}
 function prepare(name){
  if(cache.has(name))return cache.get(name);
  let doc=pages[name];
  // Resolve only referenced assets; do not scan/replace the full image catalogue on each click.
  doc=doc.replace(/\.\.\/assets\/img\/([^"'<>\s)]+)/g,(source,file)=>images[file]||source);
  // Keep a bounded cache of image-resolved templates, independent of route/query.
  if(cache.size>=8)cache.delete(cache.keys().next().value);
  cache.set(name,doc);return doc;
 }
 function cancel(){if(!pending)return;clearTimeout(pending.timer);pending.frame.remove();active.style.cssText=pending.activeStyle;pending=null;active.removeAttribute('aria-busy');}
 function unavailable(){const old=document.getElementById('tth-route-notice');if(old)old.remove();const notice=document.createElement('p');notice.id='tth-route-notice';notice.setAttribute('role','status');notice.textContent='Không thể mở trang. Vui lòng thử lại.';notice.style.cssText='position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:9999;background:white;color:#14213D;padding:12px 18px;border:1px solid #cbdcf6;border-radius:8px';document.body.append(notice);setTimeout(()=>notice.remove(),5000);}
 function go(target,historyUpdate,restore){
  const route=String(target||'Main.html'),name=route.split(/[?#]/)[0].split('/').pop();
  if(name==='TienIch_Hotline.html'){if(!current){queuedHotline=true;go('Main.html',false);return;}cancel();active.contentWindow.postMessage({type:'TTH_WEBSITE_OPEN_HOTLINE'},'*');return;}
  if(!Object.prototype.hasOwnProperty.call(pages,name)){
   if(internal.test(name)){history.replaceState({route:'Main.html'},'','#Main.html');go('Main.html',false);return;}
   unavailable();return;
  }
  hideCatalog();
  if(pending?.route===route)return;
  if(current===route){cancel();return;}
  cancel();
  const token=++sequence,query=route.includes('?')?'?'+route.split('?')[1].split('#')[0]:'';
  let doc=prepare(name).replace('window.__TTH_OFFLINE_ROUTE_QUERY__=window.__TTH_OFFLINE_ROUTE_QUERY__||"";','window.__TTH_OFFLINE_ROUTE_QUERY__='+JSON.stringify(query).replaceAll('<','\\u003c')+';');
  doc=doc.replace('window.__TTH_NAV_CONFIG__=','window.__TTH_SHELL_NAV_ID__='+token+';window.__TTH_SHELL_SCROLL__='+JSON.stringify(restore||{x:0,y:0})+';window.__TTH_NAV_CONFIG__=');
  const next=document.createElement('iframe');next.id='tth-pending-frame';next.title=active.title;next.setAttribute('sandbox',active.getAttribute('sandbox'));next.setAttribute('referrerpolicy','no-referrer');
  next.setAttribute('aria-hidden','true');next.setAttribute('inert','');
  // Render behind the opaque active frame. visibility:hidden/display:none can
  // suspend child animation frames, preventing its readiness work from running.
  const activeStyle=active.style.cssText;active.style.position='relative';active.style.zIndex='2';
  next.style.cssText='position:fixed;inset:0;width:100%;height:100dvh;border:0;display:block;z-index:1;pointer-events:none';
  pending={frame:next,route,name,token,historyUpdate,activeStyle,started:performance.now(),timer:setTimeout(()=>{if(pending?.token!==token)return;records.push({route,result:'timeout'});cancel();unavailable();},15000)};
  active.setAttribute('aria-busy','true');next.srcdoc=doc;document.body.append(next);
 }
 function commit(message){
  const p=pending;if(!p||message.token!==p.token)return;
  clearTimeout(p.timer);
  // All mutations occur in one task. The old document is never cleared/reloaded.
  const old=active;old.id='tth-retired-frame';p.frame.id='frame';p.frame.removeAttribute('style');p.frame.removeAttribute('aria-hidden');p.frame.removeAttribute('inert');active=p.frame;
  old.remove();current=p.route;pending=null;
  document.title='TTH Healthcare · '+p.name.replace('.html','');
  const state={route:current,scroll:message.scroll||{x:0,y:0}};
  if(p.historyUpdate)history.pushState(state,'','#'+encodeURIComponent(current));else history.replaceState(state,'',location.href);
  records.push({route:current,result:'ready',elapsedMs:Math.round(performance.now()-p.started),images:message.images,imagesReady:message.imagesReady,timedOut:message.timedOut,scroll:state.scroll});if(records.length>100)records.shift();
  document.documentElement.dataset.tthRoute=current;
  dispatchEvent(new CustomEvent('tth:page-ready',{detail:records[records.length-1]}));
  if(queuedHotline){queuedHotline=false;active.contentWindow.postMessage({type:'TTH_WEBSITE_OPEN_HOTLINE'},'*');}
 }
 window.addEventListener('message',ev=>{
  const m=ev.data;if(!m)return;
  if(pending&&ev.source===pending.frame.contentWindow){if(m.type==='TTH_HC_READY')commit(m);return;}
  if(ev.source!==active.contentWindow)return;
  if(m.type==='TTH_WEBSITE_OFFLINE_NAV')go(m.target,true);
  if(m.type==='TTH_HC_SCROLL'&&history.state?.route===current)history.replaceState({...history.state,scroll:m.scroll},'',location.href);
 });
 window.addEventListener('popstate',()=>go(routeFromLocation(),false,history.state?.scroll));
 document.getElementById('home').onclick=()=>go('Main.html',true);
 document.getElementById('menu').onclick=()=>{catalog.classList.toggle('open');document.getElementById('menu').setAttribute('aria-expanded',String(catalog.classList.contains('open')));if(catalog.classList.contains('open')){find.value='';render();find.focus();}};
 function render(){items.replaceChildren();const q=find.value.trim().toLowerCase();for(const n of names){if(q&&!n.toLowerCase().includes(q))continue;const b=document.createElement('button');b.type='button';b.textContent=n.replace('.html','').replaceAll('_',' · ');b.onclick=()=>go(n,true);items.appendChild(b);}}
 find.oninput=render;
 window.TTHHealthcareShell={version:'2026-11-30.1',records:()=>records.slice(),state:()=>({route:current,pending:pending?.route||null})};
 go(routeFromLocation(),false,history.state?.scroll);
})();

