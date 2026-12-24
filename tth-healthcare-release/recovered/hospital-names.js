(()=>{
 const source=document.getElementById('pagesData'); if(!source)return;
 const full={
  'vinh':'Bệnh viện Đa khoa TTH Vinh',
  'hà tĩnh':'Bệnh viện Đa khoa TTH Hà Tĩnh',
  'quảng bình':'Bệnh viện Đa khoa TTH Quảng Bình'
 };
 const fix=s=>String(s)
  .replace(/Bệnh viện\s+Bệnh viện\s+/giu,'Bệnh viện ')
  .replace(/(?:Bệnh viện\s+(?:Đa khoa\s+)?)?\bTTH\s+(Vinh|Hà Tĩnh|Quảng Bình)(?![\p{L}]|\s+(?:General|International|Hospital)\b)/giu,(m,p)=>full[p.toLowerCase()])
  .replace(/Bệnh viện Đa khoa Quốc tế TTH Huế/giu,'Dự án Bệnh viện Quốc tế Huế')
  .replace(/Khu đô thị An Bình, thành phố Huế/gu,'Khu E, Đô thị mới An Vân Dương, phường Thanh Thủy, thành phố Huế');
 const pages=JSON.parse(source.textContent);
 for(const key of Object.keys(pages))pages[key]=fix(pages[key]);
 source.textContent=JSON.stringify(pages);
})();
