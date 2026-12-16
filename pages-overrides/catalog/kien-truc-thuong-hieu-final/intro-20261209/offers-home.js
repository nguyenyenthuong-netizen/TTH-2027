((sites)=>{
 const d=sites.tth;if(!d)return;
 const src=document.createElement('template');src.innerHTML=d.body;
 const home=src.content.querySelector('template[id="tpl-home"]')?.content;if(!home)return;
 const old=home.querySelector('.ttprogram'),offer=old?.querySelector('.ttprogram-offer');
 const route=offer?.querySelector('[href="#tt-implant-offer"]');
 if(!old||!offer||!route)return;
 const fresh=document.createElement('section');
 fresh.className='rt-section rt-packages rt-offer';fresh.id='tt-offer-view';fresh.dataset.ttSlider='ready';fresh.setAttribute('data-rt-slider-host','');
 const heading=old.querySelector('.ttprogram-head h2')?.innerHTML||'Chương trình & ưu đãi';
 const viewAll=src.content.querySelector('template[id="tpl-programs"]')?'<a class="rt-more" href="#programs"><span class="tth-official-bi" lang="vi">Xem tất cả</span><span class="tth-official-bi" lang="en">View all</span></a>':'';
 const bi=(vi,en)=>'<span class="tth-official-bi" lang="vi">'+vi+'</span><span class="tth-official-bi" lang="en">'+en+'</span>';
 const scope=offer.querySelector('p:not(.ttprogram-status)');
 const terms=scope?'<article class="rt-package"><figure><img src="./hospital-media/tt-dental-consult.webp" alt="Ảnh minh họa tư vấn Implant / Illustrative implant consultation" width="720" height="405"></figure><div class="rt-package-body"><span class="rt-label">'+bi('Cùng ưu đãi Dimo','Same Dimo offer')+'</span><h3>'+bi('Phạm vi áp dụng','What the offer covers')+'</h3>'+scope.outerHTML+(offer.querySelector('.ttprogram-status')?.outerHTML||'')+route.outerHTML+'</div></article>':'';
 const lines=[...offer.children].filter(n=>n.matches('h3,p')).map(n=>n.outerHTML).join('');
 fresh.innerHTML='<div class="rt-wrap"><header class="rt-head"><h2>'+heading+'</h2>'+viewAll+'</header><div class="rt-package-grid"><article class="rt-package"><figure><img src="./hospital-media/tt-dental-implant.webp" alt="Minh họa răng hàm mặt" width="720" height="405"></figure><div class="rt-package-body">'+lines+route.outerHTML+'</div></article>'+terms+'</div></div>';
 old.replaceWith(fresh);d.body=src.innerHTML;
})(DATA);
