import {readFile} from 'node:fs/promises';
export async function applyTtHomepageDesign(input){
 const names=['editorial-home.js','package-home-public.js','editorial.css','interaction.js','carousel.css','carousel.js','specialties-home-public.js','polish-home.js','polish.css','offers-home.js','package-decoration.css','tri-visit-data.js','tri-visit-controls.js','tri-visit-layout.css','specialist-home-visual.css','home-journey.js','home-journey.css','site-contact-consistency.js'];
 const [editorial,pkg,layout,tabs,slideCss,slider,specialties,polish,compact,offers,decoration,triData,triControls,triCss,homeVisual,journeyJS,journeyCSS,contactConsistency]=await Promise.all(names.map(n=>readFile(new URL(n,import.meta.url),'utf8')));
 let s=input.toString('utf8');
 const put=(k,v)=>{
  if(s.split(k).length!==2)throw Error('TTTH homepage marker changed: '+k.slice(0,105));
  s=s.replace(k,()=>v);
 };
 const keepManaged='g.matches(".rt-package-grid,.doctor-profile-grid,.np-roster-grid,.un-topics:has(>.tth-doctor-with-photo)")';
 const legacy='const n=cards.length,w=g.clientWidth;if(!w)continue;';
 const wide="for(const [g,cs]of groups){if(cs.length<2)continue;add(g,'tth-balanced-grid');";
 put(legacy,'if('+keepManaged+')continue;'+legacy);
 put(wide,wide.replace('if(cs.length<2)','if(cs.length<2||'+keepManaged+')'));
 const article='if(homeReading){(homeReading.querySelector(\'.wrap\')||homeReading).innerHTML=readMarkup;}';
 const slot='\nfor(const item of Object.values(DATA)){if(item.contact)';
 put(article,article+'\n'+editorial);
 put(slot,'\n'+pkg+'\n'+specialties+'\n'+polish+'\n'+offers+'\n'+triData+slot);
 put('</head>','<style id="tt-editorial-released">'+layout+slideCss+compact+decoration+triCss+'</style><style id="specialist-home-visual">'+homeVisual+'</style><style id="home-journey">'+journeyCSS+'</style></head>');
 put('</body>','<script id="tt-editorial-released-js">'+tabs+'\n'+slider+'\n'+triControls+'</script><script id="home-journey-js">'+journeyJS+'</script><script id="specialist-contact-consistency">'+contactConsistency+'</script></body>');
 return Buffer.from(s);
}
