import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {resolve} from 'node:path';
import {updateMedia} from './media-patch.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
const j=JSON.parse(await readFile(new URL('release.json',import.meta.url),'utf8'));
const out=resolve(process.argv[2]||'dist');
const opt=process.env.TTH_LOCAL_BASE;
const response=opt?null:await fetch(j.baseUrl,{signal:AbortSignal.timeout(75000)});
if(response&&!response.ok)throw new Error('Immutable base returned '+response.status);
const base=opt?await readFile(opt):Buffer.from(await response.arrayBuffer());
if(hash(base)!==j.baseSha256)throw new Error('Immutable base checksum mismatch');
const packed=Buffer.concat(await Promise.all(j.names.map(n=>readFile(new URL(n,import.meta.url)))));
if(hash(packed)!==j.compressedSha256)throw new Error('Release delta checksum mismatch');
const added=gunzipSync(packed);
const html=Buffer.concat(j.steps.map(([type,start,len])=>(type==='copy'?base:added).subarray(start,start+len)));
if(hash(html)!==j.sha256)throw new Error('Release HTML checksum mismatch');
const slot=Buffer.from('</body>');
const i=html.lastIndexOf(slot);
if(i<0||!html.includes(Buffer.from('.g-connect.home-final-scope>.g-width')))throw new Error('Connect block not found');
const output=Buffer.concat([html.subarray(0,i),Buffer.from("<style id=\"tth-connect-inner-padding\">html body section.g-connect.v5-connect.home-final-scope > div.g-width{padding-inline:clamp(18px,3vw,40px)!important}</style>"),html.subarray(i)]);
// The Group introduction is a mockup. Keep its labeled illustrative metrics visible.
function restoreMockupMetrics(input){
 const source=input.toString('utf8');
 const start=source.indexOf('<style id="tth-release-public-guard-css">');
 const script=source.indexOf('<script id="tth-release-public-guard-js">',start);
 const end=source.indexOf('</script>',script);
 if(start<0||script<0||end<0)throw new Error('Group homepage release guard missing');
 const block=source.slice(start,end);
 const css='html body #app#app .demo-home.home-final-scope,';
 const js='#app .demo-home.home-final-scope,';
 if(!block.includes(css)||!block.includes(js))throw new Error('Group homepage metrics guard changed');
 return Buffer.from(source.slice(0,start)+block.replace(css,'').replace(js,'')+source.slice(end),'utf8');
}
// Catalog rendering replaces body contents, so enter Group with its route-specific assets from a fresh document.
function fixGroupCatalogAndSpecialty(input){
 const source=input.toString('utf8');
 const entry="function openSite(id){render(id)}";
 const parts=source.split(entry);
 if(parts.length!==2||!source.includes('<style id="tth-specialty-directory">'))throw new Error('Group catalog or specialty layout marker changed');
 const withEntry=parts.join("function openSite(id){if(id==='group'&&active==='catalog'){const u=new URL(location.href);u.searchParams.set('site','group');u.searchParams.set('page','home');u.searchParams.set('lang',document.documentElement.lang==='en'?'en':'vi');u.hash='';location.assign(u.href);return}render(id)}");
 const end=withEntry.lastIndexOf('</body>');
 if(end<0)throw new Error('Missing Group body close');
 const style="<style id=\"tth-specialty-logo-sizing\">#app main[data-guxsys-route=\"field-specialty\"][data-specialty-review] .sp-card{grid-template-rows:136px minmax(0,1fr)}\n#app main[data-guxsys-route=\"field-specialty\"][data-specialty-review] .sp-logo{padding:10px 12px}\n#app main[data-guxsys-route=\"field-specialty\"][data-specialty-review] .sp-logo img{display:block;width:100%!important;max-width:290px!important;height:112px!important;max-height:none!important;object-fit:contain!important}\n#app main[data-guxsys-route=\"field-specialty\"][data-specialty-review] .sp-feature .sp-logo img{height:136px!important;max-width:320px!important}\n#app main[data-guxsys-route=\"field-specialty\"][data-specialty-review] :is(.sp-card,.sp-feature)>div:last-child{min-width:0;overflow-wrap:anywhere}\n#app main[data-guxsys-route=\"field-specialty\"][data-specialty-review] .sp-card .sp-link{display:flex;align-items:center;justify-content:center;align-self:stretch;text-align:center;min-height:44px;margin-top:auto;padding:4px 8px;border:1px solid #c7d8e9;border-radius:5px;background:#fff;text-decoration:none;box-sizing:border-box}\n#app main[data-guxsys-route=\"field-specialty\"][data-specialty-review] .sp-card .sp-link:is(:hover,:focus-visible){border-color:#11488f;text-decoration:underline}\n@media(max-width:490px){#app main[data-guxsys-route=\"field-specialty\"][data-specialty-review] .sp-card{grid-template-rows:122px minmax(0,1fr)}#app main[data-guxsys-route=\"field-specialty\"][data-specialty-review] .sp-logo img{height:100px!important}#app main[data-guxsys-route=\"field-specialty\"][data-specialty-review] .sp-feature .sp-logo img{height:111px!important}}\n</style>";
 return Buffer.from(withEntry.slice(0,end)+style+withEntry.slice(end),'utf8');
}
const finalHtml=fixGroupCatalogAndSpecialty(restoreMockupMetrics(await updateMedia(output)));
await mkdir(out,{recursive:true});
await writeFile(resolve(out,'index.html'),finalHtml);
console.log('TTH Group introduction',hash(finalHtml));
