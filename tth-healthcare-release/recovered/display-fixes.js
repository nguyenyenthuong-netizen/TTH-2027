(()=>{
 const data=document.getElementById('pagesData');
 if(!data)return;
 const pages=JSON.parse(data.textContent);
 const set=(el,rules)=>{for(const [prop,value] of Object.entries(rules))el.style.setProperty(prop,value,'important');};
 const edit=(key,patch)=>{
   if(!pages[key])return;
   const doc=new DOMParser().parseFromString(pages[key],'text/html');
   const tpl=doc.querySelector('template#tpl');
   if(tpl&&patch(tpl.content))pages[key]='<!doctype html>'+doc.documentElement.outerHTML;
 };
 edit('KienThuc_BaiViet.html',tpl=>{
   const link=[...tpl.querySelectorAll('a[href="BacSi_HoSo.html"]')].find(a=>a.textContent.trim()==='Đội ngũ bác sĩ TTH Healthcare');
   const copy=link?.parentElement,row=copy?.parentElement,photo=row?.querySelector(':scope > img');
   if(!photo)return false;
   link.setAttribute("href","BacSi_DanhSach.html");
   const cardio=[...tpl.querySelectorAll("aside h3")].find(h=>h.textContent.trim()==="Bác sĩ Tim mạch");
   if(cardio){
     const repeats=[...cardio.parentElement.querySelectorAll('a[href="BacSi_HoSo.html"]')].filter(a=>a.textContent.includes("Đội ngũ chuyên môn TTH Healthcare"));
     const first=repeats.shift();
     if(first){
       first.href="BacSi_DanhSach.html?specialty="+encodeURIComponent("Tim mạch");
       first.textContent="Xem danh sách bác sĩ Tim mạch →";
       for(const a of repeats)a.remove();
     }
   }
   set(row,{'min-width':'0'});
   set(copy,{'min-width':'0','overflow-wrap':'anywhere','flex':'1 1 0%'});
   set(photo,{width:'56px',height:'56px','max-width':'56px',flex:'0 0 56px','aspect-ratio':'1 / 1','object-fit':'cover','border-radius':'50%'});
   return true;
 });
 edit('EN_TrangChu.html',tpl=>{
   const network=[...tpl.querySelectorAll('section')].find(section=>section.querySelector('h2')?.textContent.trim()==='Our network');
   const logos=network?.querySelectorAll('img[alt="TTH Hospital"],img[alt="TTH Clinic"]');
   if(logos?.length!==2)return false;
   for(const logo of logos)set(logo,{width:'min(100%, 152px)',height:'76px','max-width':'100%','aspect-ratio':'auto','object-fit':'contain','object-position':'left center','align-self':'flex-start'});
   return true;
 });
 const marker="b.textContent = qd ? 'Ẩn căn cứ QĐ' : 'Hiện căn cứ QĐ'";
 const mobile='<style id="tth-qd-clearance">@media(max-width:960px){body:has(#app .mbar)>.tth-qd-toggle{bottom:calc(72px + env(safe-area-inset-bottom, 0px))!important}}</style>';
 for(const key of Object.keys(pages)){
   const src=pages[key];
   if(typeof src==='string'&&src.includes(marker)&&/<\/head>/i.test(src))pages[key]=src.replace(marker,"b.className = 'tth-qd-toggle'; "+marker).replace(/<\/head>/i,mobile+'$&');
 }
 data.textContent=JSON.stringify(pages);
})();
