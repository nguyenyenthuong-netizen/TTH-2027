import {readFile} from 'node:fs/promises';
const marker='\nfor(const item of Object.values(DATA)){if(item.contact)';
export async function addThaiThuongHoangAesthetics(input){
 const [js,css]=await Promise.all(['tt-aesthetic-runtime.js','tt-aesthetic.css'].map(name=>readFile(new URL(name,import.meta.url),'utf8')));
 const s=Buffer.isBuffer(input)?input.toString('utf8'):String(input);
 if(s.split(marker).length!==2||s.split('</head>').length!==2||!s.includes('tth-verified-brand-data-css')||s.includes('id="tt-aesthetic-css"'))throw new Error('Unexpected Thai Thuong Hoang integration marker');
 return Buffer.from(s.replace(marker,()=> '\n'+js+marker).replace('</head>',()=>'<style id="tt-aesthetic-css">'+css+'</style></head>'),'utf8');
}
