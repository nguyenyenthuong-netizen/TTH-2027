(()=>{const app=document.getElementById('app');if(!app)return;let pending=false;const head=document.head;
let priorDescription='';const clear=(restore=false)=>{for(const e of head.querySelectorAll('[data-tth-editorial-meta]'))e.remove();if(restore&&priorDescription&&!head.querySelector('meta[name=description]')){const m=document.createElement('meta');m.name='description';m.content=priorDescription;head.append(m);priorDescription='';}};
function tick(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;
 const id=typeof active==='string'?active:'',hash=typeof currentHash==='string'?currentHash:location.hash,article=app.querySelector('.tth-reading-layout');
 const rec=window.tthEditorialPreview?.[id]?.[hash.slice(1)]; if(!article||!rec){clear(true);return;}
 const lang=document.documentElement.lang==='en'?'en':'vi',n=lang==='en'?1:0,key=id+hash+lang;
 if(head.querySelector('[data-tth-editorial-meta]')?.dataset.tthEditorialMeta!==key){
  const d=head.querySelector('meta[name=description]:not([data-tth-editorial-meta])');if(d)priorDescription=d.content; for(const e of head.querySelectorAll('meta[name=description],link[rel=canonical],meta[property="og:title"],meta[property="og:description"],meta[property="og:image"],meta[property="og:type"]'))e.remove();clear();const add=(tag,attrs,str)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);e.dataset.tthEditorialMeta=key;if(str)e.textContent=str;head.appendChild(e);};
  const title=document.title,canonical=new URL('bai-viet/'+lang+'/'+rec.slug+'/',location.href).href,im=new URL('hospital-media/'+rec.image+'-editorial.webp',location.href).href;
  add('meta',{name:'description',content:rec.meta[n]});add('link',{rel:'canonical',href:canonical});
  add('meta',{property:'og:title',content:title});add('meta',{property:'og:description',content:rec.meta[n]});add('meta',{property:'og:image',content:im});add('meta',{property:'og:type',content:'article'});
  add('script',{type:'application/ld+json'},JSON.stringify({'@context':'https://schema.org','@type':'Article',headline:rec.title[n],description:rec.meta[n],inLanguage:lang,image:im,mainEntityOfPage:canonical,publisher:{'@type':'Hospital',name:rec.hospital[n]},citation:rec.citation}));
 }
 const primary=head.querySelector('meta[name=description][data-tth-editorial-meta]');if(primary&&primary.content!==rec.meta[n])primary.content=rec.meta[n];
 const img=article.querySelector('img');if(img&&img.dataset.editorialAlt){const alt=rec.alt[n];if(img.alt!==alt)img.alt=alt;}
 });}
app.addEventListener('click',e=>{const b=e.target.closest?.('button[data-reading-section]');if(b)document.getElementById(b.dataset.readingSection)?.scrollIntoView({block:'start'});});
new MutationObserver(tick).observe(app,{subtree:true,childList:true});new MutationObserver(tick).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});tick();
})();
