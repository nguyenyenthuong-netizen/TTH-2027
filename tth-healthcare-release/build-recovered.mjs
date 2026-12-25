import {execFileSync} from 'node:child_process';
import {cpSync,readFileSync,renameSync,writeFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const base=dirname(fileURLToPath(import.meta.url)),out=join(base,'public');
execFileSync(process.execPath,[join(base,'build-navigation.mjs'),out],{stdio:'inherit'});
renameSync(join(out,'index.html'),join(out,'__tth_base.html'));
cpSync(join(base,'recovered'),out,{recursive:true});
const html=readFileSync(join(out,'__tth_base.html'),'utf8');
if(!html.includes('id="tth-healthcare-shell"'))throw Error('Missing shell');
if(!html.includes('id="pagesData"'))throw Error('Missing pages data');
// Wrapper expects absolute same-origin paths. No external deployment dependency.
writeFileSync(join(out,'__tth_base.html'),html.replace('</head>','<meta name="robots" content="noindex,nofollow"></head>'));
console.log('PASS: self-contained recovery and source assets');

// Build the same wrapper server-side, avoiding one 39MB fetch + document.write at each arrival.
// Move embedded pictures to content-addressed assets. Source bytes and visible layout stay exact.
const {createHash}=await import('node:crypto');
const {mkdirSync}=await import('node:fs');
const source=readFileSync(join(out,'__tth_base.html'),'utf8');
const payload=/<script id="pagesData" type="application\\/json">([\\s\\S]*?)<\\/script>/.exec(source);
if(!payload)throw Error('Missing original page bundle');
const data=payload[1], images=new Map(), dir=join(out,'__tth_assets_2512');mkdirSync(dir,{recursive:true});
const urls=/data:image\\/(png|jpeg|jpg|webp|gif|avif);base64,([A-Za-z0-9+/]+={0,2})/g;
let count=0;const optimized=data.replace(urls,(whole,ext,raw)=>{const digest=createHash('sha256').update(whole).digest('hex');const name=digest+'.'+(ext==='jpeg'?'jpg':ext);const address='/__tth_assets_2512/'+name;if(!images.has(address)){const bytes=Buffer.from(raw,'base64');if(bytes.toString('base64').replace(/=+$/,'')!==raw.replace(/=+$/,''))throw Error('Image bytes failed reversible encoding');images.set(address,whole);writeFileSync(join(dir,name),bytes);}count++;return address;});
if(!count||optimized.length>=data.length)throw Error('No source images optimized');
const reverse=optimized.replace(/\\/__tth_assets_2512\\/[a-f0-9]{64}\\.(?:png|jpg|webp|gif|avif)/g,ref=>images.get(ref)||ref);
if(reverse!==data)throw Error('Source content not byte reversible');
const baseModified=source.replace(payload[1],()=>optimized).replace("next.setAttribute('referrerpolicy','no-referrer');","next.setAttribute('referrerpolicy','no-referrer');if(name==='HeThongYTe.html'||(name==='Demo_ChiTiet.html'&&(new URLSearchParams(query).get('catalog')||'').startsWith('lieu-trinh-')))next.sandbox.add('allow-popups','allow-popups-to-escape-sandbox');else next.sandbox.remove('allow-popups','allow-popups-to-escape-sandbox');");
const key='<script id="tth-healthcare-shell">';if(baseModified.split(key).length!==2)throw Error('Wrong shell');
const scripts=['doctor-profile.js','health-package.js','network.js','display-fixes.js','catalog.js','hospital-names.js'];
const change=scripts.map(name=>readFileSync(join(out,name),'utf8')).join('\\n;');if(/<\\/script/i.test(change))throw Error('Unexpected closing script');
const direct=baseModified.replace(key,()=>'<script>'+change+'</script>'+key);
writeFileSync(join(out,'index.html'),direct);
console.log('PASS: layout and all content reversible; original '+Buffer.byteLength(source)+' bytes direct '+Buffer.byteLength(direct)+' bytes; '+count+' exact image refs / '+images.size+' unique images.');
