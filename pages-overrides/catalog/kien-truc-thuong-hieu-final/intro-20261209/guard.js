/* THH only: final wrong-language guard for preexisting bilingual span markup. */
(()=>{'use strict';
const root=document.documentElement, attr='data-thh-language-fix';
let queued=false;
function sync(){queued=false;
 const site=typeof active==='string'?active:new URL(location.href).searchParams.get('site');
 if(site!=='tth'){root.removeAttribute(attr);return;}
 if(!root.hasAttribute(attr)) root.setAttribute(attr,'');
 const language=root.lang.toLowerCase().startsWith('en')?'en':'vi';
 const h=document.querySelector('#app h1');
 const vi=h?.querySelector('.tth-official-bi[lang="vi"]')?.textContent.trim();
 const en=h?.querySelector('.tth-official-bi[lang="en"]')?.textContent.trim();
 const title=document.title;
 if(vi&&en&&title.includes(vi)&&title.includes(en)){
  const corrected=title.replace(vi+en,language==='en'?en:vi).replace(en+vi,language==='en'?en:vi);
  if(corrected!==title)document.title=corrected;
 }
}
function queue(){if(!queued){queued=true;requestAnimationFrame(sync)}}
new MutationObserver(queue).observe(root,{attributes:true,attributeFilter:['lang']});
new MutationObserver(queue).observe(document.body,{childList:true,subtree:true});
const title=document.querySelector('title');if(title)new MutationObserver(queue).observe(title,{childList:true,subtree:true,characterData:true});
window.addEventListener('popstate',queue);window.addEventListener('hashchange',queue);
sync();})();
