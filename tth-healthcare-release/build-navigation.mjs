import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
const base=dirname(fileURLToPath(import.meta.url));
const source=execFileSync('unzip',['-p',join(base,'website.zip'),'index.html'],{maxBuffer:70*1024*1024}).toString('utf8');
const match=/<script id="pagesData" type="application\/json">([\s\S]*?)<\/script>/.exec(source);
if(!match)throw Error('Missing authoritative pagesData');
const pages=JSON.parse(match[1]);
// Reference version: preserve every approved route, document, evidence block and toggle.
// Do not apply public-production content exclusions to the implementation reference.
const requiredReferencePages=[
 'CMS_BieuMau.html','CMS_NhapLieu.html','DatLich_LuongHIS.html',
 'HeThong_LuongDuLieu.html','HeThong_MoHinhDuLieu.html','HeThong_NghiemThu.html',
 'PhapLy_CanCu.html','ThanhPhan_MegaMenu.html','ThanhPhan_ThongBao.html','ThanhPhan_TrangThai.html','Demo_ChiTiet.html'
];
for(const name of requiredReferencePages)if(!Object.hasOwn(pages,name))throw Error('Missing reference document: '+name);
for(const [name,doc] of Object.entries(pages)){
 if(/^BacSi_HoSo_/.test(name)){
  const old='TTH HEALTHCARE · HỒ SƠ MINH HỌA';
  if(doc.split(old).length!==2)throw Error('Unexpected doctor label: '+name);
  pages[name]=doc.replace(old,'TTH HEALTHCARE · HỒ SƠ MINH HỌA – ẢNH DO AI TẠO');
 }
}
const known=Object.keys(pages),adapter=readFileSync(join(base,'navigation.js'),'utf8'),ready=readFileSync(join(base,'page-ready.js'),'utf8');
// Read identities from the approved detail pages, rather than routing unrelated
// cards to the old shared Tim mạch/doctor templates.
const entities=Object.entries(pages).filter(([page])=>/^ChuyenKhoa_(?!DanhSach)|^BacSi_HoSo_/.test(page)).map(([page,doc])=>({
 page,title:(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(doc)?.[1]||'').replace(/<[^>]*>/g,'').trim()
}));
if(entities.some(x=>!x.title))throw Error('Missing approved entity identity');
for(const [page,doc]of Object.entries(pages)){
 if(doc.includes('id="tth-central-navigation"'))throw Error('Duplicate navigation adapter');
 const title=/<title>([\s\S]*?)<\/title>/.exec(doc)?.[1]||page;
 const config=JSON.stringify({page,title,known,entities}).replaceAll('</','<\\/');
 const injection='<script id="tth-central-navigation">window.__TTH_NAV_CONFIG__='+config+';'+adapter+'\n'+ready+'</script>';
 pages[page]=doc.replace('</head>',injection+'</head>');
}
const json=JSON.stringify(pages).replaceAll('<','\\u003c').replaceAll('>','\\u003e');
let output=source.slice(0,match.index)+match[0].replace(match[1],()=>json)+source.slice(match.index+match[0].length);
let routers=0;
output=output.replace(/<script>([\s\S]*?)<\/script>/g,(script,body)=>{
 if(!body.includes("const pages=JSON.parse(document.getElementById('pagesData').textContent)")||!body.includes('frame.srcdoc=doc'))return script;
 routers++;return '<script id="tth-healthcare-shell">'+readFileSync(join(base,'shell.js'),'utf8')+'</script>';
});
if(routers!==1)throw Error('Expected exactly one legacy Healthcare shell; got '+routers);
const bridge=`<script id="tth-contact-protocol-bridge">(function(){window.addEventListener('message',e=>{const frame=document.getElementById('frame');if(e.source!==frame?.contentWindow)return;if(e.data?.type==='TTH_NAV_BACK'){history.back();return;}if(e.data?.type!=='TTH_NAV_EXTERNAL')return;const href=e.data.href;if(typeof href==='string'&&(/^(tel:[+0-9 -]{5,20})$/.test(href)||(/^mailto:/.test(href)&&!/[<>\\r\\n]/.test(href))))location.href=href;});})();<\/script>`;
const bodyEnd=output.lastIndexOf('</body>');if(bodyEnd<0)throw Error('Missing outer body');
output=output.slice(0,bodyEnd)+bridge+output.slice(bodyEnd);
const destination=process.argv[2]||join(base,'public');mkdirSync(destination,{recursive:true});writeFileSync(join(destination,'index.html'),output);
console.log(`PASS: ${known.length} Healthcare pages; additive navigation adapter; ${Buffer.byteLength(output)} bytes`);

