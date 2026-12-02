import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
const base=dirname(fileURLToPath(import.meta.url));
const source=execFileSync('unzip',['-p',join(base,'website.zip'),'index.html'],{maxBuffer:70*1024*1024}).toString('utf8');
const match=/<script id="pagesData" type="application\/json">([\s\S]*?)<\/script>/.exec(source);
if(!match)throw Error('Missing authoritative pagesData');
const pages=JSON.parse(match[1]);
// E18: source archive remains authoritative for internal documentation;
// only the published page registry excludes these ten confirmed internal pages.
// Demo_ChiTiet remains public: 35 source pages use the detail renderer.
const internalPages=[
 'CMS_BieuMau.html','CMS_NhapLieu.html','DatLich_LuongHIS.html',
 'HeThong_LuongDuLieu.html','HeThong_MoHinhDuLieu.html','HeThong_NghiemThu.html',
 'PhapLy_CanCu.html','ThanhPhan_MegaMenu.html','ThanhPhan_ThongBao.html','ThanhPhan_TrangThai.html'
];
for(const name of internalPages){
 if(!Object.hasOwn(pages,name))throw Error('Expected internal source page missing: '+name);
 delete pages[name];
}
function removeInternalEvidenceBlocks(doc){
 // Parse nested sc-if blocks, not a non-greedy regex that can truncate templates.
 const root=/<template\b[^>]*id="tpl"[^>]*>[\s\S]*?<\/template>/.exec(doc);
 if(!root)throw Error('Missing page template');
 const content=root[0];
 const tags=/<sc-if\b[^>]*>|<\/sc-if\s*>/gi,stack=[],spans=[];
 let match;
 while((match=tags.exec(content))){
  if(/^<\/sc-if/i.test(match[0])){
   if(!stack.length)throw Error('Unbalanced conditional template');
   const start=stack.pop();
   if(start.remove&&!stack.some(x=>x.remove))spans.push([start.index,tags.lastIndex]);
  }else if(!/\/>$/.test(match[0]))stack.push({index:match.index,remove:/\bvalue="\{\{showQD\}\}"/.test(match[0])});
 }
 if(stack.length)throw Error('Unclosed conditional template');
 for(const [start,end] of spans.sort((a,b)=>b[0]-a[0]))doc=doc.slice(0,root.index+start)+doc.slice(root.index+end);
 return doc;
}
for(const [name,original] of Object.entries(pages)){
 let doc=removeInternalEvidenceBlocks(original);
 const qd="const qd = new URLSearchParams(location.search).get('qd') === '1';";
 const toggle="if (this.tpl.innerHTML.indexOf('showQD') >= 0) this._toggle(qd);";
 if(doc.split(qd).length!==2||doc.split(toggle).length!==2)throw Error('Unexpected internal toggle source: '+name);
 doc=doc.replace(qd,'const qd = false;').replace(toggle,'');
 const methodStart=doc.indexOf('    _toggle(qd) {');
 const methodEnd=doc.indexOf('\n  };',methodStart);
 if(methodStart<0||methodEnd<0)throw Error('Unexpected internal toggle method: '+name);
 // Remove the complete last object method, including separator comma.
 const comma=doc.lastIndexOf(',',methodStart);
 if(comma<0||!/^\s*$/.test(doc.slice(comma+1,methodStart)))throw Error('Unexpected toggle separator: '+name);
 doc=doc.slice(0,comma)+doc.slice(methodEnd);
 const knownList=/var known=new Set\((\[[^\n]*?\])\);/;
 const list=knownList.exec(doc);
 if(!list)throw Error('Missing internal route list: '+name);
 const publicList=JSON.parse(list[1]).filter(x=>!internalPages.includes(x));
 doc=doc.replace(knownList,()=> 'var known=new Set('+JSON.stringify(publicList)+');');
 for(const target of internalPages)if(doc.includes(target))throw Error('Internal link remains: '+name+' -> '+target);
 if(doc.includes('Hiện căn cứ QĐ'))throw Error('Internal toggle remains: '+name);
 if(/^BacSi_HoSo_/.test(name)){
  const old='TTH HEALTHCARE · HỒ SƠ MINH HỌA';
  if(doc.split(old).length!==2)throw Error('Unexpected doctor label: '+name);
  doc=doc.replace(old,'TTH HEALTHCARE · HỒ SƠ MINH HỌA – ẢNH DO AI TẠO');
 }
 pages[name]=doc;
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

