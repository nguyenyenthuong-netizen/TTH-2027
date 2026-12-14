import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {articleExtras,renderEditorial,readingCSS,outputEditorial} from './editorial-render.mjs';
import {careMap,nextRead} from './care-map.mjs';
import {clinicalDirectory} from './taxonomy-data.mjs';
const taxRuntime=await readFile(new URL('taxonomy-runtime.txt',import.meta.url),'utf8');
const npRosterRuntime=await readFile(new URL('np-doctors-runtime.txt',import.meta.url),'utf8');
const npRosterCSS=await readFile(new URL('np-doctors.css',import.meta.url),'utf8');
const taxCSS=await readFile(new URL('taxonomy.css',import.meta.url),'utf8');
const taxScript=await readFile(new URL('taxonomy-client.js',import.meta.url),'utf8');
const careRuntime=await readFile(new URL('care-runtime.txt',import.meta.url),'utf8');
const script=await readFile(new URL('editorial-client.js',import.meta.url),'utf8');
const markup='<style id="tth-reading-style">'+readingCSS+'</style><script id="tth-editorial-preview-meta">'+script+'</script><style id="tth-taxonomy-css">'+taxCSS+npRosterCSS+'</style><script id="tth-taxonomy-menu">'+taxScript+'</script>';
export const addEditorialMarkup=s=>s.replace('</body>',markup+'</body>');
export function prepareEditorialCode(src){
 const a=src.match(/const detailedArticles=([\s\S]*?)\nconst safe=/);if(!a)throw Error('Missing original articles');
 const articles=runInNewContext('('+a[1].trim().replace(/;$/,'')+')',{}, {timeout:500});
 const patch=(x,y)=>{if(src.split(x).length!==2)throw Error('Unexpected article marker: '+x.slice(0,100));src=src.replace(x,()=>y)};
 patch('const detailedArticles='+a[1],'const detailedArticles='+JSON.stringify(articles)+';\nconst articleExtras='+JSON.stringify(articleExtras)+';\nconst careMap='+JSON.stringify(careMap)+';\nconst nextRead='+JSON.stringify(nextRead)+';\nconst clinicalDirectory='+JSON.stringify(clinicalDirectory)+';\nconst renderEditorial='+renderEditorial.toString()+';');
 patch('const label=', 'const escape=safe;\nconst label=');
 const hi="for(const [i,r] of art.entries())install('health-article-'+i,('<div class=\"med-wrap tth-verified-brand-local\"><div class=\"tth-local-story\">'+p(r[5],r[6])+image(r[0]+'.webp',r[3],r[4],true)+paragraphs(r[7])+note+visitCTA+'<p>'+link('#news','Về Kiến thức sức khỏe','Back to Health knowledge','textlink')+'</p></div></div>'),r[3],r[4]);";
 patch(hi,"const editorialHref=k=>k.startsWith('@')?asset(k.slice(1)):'#'+k;\n for(const [i,r] of art.entries())install('health-article-'+i,renderEditorial(id,i,detailedArticles,label,editorialHref,true),r[3],r[4]);\n (window.tthEditorialPreview??={})[id]=Object.fromEntries(art.map((r,i)=>{const x=articleExtras[id][i];return ['health-article-'+i,{slug:x.slug,title:[r[3],r[4]],image:r[0],meta:x.meta,alt:x.alt,citation:x.sources.map(v=>v[2]),hospital:[f.name,f.english]}]}));");
 patch("image(r[0]+'.webp',r[3],r[4])","image(r[0]+'-editorial.webp',articleExtras[id][i].alt[0],articleExtras[id][i].alt[1])");
 const registry=' (window.tthMigrationTitles??={})[id]=Object.fromEntries(titles);';
 patch(registry,npRosterRuntime+'\n'+careRuntime+'\n'+taxRuntime+'\n'+registry);
 return {runtime:src,articles};
}
export {outputEditorial};
