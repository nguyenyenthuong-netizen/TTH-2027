import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {articleExtras} from './editorial-extra.mjs';
import {careMap} from './care-map.mjs';
export {articleExtras};
export const readingCSS=`
.tth-reading-layout{--read-ink:#182b3e;--read-accent:var(--accent,#28466b);--read-line:#dae2ea;display:grid;grid-template-columns:minmax(0,760px) minmax(212px,270px);gap:clamp(22px,3vw,44px);align-items:start;min-width:0;justify-content:center}
.tth-reading-layout article{min-width:0!important;max-width:none!important;color:var(--read-ink);font-size:17px;line-height:1.68}
.tth-reading-layout article p{margin:0 0 15px}
.tth-reading-layout article h2{margin:27px 0 8px!important;line-height:1.25;font-size:clamp(21px,2vw,28px)}
.tth-reading-layout article .read-lead{font-size:clamp(17px,1.5vw,20px);line-height:1.55;margin-bottom:18px;color:#34485e}
.read-editorial-figure{margin:0 0 23px;overflow:hidden}.read-editorial-figure img{display:block;width:100%;height:auto;max-height:none;aspect-ratio:auto;object-fit:contain;background:#f2f5f8;border-radius:12px}
.read-editorial-figure figcaption{font-size:.85rem;margin-top:8px;color:#4c6177}
.read-section{scroll-margin-top:160px}.read-section h3{font-size:18px;line-height:1.35;margin:9px 0;color:var(--read-ink)}
.read-side{padding:16px 15px;border:1px solid var(--read-line);border-radius:12px;position:sticky;top:160px;min-width:0;background:#fff}
.read-side h2{font-size:19px;margin:0 0 8px;line-height:1.3}
.read-side :is(button,a){display:block;width:100%;padding:8px 4px;font:inherit;font-size:.93rem;line-height:1.4;border:0;border-bottom:1px solid var(--read-line);background:none;text-align:left;color:var(--read-ink);cursor:pointer;white-space:normal;overflow-wrap:anywhere}
.read-side :is(a,button):hover,.read-related a:hover{color:var(--read-accent);text-decoration:underline}
.read-side :is(a,button):focus-visible,.read-related a:focus-visible{outline:2px solid var(--read-accent);outline-offset:2px}
.read-related{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.read-care-card{padding:12px;border:1px solid var(--read-line);border-radius:9px;background:#f8fafc;min-width:0}
.read-care-card p{font-size:.92rem;margin:6px 0 0!important;line-height:1.45}
.read-care-card a{color:var(--read-accent);text-decoration:underline;text-underline-offset:3px;overflow-wrap:anywhere}
.read-care-label{font-size:.78rem;font-weight:750;color:#475b72}
.read-book-action{display:flex;align-items:center;flex-wrap:wrap;gap:6px 13px;margin:12px 0 17px}
.read-book-action>a{display:inline-flex;align-items:center;min-height:44px;padding:8px 13px;border-radius:7px;background:var(--read-accent,#28466b);color:#fff;text-decoration:none;font-weight:700;overflow-wrap:anywhere}
.read-book-action small{color:#405368;font-size:.84rem}
.read-book-summary dt{font-weight:700;margin-top:10px}.read-book-summary dd{margin:0}
@media(max-width:600px){.read-related{grid-template-columns:minmax(0,1fr)}}
.read-refs{line-height:1.55;display:grid;gap:7px}.read-refs a{text-decoration:underline;text-underline-offset:3px;color:var(--read-accent)}
.read-safety{font-size:.875rem;background:#f0f4f7;color:#405368;padding:11px 13px;border-radius:8px}
#app .pagebody:has(.tth-reading-layout){max-width:1120px!important;width:calc(100% - 32px)!important;margin-inline:auto!important;grid-template-columns:minmax(0,1fr)!important;column-gap:0!important}
#app .pagebody:has(.tth-reading-layout)>div{display:none!important}
#app:has(.tth-reading-layout) section.pagehead>div.wrap{max-width:1074px!important;margin-inline:auto!important;width:calc(100% - 32px)!important}
#app:has(.tth-reading-layout) .pagehead h1{max-width:26ch;line-height:1.14}
#app .tth-read-grid .tth-local-figure img{object-fit:contain}
@media(max-width:850px){.tth-reading-layout{display:block}.read-side{display:none}.tth-reading-layout article{font-size:16px;line-height:1.63}.read-editorial-figure img{max-height:none}.read-section{scroll-margin-top:163px}}
@media(prefers-reduced-motion:reduce){.tth-reading-layout *{scroll-behavior:auto!important}}
`;

const escape=x=>String(x??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
export function renderEditorial(id,i,articles,labels,href,bilingual=false) {
 const a=articles[id][i],x=articleExtras[id][i],h=(vi,en)=>labels(vi,en);
 const sections=[...a[7],...x.extra],qa=x.faq;
 const link=(url,v,e,extra='')=>'<a href="'+escape(url)+'"'+extra+'>'+h(v,e)+'</a>';
 const c=careMap[id][i];
 const item=(row,vi,en)=>row?'<div class="read-care-card"><span class="read-care-label">'+h(vi,en)+'</span><h3>'+link(href(row[0]),row[1],row[2])+'</h3>'+(row[3]?'<p>'+h(row[3],row[4])+'</p>':'')+'</div>':'';
 const bookName=c.doctor?h('Liên hệ đặt lịch với '+c.doctor[1],'Contact to book with '+c.doctor[2]):h('Liên hệ đặt lịch khám chuyên khoa','Contact the hospital for an appointment');
 const booking='<div class="read-book-action"><a href="'+escape(href(c.booking))+'">'+bookName+'</a><small>'+h('Gọi bệnh viện để xác nhận lịch; website không giữ chỗ.','Call the hospital to confirm. This website does not reserve appointments.')+'</small></div>';
 const related=item(c.service,'Dịch vụ','Service')+item(c.package,'Gói trị liệu','Rehabilitation package')+item(c.activity,'Lớp / Chương trình','Class / Programme')+item(c.reading,'Bài đọc tiếp','Further reading')+item(c.doctor,'Bác sĩ','Clinician');
 const aside=[c.service,c.reading,c.doctor].filter(Boolean).map(([k,v,e])=>link(href(k),v,e)).join('');
 const side=sections.map(([v,e],j)=>bilingual?'<button type="button" data-reading-section="read-part-'+j+'">'+h(v,e)+'</button>':link('#read-part-'+j,v,e)).join('');
 const image=href('@'+a[0]+'-editorial.webp');
 const main='<article class="tth-local-story" itemscope itemtype="https://schema.org/Article"><p class="read-lead">'+h(a[5],a[6])+'</p>'+booking+'<figure class="read-editorial-figure"><img src="'+escape(image)+'" alt="'+escape(bilingual?x.alt[0]:h(...x.alt))+'" '+(bilingual?'data-editorial-alt="'+escape(x.alt[1])+'" ':'')+'decoding="async"><figcaption>'+h('Ảnh minh họa từ tư liệu bệnh viện','Illustration from the hospital archive')+'</figcaption></figure>'+sections.map(([v,e,p,en],j)=>'<section class="read-section" id="read-part-'+j+'"><h2>'+h(v,e)+'</h2><p>'+h(p,en)+'</p></section>').join('')+'<section class="read-section" id="read-faq"><h2>'+h('Câu hỏi thường gặp','Frequently asked question')+'</h2><h3>'+h(qa[0],qa[1])+'</h3><p>'+h(qa[2],qa[3])+'</p></section><section class="read-section"><h2>'+h('Khám và đọc thêm','Care and further reading')+'</h2><div class="read-related">'+related+'</div>'+booking+'</section><section class="read-section"><h2>'+h('Tài liệu tham khảo','References')+'</h2><div class="read-refs">'+x.sources.map(([v,e,u])=>link(u,v,e,' target="_blank" rel="noopener noreferrer"')).join('')+'</div></section><p class="read-safety">'+h('Thông tin để tham khảo, không dùng thay chẩn đoán hay chỉ định điều trị.','For information only. This does not replace diagnosis or treatment advice.')+'</p><p>'+link(href('news'),'Về Kiến thức sức khỏe','Back to Health knowledge')+'</p></article>';
 return '<div class="tth-reading-layout">'+main+'<aside class="read-side" aria-label="Table of contents"><h2>'+h('Trong bài này','In this article')+'</h2>'+side+'<h2 style="margin-top:14px">'+h('Khám và đọc thêm','Care and further reading')+'</h2>'+aside+'</aside></div>';
}

export async function outputEditorial(out,articles){
 const names={phuc:['Bệnh viện Y học cổ truyền Nguyên Phúc','Nguyen Phuc Traditional Medicine Hospital'],tth:['Bệnh viện Răng hàm mặt và Phẫu thuật tạo hình thẩm mỹ Thái Thượng Hoàng','Thai Thuong Hoang Hospital of Dentistry, Maxillofacial and Aesthetic Plastic Surgery']};
 const records=[];
 for(const [id,rows] of Object.entries(articles))for(const [i,a] of rows.entries())for(const [l,lang] of ['vi','en'].entries()){
  const x=articleExtras[id][i],dir='bai-viet/'+lang+'/'+x.slug+'/', nav='../../../?site='+id+'&lang='+lang+'&page=';
  const h=(v,e)=>escape(l?e:v);
  const href=k=>{
   if(k[0]==='@')return '../../../hospital-media/'+k.slice(1);
   if(k.startsWith('health-article-'))return '../'+articleExtras[id][Number(k.slice(15))].slug+'/';
   return nav+k;
  };
  const title=a[3+l]+' | '+(id==='phuc'?'Nguyên Phúc':'Thái Thượng Hoàng');
  const schema={'@context':'https://schema.org','@type':'Article',headline:a[3+l],description:x.meta[l],image:href('@'+a[0]+'-editorial.webp'),inLanguage:lang,publisher:{'@type':'Hospital',name:names[id][l]},about:a[1+l],citation:x.sources.map(r=>r[2])};
  const theme=id==='phuc'?'#785500':'#5b3f8c';
  const html='<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>'+escape(title)+'</title><meta name="description" content="'+escape(x.meta[l])+'"><link rel="canonical" href="./"><link rel="alternate" hreflang="'+(l?'vi':'en')+'" href="../../'+(l?'vi':'en')+'/'+x.slug+'/"><meta property="og:type" content="article"><meta property="og:title" content="'+escape(title)+'"><meta property="og:description" content="'+escape(x.meta[l])+'"><meta property="og:image" content="'+href('@'+a[0]+'-editorial.webp')+'"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script><style>:root{--accent:'+theme+'}*{box-sizing:border-box}body{font-family:system-ui,Arial,sans-serif;color:#182b3e;margin:0}.editorial-wrap{max-width:1120px;width:calc(100% - 32px);margin:auto}.editorial-top{border-bottom:1px solid #dae2ea;padding:14px 0}.editorial-top a{color:var(--accent);font-weight:700}.editorial-header{background:#f7f5f9;padding:20px 0;margin-bottom:24px}.editorial-header h1{font-size:clamp(27px,4vw,45px);max-width:26ch;margin:10px 0;color:var(--accent)}.editorial-header a{color:#405368}a{color:var(--accent)}'+readingCSS+'</style></head><body><div class="editorial-top"><div class="editorial-wrap"><a href="'+escape(nav)+'home">'+escape(names[id][l])+'</a></div></div><header class="editorial-header"><div class="editorial-wrap"><a href="'+escape(nav)+'news">'+h('Kiến thức sức khỏe','Health knowledge')+'</a><h1 itemprop="headline">'+escape(a[3+l])+'</h1></div></header><main class="editorial-wrap">'+renderEditorial(id,i,articles,h,href,false)+'</main></body></html>';
  await mkdir(join(out,dir),{recursive:true});await writeFile(join(out,dir,'index.html'),html);
  records.push({site:id,lang,path:dir,title,description:x.meta[l],previewNoindex:true});
 }
 return records;
}
