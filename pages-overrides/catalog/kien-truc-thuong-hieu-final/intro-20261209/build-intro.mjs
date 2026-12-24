import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {outputEditorial} from './editorial-render.mjs';
const base='https://tth-website-danh-nmjrekm3g-nguyenyenthuong-4297.vercel.app/';
const expected='70000ed4906df51f4d025683e04814427a76cb231d022c108b651a211f6265c2';
const sha=x=>createHash('sha256').update(x).digest('hex');
const get=async(path,digest)=>{const r=await fetch(new URL(path,base),{signal:AbortSignal.timeout(60000)});if(!r.ok)throw Error(path+' returned '+r.status);const b=Buffer.from(await r.arrayBuffer());if(sha(b)!==digest)throw Error('Immutable asset digest mismatch: '+path);return b;};
const source=await get('',expected),markup=source.toString('utf8');
const out=resolve(process.argv[2]||'dist');await mkdir(out,{recursive:true});
const manifest=JSON.parse(await readFile(new URL('public-asset-sha256.json',import.meta.url),'utf8'));
const items=Object.entries(manifest);let cursor=0;
await Promise.all(Array.from({length:12},async()=>{for(;;){const item=items[cursor++];if(!item)return;const [path,digest]=item;let b;try{b=await readFile(new URL('media/'+path,import.meta.url));if(sha(b)!==digest)b=undefined;}catch{}if(!b)b=await get('hospital-media/'+path,digest);const dest=resolve(out,'hospital-media',path);await mkdir(dirname(dest),{recursive:true});await writeFile(dest,b);}}));
function applyProgramPatch(markup,p){
 const once=(s,old,next,name)=>{if(s.split(old).length!==2)throw Error('Expected unique patch target '+name);return s.replace(old,()=>next);};
 for(const x of p.ops)markup=once(markup,x.old,x.new,x.name);
 const endBody=markup.lastIndexOf('</body>');if(endBody<0)throw Error('Missing body');markup=markup.slice(0,endBody)+'<style id="thh-program-offer-visual">'+p.css+'</style>'+markup.slice(endBody);
 const start=markup.indexOf('const DATA=')+11,end=markup.indexOf(';\nwindow.tthHealthProgrammeSource',start);const raw=markup.slice(start,end);const data=JSON.parse(raw);
 const original=data.tth.body;let body=original;
 for(const x of p.copy){const a=body.indexOf('id="tpl-'+x.route+'"'),b=body.indexOf('</template>',a);if(a<0||b<a)throw Error('Missing THH route '+x.route);body=body.slice(0,a)+once(body.slice(a,b),x.old,x.new,x.route)+body.slice(b);}
 const patched=once(raw,JSON.stringify(original),JSON.stringify(body),'THH template body');const checked=JSON.parse(patched);for(const k of Object.keys(data))if(k!=='tth'&&JSON.stringify(data[k])!==JSON.stringify(checked[k]))throw Error('Other brand changed '+k);
 return markup.slice(0,start)+patched+markup.slice(end);
}

const ops=JSON.parse(await readFile(new URL('thh-program-operations.json',import.meta.url),'utf8'));
const output=applyProgramPatch(markup,ops);
if(sha(Buffer.from(output))!=='0bc9fbd703144f189cef17e69ad5c59b86322759310bf78235979a6a9fdedd84')throw Error('THH grouped patch hash mismatch');
await writeFile(resolve(out,'index.html'),output);
const m=markup.match(/const detailedArticles=(.+?);\nconst articleExtras=/s);if(m)await outputEditorial(out,JSON.parse(m[1]));
await mkdir(resolve(out,'mau-goi-kham'),{recursive:true});
await writeFile(resolve(out,'mau-goi-kham','index.html'),'<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Gói khám</title><meta http-equiv="refresh" content="0;url=../?site=phuc&amp;page=med-packages&amp;lang=vi"><p><a href="../?site=phuc&amp;page=med-packages&amp;lang=vi">Xem thông tin gói khám</a></p></html>');
console.log('Verified exact public baseline and '+items.length+' original assets; verified THH programme/community/copy patch.');
