(()=>{
const t=document.getElementById("pagesData");if(!t)return;
const pages=JSON.parse(t.textContent),key="HeThongYTe.html";if(!pages[key])return;
const doc=new DOMParser().parseFromString(pages[key],"text/html");
const main=(doc.querySelector("template#tpl")?.content||doc).querySelector("main");
if(!main)return;
const escape=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const facilities=[
 {id:"vinh",lat:18.6801859,lng:105.6725718,short:"TTH Vinh",n:"Bệnh viện Đa khoa TTH Vinh",loc:"Nghệ An",address:"105 Lý Thường Kiệt, phường Thành Vinh, tỉnh Nghệ An",embed:"Bệnh viện Đa khoa TTH Vinh, 105 Lý Thường Kiệt, Nghệ An",place:"ChIJu3WplCfPOTERYcmKVnwuMC0",route:"Microsite_TTHVinh.html"},
 {id:"hatinh",lat:18.3637251,lng:105.8720514,short:"TTH Hà Tĩnh",n:"Bệnh viện Đa khoa TTH Hà Tĩnh",loc:"Hà Tĩnh",address:"01 Ngô Quyền, phường Trần Phú, tỉnh Hà Tĩnh",embed:"Bệnh viện Đa khoa TTH Hà Tĩnh",place:"ChIJ4ZtgilxNODER6TmzJsxn81k",route:"Microsite_TTHHaTinh.html"},
 {id:"quangbinh",lat:17.4461880,lng:106.6279282,short:"TTH Quảng Bình",n:"Bệnh viện Đa khoa TTH Quảng Bình",loc:"Quảng Trị",address:"99 Điện Biên Phủ, phường Đồng Hới, tỉnh Quảng Trị",embed:"Bệnh viện Đa khoa TTH Quảng Bình, 99 Điện Biên Phủ, Đồng Hới",place:"ChIJP3d51nBXRzERoFv3eONAjP4",route:"Microsite_TTHQuangBinh.html"}
];
const up=[
 ["Bệnh viện Đa khoa Quốc tế TTH Huế","Microsite_TTHHue.html"],
 ["Phòng khám Đa khoa TTH Khe Tre","Microsite_TTHKheTre.html"],
 ["Phòng khám Đa khoa TTH A Lưới","Microsite_TTHALuoi.html"]
];
const directions=o=>"https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(o.n)+"&destination_place_id="+o.place;
const embed=o=>"https://maps.google.com/maps?q="+encodeURIComponent(o.embed)+"&z=15&output=embed&hl=vi";
const cardsHead=[...main.querySelectorAll("h2")].find(h=>h.textContent.includes("Hệ thống bệnh viện và phòng khám"));
const cardsSection=cardsHead?.closest("section");
const grid=cardsSection?.querySelector("article.card")?.parentElement;
if(grid){
 grid.classList.add("nw-brand-grid");grid.style.setProperty("grid-template-columns","var(--nw-brand-columns)","important");grid.style.setProperty("width","100%","important");grid.style.setProperty("max-width","none","important");
 const logos=grid.querySelectorAll('img[alt="TTH Hospital"],img[alt="TTH Clinic"]');
 logos.forEach(i=>{i.parentElement.classList.add("nw-brand-head");for(const [k,v] of Object.entries({"object-fit":"contain","width":"clamp(108px,13vw,173px)","height":"72px","aspect-ratio":"auto","max-width":"49%","max-height":"72px"}))i.style.setProperty(k,v,"important");});
 for(const card of grid.querySelectorAll("article.card")){
  card.classList.add("nw-brand-card");card.style.setProperty("width","100%","important");card.style.setProperty("max-width","none","important");
  const body=card.lastElementChild;body.classList.add("nw-brand-body");
  body.querySelector(":scope > a")?.classList.add("nw-brand-action");
  for(const li of body.querySelectorAll("li")){
   const a=li.querySelector("a"),s=a?.nextElementSibling;if(!a)continue;
   a.textContent=a.textContent.replace(/\s*→\s*$/u,"").trim();
   if(s){if(/sắp hoạt động/i.test(s.textContent)){s.textContent="Sắp hoạt động";s.classList.add("nw-coming");}else if(s.textContent.trim()===a.textContent.trim())s.remove();}
  }
 }
}
const mapHead=[...main.querySelectorAll("h2")].find(h=>h.textContent.includes("Bản đồ mạng lưới"));
const mapSec=mapHead?.closest("section");
if(mapSec){
 const coords=[[31.028,11.574],[38.951,31.335],[68.972,88.426]];
 const overview='<div class="nw-overview"><div class="nw-overview-plot"><img src="/network-overview.jpg" alt="Bản đồ khu vực Nghệ An, Hà Tĩnh và Quảng Trị" width="644" height="432">'+facilities.map((o,i)=>'<button type="button" class="nw-overview-pin" data-nw-pin="'+o.id+'" aria-label="'+escape(o.n)+'" aria-pressed="'+String(i===0)+'" style="left:'+coords[i][0]+'%;top:'+coords[i][1]+'%">'+(i+1)+'</button>').join("")+'</div><div class="nw-overview-credit"><a href="https://openfreemap.org/" target="_blank" rel="noopener noreferrer">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener noreferrer">© OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">Dữ liệu OpenStreetMap</a></div></div>';
 mapSec.id="ban-do-mang-luoi";mapSec.classList.add("nw-map-section");
 mapSec.innerHTML='<h2>Bản đồ mạng lưới</h2><p class="nw-help">Chọn bệnh viện để xem vị trí trên bản đồ và chỉ đường.</p><div class="nw-map-grid"><div class="nw-map-panel nw-fallback-mode">'+overview+'<div class="nw-live-map" role="region" aria-label="Bản đồ tương tác các bệnh viện TTH"></div><div class="nw-loading">Đang tải bản đồ tương tác…</div><div class="nw-popup" aria-live="polite"><button type="button" class="nw-close" aria-label="Đóng thông tin vị trí">×</button><div class="nw-pop-cat">ĐỊA CHỈ BỆNH VIỆN</div><strong data-nw-name>'+escape(facilities[0].n)+'</strong><p data-nw-address>'+escape(facilities[0].address)+'</p><div class="nw-pop-links"><a href="'+escape(directions(facilities[0]))+'" data-nw-dir target="_blank" rel="noopener noreferrer">Chỉ đường</a><a href="'+escape(facilities[0].route)+'" data-nw-profile>Xem cơ sở</a></div></div></div><div class="nw-sites"><h3>Chọn bệnh viện</h3>'+facilities.map((o,i)=>'<button type="button" data-nw-site="'+escape(o.id)+'" aria-pressed="'+String(i===0)+'"><span>'+escape(o.loc)+'</span><strong>'+escape(o.short)+'</strong></button>').join("")+'<h3 class="nw-soon-head">Sắp hoạt động</h3>'+up.filter(([,k])=>pages[k]).map(([n,k])=>'<a class="nw-soon" href="'+escape(k)+'">'+escape(n)+' <span aria-hidden="true">→</span></a>').join("")+'</div></div>';
 const runtime=doc.createElement("script");
 runtime.textContent='('+function(items){
 const section=()=>document.querySelector(".nw-map-section");
 let map=null, popup=null, selected=items[0].id, ready=false, failed=false, deadline, validTile=false;
 const dirs=o=>"https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(o.n)+"&destination_place_id="+o.place;
 const render=(o,move)=>{
  const el=section();if(!el)return;selected=o.id;
  el.querySelectorAll("[data-nw-site]").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.nwSite===o.id)));
  el.querySelector("[data-nw-name]").textContent=o.n;
  el.querySelector("[data-nw-address]").textContent=o.address;
  el.querySelector("[data-nw-dir]").href=dirs(o);
  el.querySelector("[data-nw-profile]").setAttribute("href",o.route);
  el.querySelectorAll("[data-nw-pin]").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.nwPin===o.id)));
  el.querySelector(".nw-popup").hidden=ready;
  if(ready&&move)showPin(o);
 };
 function showPin(o){
  popup?.remove();
  const div=document.createElement("div");div.className="nw-native-popup";
  const close=document.createElement("button");close.type="button";close.className="nw-leaf-close";close.setAttribute("aria-label","Đóng popup bản đồ");close.textContent="×";
  close.addEventListener("click",()=>{popup?.remove();section()?.querySelector("[aria-pressed=true]")?.focus();});div.append(close);
  const title=document.createElement("strong");title.textContent=o.n;div.append(title);
  const address=document.createElement("p");address.textContent=o.address;div.append(address);
  const links=document.createElement("div");links.className="nw-pop-links";
  const a=document.createElement("a");a.href=dirs(o);a.target="_blank";a.rel="noopener noreferrer";a.dataset.nwDir="";a.textContent="Chỉ đường";links.append(a);
  const profile=document.createElement("a");profile.href=o.route;profile.textContent="Xem cơ sở";links.append(profile);div.append(links);
  const p=[o.lng,o.lat],projected=map.project(p),canvas=map.getCanvas();
  if(projected.x<115||projected.y<100||projected.x>canvas.clientWidth-105||projected.y>canvas.clientHeight-80)map.jumpTo({center:p});
  popup=new window.maplibregl.Popup({closeButton:false,closeOnClick:false,maxWidth:"min(310px, 78vw)",offset:19}).setLngLat(p).setDOMContent(div).addTo(map);
 }
 const fallback=()=>{
  if(failed)return;failed=true;ready=false;clearTimeout(deadline);
  try{map?.remove();}catch(_){}
  const el=section();if(!el)return;
  el.querySelector(".nw-map-panel").classList.add("nw-fallback-mode");el.querySelector(".nw-live-map").dataset.mapFallback="true";
  const label=el.querySelector(".nw-loading");label.hidden=false;
  label.hidden=true;
  render(items.find(x=>x.id===selected)||items[0],false);
 };
 document.addEventListener("click",e=>{
  if(!e.target.closest(".nw-map-section"))return;
  if(e.target.closest(".nw-close")){section().querySelector(".nw-popup").hidden=true;section().querySelector("[aria-pressed=true]")?.focus();return;}
  const b=e.target.closest("[data-nw-site],[data-nw-pin]");if(!b)return;
  const o=items.find(x=>x.id===(b.dataset.nwSite||b.dataset.nwPin));if(o)render(o,true);
 });
 window.addEventListener("click",e=>{
  const a=e.target.closest?.(".nw-map-section a[target='_blank']");
  if(a && /^https:\/\/(?:www\.google\.com\/maps\/|(?:www\.)?openstreetmap\.org\/|openfreemap\.org\/|openmaptiles\.org\/)/.test(a.href))e.stopImmediatePropagation();
 },true);
 const loadMap=()=>{
  const el=section(),canvas=el?.querySelector(".nw-live-map"),ML=window.maplibregl;
  if(!canvas||!ML||failed)return;
  try{
   map=new ML.Map({container:canvas,style:"https://tiles.openfreemap.org/styles/liberty",center:[106.05,18.08],zoom:7,scrollZoom:false,maxPitch:0,pitchWithRotate:false,dragRotate:false,attributionControl:false});
   map.addControl(new ML.NavigationControl({showCompass:false}),"top-left");
   map.addControl(new ML.AttributionControl({compact:true}),"bottom-right");
   const bounds=new ML.LngLatBounds();
   for(const [i,o] of items.entries()){
    const button=document.createElement("button");button.type="button";button.className="nw-map-pin";button.textContent=String(i+1);button.setAttribute("aria-label",o.n);button.title=o.n;
    button.addEventListener("click",e=>{e.stopPropagation();render(o,true);});
    new ML.Marker({element:button,anchor:"center"}).setLngLat([o.lng,o.lat]).addTo(map);bounds.extend([o.lng,o.lat]);
   }
   map.fitBounds(bounds,{padding:{top:40,bottom:42,left:32,right:32},maxZoom:8,duration:0});
   map.on("sourcedata",e=>{if(e.sourceId==="openmaptiles"&&e.coord&&e.tile?.state==="loaded")validTile=true;});
   const markReady=()=>{
    if(ready||failed||(!validTile&&!map.queryRenderedFeatures({layers:["water","landcover","waterway"].filter(x=>map.getLayer(x))}).length))return;
    ready=true;clearTimeout(deadline);el.querySelector(".nw-map-panel").classList.remove("nw-fallback-mode");canvas.dataset.tilesReady="true";el.querySelector(".nw-loading").hidden=true;
    render(items.find(x=>x.id===selected)||items[0],true);
   };
   map.on("render",()=>{if(validTile)markReady();});
   map.on("idle",markReady);
   map.on("webglcontextlost",fallback);
  }catch(_){fallback();}
 };
 const start=()=>{
  if(!section())return;
  deadline=setTimeout(fallback,20000);
  const css=document.createElement("link");css.rel="stylesheet";css.href="https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.1/dist/maplibre-gl.css";css.integrity="sha384-Nq6PQ+9vJPvw7U/VfDELyrWoGQMsy0gi6QShhaSrGzkpF5KkM40csg2leky+YMTd";css.crossOrigin="anonymous";
  const script=document.createElement("script");script.src="https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.1/dist/maplibre-gl.js";script.integrity="sha384-/L1njH4bbgNt9Uk3HwJ272N9fxJzRBQCxhtwGkZiqgl+Nxpq2ETUNZhNMNV1RgyW";script.crossOrigin="anonymous";
  script.onload=loadMap;script.onerror=fallback;css.onerror=fallback;
  document.head.append(css,script);
 };
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
 }.toString()+')('+JSON.stringify(facilities)+');';
 doc.body.append(runtime);
}
const st=doc.createElement("style");
st.textContent=`
#app .nw-brand-grid{--nw-brand-columns:repeat(2,minmax(0,1fr));display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:16px!important;align-items:stretch}
#app .nw-brand-card{min-width:0;width:100%;display:flex!important;align-items:stretch!important;text-align:left!important;height:100%}
#app .nw-brand-head{padding:16px 19px!important;display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between;gap:9px!important}
#app .nw-brand-head img{display:block!important;width:clamp(108px,13vw,173px)!important;max-width:49%!important;height:72px!important;max-height:72px!important;object-fit:contain!important;object-position:left center!important;border-radius:0!important;align-self:center!important}
#app .nw-brand-head span:not(.qd):not([aria-hidden]){align-self:center!important;white-space:normal;text-align:center}
#app .nw-brand-body{padding:4px 19px 16px!important;min-width:0}
#app .nw-brand-body li{padding:8px 0!important;line-height:1.42!important}
#app .nw-brand-body li>a,#app .nw-brand-body li span>a{overflow-wrap:anywhere}
#app .nw-brand-body .nw-coming{color:#765217!important;font-size:12px!important}
#app .nw-brand-body .nw-brand-action{display:inline-flex!important;width:178px;height:43px;min-height:43px!important;justify-content:center;align-items:center;margin-top:auto!important;align-self:flex-start!important;white-space:nowrap}
#app .nw-brand-body ul{margin-bottom:10px!important}
#app .nw-map-section{padding:20px 23px!important;display:block!important;scroll-margin-top:114px}
#app .nw-map-section h2{font-size:clamp(25px,3vw,32px);color:#103c80;margin:0 0 3px}
#app .nw-help{font-size:15px;color:#425f7e;margin:0 0 12px!important}
#app .nw-map-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(238px,295px);gap:13px}
#app .nw-map-panel{position:relative;min-height:424px;overflow:hidden;border-radius:11px;border:1px solid #d8e5f2;background:#eff5fb}
#app .nw-map-panel iframe{position:absolute!important;inset:0;width:100%!important;height:100%!important;border:0!important;display:block}
#app .nw-popup{position:absolute;bottom:26px;left:10px;z-index:1;width:min(325px,calc(100% - 24px));background:#fff;box-shadow:0 4px 18px #142f5c33;border:1px solid #dae5f1;border-radius:9px;padding:13px 29px 12px 13px}
#app .nw-popup[hidden]{display:none!important}
#app .nw-pop-cat{font-weight:850;font-size:10px;color:#2a5685;letter-spacing:.09em;margin-bottom:3px}
#app .nw-popup strong{font-size:15px;color:#132e50}
#app .nw-popup p{font-size:13px;color:#365570;margin:4px 0 7px!important}
#app .nw-close{position:absolute;right:4px;top:4px;border:0;background:none;color:#1c486f;font-size:20px;height:29px;width:29px;cursor:pointer}
#app .nw-pop-links{display:flex;gap:6px 12px;flex-wrap:wrap}
#app .nw-pop-links a{color:#073785;font-size:13px;font-weight:750;text-decoration:underline;text-underline-offset:3px}
#app .nw-sites{border:1px solid #d7e4f2;border-radius:10px;padding:12px;background:#fff}
#app .nw-sites h3{font-size:16px;color:#173754;margin:0 0 6px}
#app .nw-sites .nw-soon-head{margin-top:12px;border-top:1px solid #dde8f4;padding-top:8px;color:#594626}
#app .nw-sites [data-nw-site]{display:flex;justify-content:space-between;align-items:center;gap:9px;width:100%;border:1px solid #d9e6f3;background:#f7faff;color:#173d6b;margin:0 0 5px;min-height:43px;border-radius:6px;padding:7px 9px;text-align:left;font:inherit;cursor:pointer}
#app .nw-sites [data-nw-site] span{font-size:12px;color:#365677}
#app .nw-sites [data-nw-site] strong{font-size:13px}
#app .nw-sites [aria-pressed=true]{color:white;background:#0c4598;border-color:#0c4598}
#app .nw-sites [aria-pressed=true] span{color:#e1edff}
#app .nw-soon{display:flex;justify-content:space-between;gap:7px;color:#315574;font-size:13px;padding:4px 0;text-decoration:none}
#app .nw-soon:hover,#app .nw-brand-body li a:hover{text-decoration:underline}
@media(max-width:760px){#app .nw-brand-grid{--nw-brand-columns:minmax(0,1fr)}#app .nw-brand-grid,#app .nw-map-grid{grid-template-columns:minmax(0,1fr)!important}}
@media(max-width:500px){#app .nw-map-section{padding:13px!important}#app .nw-map-panel{min-height:330px}#app .nw-brand-head{padding:11px 13px!important}#app .nw-brand-head img{height:58px!important}#app .nw-brand-body{padding:4px 13px 13px!important}}
#app .nw-live-map{position:absolute;inset:0;z-index:0;background:#e2edf4}
#app .nw-overview{display:none}
#app .nw-fallback-mode .nw-overview{display:grid;place-items:center;background:#dfebf7;min-height:0}
#app .nw-fallback-mode .nw-live-map{opacity:0;pointer-events:none}
#app .nw-fallback-mode .nw-popup{position:relative;left:auto;bottom:auto;margin:10px;width:auto;max-width:none}
#app .nw-overview-plot{position:relative;width:min(100%,644px);aspect-ratio:644/432}
#app .nw-overview-plot img{display:block;width:100%!important;height:100%!important;object-fit:fill!important;aspect-ratio:644/432!important;border:0!important}
#app .nw-overview-credit{font:11px/1.45 Roboto,Arial,sans-serif;padding:4px 6px;text-align:center;color:#315574}
#app .nw-overview-credit a{color:#204776}
#app .nw-overview-pin{position:absolute;transform:translate(-50%,-50%);width:38px;height:38px;border-radius:50%;border:2px solid white;background:#1d5bad;color:white;font-weight:800;cursor:pointer;box-shadow:0 2px 7px #0c2c5c55}
#app .nw-overview-pin[aria-pressed=true]{background:#0837a1;outline:2px solid #0837a1;outline-offset:2px}
#app .nw-loading{max-width:calc(100% - 18px)}
#app .nw-live-map .maplibregl-popup-content{border-radius:12px;padding:13px 16px;box-shadow:0 6px 18px #15375f38}
#app .nw-live-map .maplibregl-canvas{max-width:none!important}
#app .nw-loading{position:absolute;top:8px;right:9px;z-index:405;padding:5px 7px;background:#fff;color:#385778;border-radius:4px;font-size:12px;pointer-events:none}
#app .nw-loading[hidden]{display:none!important}
#app .nw-map-pin{width:32px;height:32px;padding:0;cursor:pointer;display:grid;place-items:center;color:white;background:#0d4699;border:3px solid #fff;border-radius:50%;box-shadow:0 1px 5px #10254199;font:800 13px Roboto,Arial,sans-serif}
#app .nw-native-popup{position:relative;padding-right:18px}#app .nw-leaf-close{position:absolute;right:-10px;top:-10px;border:0;background:#fff;color:#1d466b;cursor:pointer;font-size:16px;width:28px;height:28px;border-radius:6px}#app .nw-native-popup strong{font-size:15px;color:#132e50}
#app .nw-native-popup p{font-size:13px;color:#365570;margin:4px 0 7px!important}
#app .nw-map-panel .nw-pop-links a{color:#073785}

`;
main.prepend(st);
pages[key]="<!doctype html>"+doc.documentElement.outerHTML;t.textContent=JSON.stringify(pages);
})();
