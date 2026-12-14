(()=>{const app=document.querySelector('#app');if(!app)return;let pending=false;
function setText(a,t){const n=[...a.childNodes].find(x=>x.nodeType===3);if(n){if(n.textContent.trim()!==t)n.textContent=t;}else if(a.textContent.trim()!==t)a.textContent=t;}
function newLink(doc,k,t){
 const a=doc.createElement('a');a.href='#'+k;a.dataset.nav=k;a.append(doc.createTextNode(t));
 const s=doc.createElement('span');s.setAttribute('aria-hidden','true');s.textContent='›';a.append(s);return a;
}
function tick(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;
 const id=typeof active==='string'?active:'',dict=window.tthTaxonomyMenu?.[id];
 if(!dict)return;
 const lang=document.documentElement.lang==='en'?1:0;
 const header=document.querySelector('.header');
 const anchor=header?.querySelector('.ck-drop [data-nav="services"]');
 const specialty=anchor?.closest('.ck-drop');
 if(specialty&&specialty.dataset.taxMenu!==id+lang){
  specialty.dataset.taxMenu=id+lang;
  specialty.replaceChildren(newLink(document,'services',lang?'Service directory':'Danh mục chuyên môn'),...dict.groups.map(([k,v,e])=>newLink(document,k,lang?e:v)));
 }
 for(const a of (header||document).querySelectorAll('a[data-nav="med-packages"]'))setText(a,dict.package[lang]);
 const check=header?.querySelector('.ck-drop [data-nav="med-packages"]');
 const drop=check?.closest('.ck-drop');
 if(id==='phuc'&&drop){
   let e=drop.querySelector('a[data-nav="care-treatment-list"]');
   if(!e){e=newLink(document,'care-treatment-list',lang?'Rehabilitation programs':'Liệu trình phục hồi');check.after(e);}
   else setText(e,lang?'Rehabilitation programs':'Liệu trình phục hồi');
 }
 for(const rail of app.querySelectorAll('.tth-rail-links')){
   if(id!=='phuc')continue;
   const packageLink=[...rail.querySelectorAll('a')].find(x=>{const u=x.getAttribute('href')||'';return u==='#med-packages'||u.includes('page=med-packages');});
   if(packageLink){
     let l=rail.querySelector('a[data-tax-therapy]');
     if(!l){l=newLink(document,'care-treatment-list',lang?'Rehabilitation programs':'Liệu trình phục hồi');l.dataset.taxTherapy='1';l.querySelector('span')?.remove();packageLink.after(l);}
     else setText(l,lang?'Rehabilitation programs':'Liệu trình phục hồi');
   }
 }
 for(const a of app.querySelectorAll('a')){
   const k=a.getAttribute('data-nav-raw')||a.getAttribute('href');
   if((k==='#med-packages'||k?.includes('page=med-packages'))&&/^(Gói khám|Khám sức khỏe|Health packages|Health check-ups|Tư vấn theo nhu cầu)/i.test(a.textContent.trim()))setText(a,dict.package[lang]);
 }
 });}
new MutationObserver(tick).observe(app,{subtree:true,childList:true});
new MutationObserver(tick).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});tick();
})();
