import {readFile} from 'node:fs/promises';
const relevant=['qb','phuc-actual','charity-actual','film18','filmgrp','filmht','film20'];
export async function updateMedia(bytes){
 let s=bytes.toString('utf8');
 const data=Object.fromEntries(await Promise.all(relevant.map(async key=>[key,'data:image/webp;base64,'+(await readFile(new URL('media-assets/'+key+'.webp',import.meta.url))).toString('base64')])));
 const start=s.indexOf("}else if(r==='gallery'){");
 const end=s.indexOf('\n  shortcuts([[\'#history\'',s.indexOf("}else if(r==='video-library'){",start));
 if(start<0||end<0)throw Error('Missing unique media sections');
 let section=s.slice(start,end);
 const anchor="  for(const [key,title,url] of [";
 if(section.split(anchor).length!==2)throw Error('Gallery anchor mismatch');
 section=section.replace(anchor,`  Object.assign(assets,${JSON.stringify(data)});
  ${anchor}`);
 section=section.replace(/\['school',tx\(/, `['phuc-actual',tx('Khai trương Bệnh viện Y học cổ truyền Nguyên Phúc','Opening of Nguyen Phuc Traditional Medicine Hospital'),host+'le-khai-truong-cua-benh-vien-y-hoc-co-truyen-nguyen-phuc'],
   ['charity-actual',tx('Bàn giao nhà thiện nguyện','Handover of a charity home'),host+'tth-group-to-chuc-le-ban-giao-nha-thien-nguyen'],
   ['school',tx(`);
 section=section.replace('const {y}=card(title', 'const {x,y}=card(title').replace("btn.type='button';","btn.type='button';x.dataset.galleryKey=key;");
 section=section.replace('https://benhvientthhatinh.vn/tin-tuc/cung-nhin-lai-nhung-khoanh-khac-dang-nho-tai-le-khai-truong-he-thong-mri-30-tesla-va-hoi-thao-khoa-hoc-dien-quang-nam-2026',"https://tthgroup.vn/tin-tuc-su-kien/benh-vien-da-khoa-tth-ha-tinh-to-chuc-le-khai-truong-he-thong-mri-30-tesla-va-hoi-thao-khoa-hoc-dien-quang-nam-2026");
 section=section.replace('di.src=assets[key]','di.src=x.querySelector("img")?.src||assets[key]');
 section=section.replace("tx('ẢNH TƯ LIỆU','ARCHIVE PHOTO'),url","(key==='ht'?tx('PHỐI CẢNH','PROJECT RENDERING'):tx('ẢNH TƯ LIỆU','ARCHIVE PHOTO')),url");
 section=section.replace(":'Archive photo library'",":'Archive photo library'");
 const openStart="btn.addEventListener('click',()=>{dt.textContent=title;";
 const openEnd="dialog.showModal();close.focus()";
 if(!section.includes(openStart)||!section.includes(openEnd)||!section.includes('dialog.append(dt,di,dl,close);'))
  throw Error('Gallery viewer markup changed');
 section=section.replace('dialog.append(dt,di,dl,close);',`
  const photos=[],controls=e('div','mp-photo-controls'),count=e('span');
  let current=0;
  function showPhoto(index){
   current=(index+photos.length)%photos.length;
   photos[current]();
   count.textContent=(current+1)+' / '+photos.length;
  }
  function stepButton(label,step){
   const button=e('button','mp-open',label);
   button.type='button';
   button.addEventListener('click',()=>showPhoto(current+step));
   return button;
  }
  dt.setAttribute('aria-live','polite');
  controls.append(stepButton(tx('← Trước','← Previous'),-1),count,stepButton(tx('Sau →','Next →'),1));
  dialog.append(dt,di,controls,dl,close);
  dialog.addEventListener('keydown',event=>{
   if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
   if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
    event.preventDefault();
    showPhoto(current+(event.key==='ArrowLeft'?-1:1));
   }
  });`)
 .replace(openStart,"const photoIndex=photos.length;photos.push(()=>{dt.textContent=title;")
 .replace(openEnd,"});btn.addEventListener('click',()=>{showPhoto(photoIndex);dialog.showModal();close.focus()");
 const v=section.indexOf("}else if(r==='video-library'){");if(v<0)throw Error('Video block missing');
 section=section.slice(0,v)+` }else if(r==='video-library'){
  Object.assign(assets,${JSON.stringify(Object.fromEntries(relevant.filter(x=>x.startsWith('film')).map(k=>[k,data[k]])))});
  setHead(tx('Thư viện video TTH','TTH video library'),tx('Mở từng video tại kênh công bố. Phim lịch sử được giữ như tư liệu về từng giai đoạn phát triển.','Open each film at its publisher. Historical footage documents earlier stages of development.'));
  for(const [key,id,title,desc,kind] of [
   ['filmgrp','4cPBfyNJJT8',tx('Giới thiệu TTH Group','Introducing TTH Group'),tx('Phim giới thiệu Tập đoàn và các đơn vị trong hệ thống.','An introduction to the Group and its member organizations.'),tx('GIỚI THIỆU','PROFILE FILM')],
   ['filmht','VRNIhdBnrD8',tx('Hệ thống Y tế TTH Hà Tĩnh','TTH Ha Tinh healthcare network'),tx('Video do Bệnh viện Đa khoa TTH Hà Tĩnh công bố.','Published by TTH Ha Tinh General Hospital.'),tx('HỆ THỐNG Y TẾ','HEALTHCARE NETWORK')],
   ['film20','0G5DLAlPj2s',tx('20 năm hình thành và phát triển TTH Group','20 years of TTH Group'),tx('Phim tư liệu do Bệnh viện Đa khoa TTH Hà Tĩnh đăng.','Archive film published by TTH Ha Tinh General Hospital.'),tx('PHIM TƯ LIỆU','ARCHIVE FILM')],
   ['film18','mWsGZyJtnIc',tx('Hành trình 18 năm TTH Group','TTH Group’s first 18 years'),tx('Phim tư liệu do Bệnh viện Thái Thượng Hoàng đăng.','Archive film published by Thai Thuong Hoang Hospital.'),tx('PHIM TƯ LIỆU','ARCHIVE FILM')]
  ]){
   const url='https://www.youtube.com/watch?v='+id;
   const {x}=card(title,desc,kind,url,tx('Xem video trên YouTube','Watch on YouTube'),key);
   const figure=x.querySelector('figure,img');if(figure){const link=a(url,tx('Xem video: ','Watch: ')+title);link.className='mp-video-thumb';link.setAttribute('aria-label',link.textContent);link.replaceChildren(figure);x.prepend(link)}
  }
`;
 s=s.slice(0,start)+section+s.slice(end);
 const old=":known[1][i];";
 if(s.split(old).length!==2)throw Error('Gallery proof selector changed');
 s=s.replace(old,":(r==='gallery'?(card.dataset.galleryKey==='qb'?'':card.dataset.galleryKey):known[1][i]);");
 const legacy="button.textContent=en?'View original photo':'Xem ảnh tư liệu gốc';";
 s=s.replace(legacy,"button.textContent=en?'View photo':'Xem ảnh';");
 s=s.replace("tx('Xem ảnh lớn','View photo')","tx('Xem ảnh','View photo')");
 const i=s.lastIndexOf('</body>'); if(i<0)throw Error('Footer marker missing');
 const css='<style id="tth-media-live-css">#app a.mp-video-thumb{display:block;margin:0;padding:0;text-decoration:none!important}#app main .mp-card>a.mp-video-thumb>img{display:block!important;width:100%!important;height:auto!important;aspect-ratio:16/9!important;object-fit:contain!important;object-position:center!important}#app .mp-video-thumb:focus-visible{outline:3px solid #103878;outline-offset:-3px}</style>';
 const grid="<style id=\"tth-gallery-grid-fix\">\n#app .mp-dialog .mp-photo-controls{display:flex;align-items:center;justify-content:space-between;gap:4px;color:#103878;font-variant-numeric:tabular-nums}#app .mp-dialog .mp-photo-controls button{margin:0;min-height:44px;padding:6px 10px}\n#app#app main[data-guxsys-route=\"gallery\"] .mp-grid {display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px!important;align-items:stretch}\n#app#app main[data-guxsys-route=\"gallery\"] .mp-card {display:flex!important;flex-direction:column!important;min-width:0!important;overflow:hidden;border:1px solid #d6e2f1!important;border-top:1px solid #d6e2f1!important;border-radius:12px!important;background:#fff!important}\n#app#app#app main[data-guxsys-route=\"gallery\"] .mp-card>img,#app#app#app main[data-guxsys-route=\"gallery\"] .mp-card>figure {box-sizing:border-box!important;display:block!important;flex:none!important;width:100%!important;height:auto!important;max-height:none!important;aspect-ratio:4/3!important;object-fit:contain!important;object-position:center!important;margin:0!important;padding:0!important;border-radius:0!important;background:#f5f7fa!important}\n#app#app#app main[data-guxsys-route=\"gallery\"] .mp-card>figure>img {display:block!important;width:100%!important;height:100%!important;max-height:none!important;object-fit:contain!important;margin:0!important}\n#app#app main[data-guxsys-route=\"gallery\"] .mp-card>.photo-caption-v2 {display:none!important}\n#app#app main[data-guxsys-route=\"gallery\"] .mp-card .mp-copy {display:grid!important;flex:1!important;grid-template-columns:1fr 1fr;grid-template-rows:auto 1fr auto;align-items:center;gap:8px;padding:14px!important}\n#app#app main[data-guxsys-route=\"gallery\"] .mp-card .mp-copy :is(.mp-k,h3) {grid-column:1/-1;margin:0!important;align-self:start}\n#app#app main[data-guxsys-route=\"gallery\"] .mp-card .mp-copy h3 {font-size:clamp(16px,1.4vw,20px)!important;line-height:1.28}\n#app#app main[data-guxsys-route=\"gallery\"] .mp-copy>a.mp-link{grid-column:2;grid-row:3;justify-self:end;font-size:13px!important;text-align:right}\n#app#app main[data-guxsys-route=\"gallery\"] .mp-copy>button.mp-open{grid-column:1;grid-row:3;margin:0!important;width:max-content!important;max-width:100%;white-space:normal;padding:7px 11px!important;background:#103878!important;color:white!important;border:1px solid #103878!important;border-radius:6px;font-size:13px!important}\n@media(max-width:1180px){#app#app main[data-guxsys-route=\"gallery\"] .mp-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}\n@media(max-width:630px){#app#app main[data-guxsys-route=\"gallery\"] .mp-grid{grid-template-columns:minmax(0,1fr);gap:13px!important}}\n</style>";
 return Buffer.from(s.slice(0,i)+css+grid+s.slice(i));
}
