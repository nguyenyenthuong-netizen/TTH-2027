import {createHash} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

/* Only the JSON PHOTOS map used by the catalog app is transformed. */
export async function externalizePhotos(html,out){
 const source=html.toString('utf8');
 const marker='const PHOTOS=';
 const start=source.indexOf(marker)+marker.length;
 const end=source.indexOf('};',start)+1;
 if(start<marker.length||end<=start||source.indexOf(marker,start)!==-1)throw Error('Cannot resolve unique inline photo registry');
 const photos=JSON.parse(source.slice(start,end));
 if(!photos||Array.isArray(photos)||Object.keys(photos).length<10)throw Error('Unexpected photo registry');
 const files=new Map();
 for(const [key,value] of Object.entries(photos)){
   if(typeof value!=='string')throw Error('Unexpected photo value: '+key);
   const m=/^data:image\/(webp|jpeg|png);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
   if(!m)continue; // Keep other formats (including vector logos) in their original representation.
   const ext=m[1]==='jpeg'?'jpg':m[1],bytes=Buffer.from(m[2],'base64');
   if(bytes.length<32||bytes.length>12_000_000||bytes.toString('base64')!==m[2])throw Error('Invalid encoded photo: '+key);
   const matches=ext==='webp'?bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP':
     ext==='jpg'?bytes.subarray(0,3).toString('hex')==='ffd8ff':bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a';
   if(!matches)throw Error('Invalid image signature: '+key);
   const name=createHash('sha256').update(bytes).digest('hex').slice(0,32)+'.'+ext;
   files.set(name,bytes);photos[key]='./hospital-media/inline/'+name;
 }
 if(!files.size)throw Error('No photos were externalized');
 const dir=resolve(out,'hospital-media/inline');
 await mkdir(dir,{recursive:true});
 await Promise.all([...files].map(([name,content])=>writeFile(resolve(dir,name),content)));
 const result=Buffer.from(source.slice(0,start)+JSON.stringify(photos)+source.slice(end));
 console.log('Catalog photo assets',files.size,'HTML was',html.length,'bytes; now',result.length,'bytes');
 return result;
}
