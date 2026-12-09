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
 const i=s.lastIndexOf('</body>'); if(i<0)throw Error('Footer marker missing');
 const css='<style id="tth-media-live-css">#app a.mp-video-thumb{display:block;margin:0;padding:0;text-decoration:none!important}#app main .mp-card>a.mp-video-thumb>img{display:block!important;width:100%!important;height:auto!important;aspect-ratio:16/9!important;object-fit:contain!important;object-position:center!important}#app .mp-video-thumb:focus-visible{outline:3px solid #103878;outline-offset:-3px}</style>';
 return Buffer.from(s.slice(0,i)+css+s.slice(i));
}
