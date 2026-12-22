import {readFile} from 'node:fs/promises';
export async function applyTtHomepageDesign(input){
 const names=['editorial-home.js','package-home-public.js','editorial.css','interaction.js','carousel.css','carousel.js','specialties-home-public.js','polish-home.js','polish.css','offers-home.js','package-decoration.css','tri-visit-data.js','tri-visit-controls.js','tri-visit-layout.css','specialist-home-visual.css','home-journey.js','home-journey.css','site-contact-consistency.js','home-one-row.js','home-one-row.css','specialty-programme-destinations.js','specialty-programme-destinations.css','health-programmes.js','catalog-audit-20261222.js','capacity-about-20261222.js','tth-masthead.js','tth-masthead.css','specialty-service-catalogue.js','specialty-service-catalogue.css','specialty-service-catalogue-runtime.js'];
 const [editorial,pkg,layout,tabs,slideCss,slider,specialties,polish,compact,offers,decoration,triData,triControls,triCss,homeVisual,journeyJS,journeyCSS,contactConsistency,oneRowJS,oneRowCSS,programmeJS,programmeCSS,healthProgrammeJS,catalogAuditJS,capacityAboutJS,mastheadJS,mastheadCSS,serviceCatalogueJS,serviceCatalogueCSS,serviceCatalogueRuntime]=await Promise.all(names.map(n=>readFile(new URL(n,import.meta.url),'utf8')));
 let s=input.toString('utf8');
 const put=(k,v)=>{
  if(s.split(k).length!==2)throw Error('TTTH homepage marker changed: '+k.slice(0,105));
  s=s.replace(k,()=>v);
 };
 // Snapshot the source demo events before public-verified offer normalization.
 const snapshotMarker=";\n((sites)=>{\nconst np='https://www.benhvienyhctnguyenphuc.vn'";
 put(snapshotMarker,snapshotMarker.replace(";", ";\nwindow.tthHealthProgrammeSource=Object.fromEntries(Object.entries(DATA).filter(([k])=>['bach','tri','chau','thao','phuc','tam','tth'].includes(k)).map(([k,v])=>[k,v.body]));"));
 const keepManaged='g.matches(".rt-package-grid,.doctor-profile-grid,.np-roster-grid,.un-topics:has(>.tth-doctor-with-photo)")';
 const legacy='const n=cards.length,w=g.clientWidth;if(!w)continue;';
 const wide="for(const [g,cs]of groups){if(cs.length<2)continue;add(g,'tth-balanced-grid');";
 put(legacy,'if('+keepManaged+')continue;'+legacy);
 put(wide,wide.replace('if(cs.length<2)','if(cs.length<2||'+keepManaged+')'));
 const article='if(homeReading){(homeReading.querySelector(\'.wrap\')||homeReading).innerHTML=readMarkup;}';
 const slot='\nfor(const item of Object.values(DATA)){if(item.contact)';
 put(article,article+'\n'+editorial);
 put(slot,'\n'+pkg+'\n'+specialties+'\n'+polish+'\n'+offers+'\n'+triData+'\n'+programmeJS+'\n'+healthProgrammeJS+'\n'+catalogAuditJS+'\n'+capacityAboutJS+'\n'+serviceCatalogueJS+slot);
 const mapSource='const data=MAPS[site];';
 put(mapSource,"const legacyProgram=r=>/^#med-program-[0-6]$/.test(r||'');const original=MAPS[site];const data=site==='tth'?{...original,groups:original.groups.filter(g=>!legacyProgram(g.route)).map(g=>({...g,children:g.children.filter(c=>!legacyProgram(c.route))})),extras:original.extras.filter(c=>!legacyProgram(c.route))}:original;");
 // The address already appears in the contact row above this map.
 const mapAddress = "p.append(node('p','',fixed?fixed:(en?";
 put(mapAddress,"if(site!=='tth')"+mapAddress);
 const oldProgrammeGate="<script id='tth-program-aliases'>(()=>{const u=new URL(location.href);const site=u.searchParams.get('site');if(!['bach','tri','chau','thao','phuc','tam','tth'].includes(site))return;const key=u.searchParams.get('page')||u.hash.slice(1);const match=/^med-program-([0-6])$/.exec(key);if(key==='med-program-register')u.searchParams.set('page','health-programs');else if(match&&(site!=='bach'||Number(match[1])<3))u.searchParams.set('page','health-event-'+match[1]);else return;u.hash='';history.replaceState(history.state,'',u.href)})();</script>";
 put('</head>',oldProgrammeGate+'<style id="tt-editorial-released">'+layout+slideCss+compact+decoration+triCss+'</style><style id="specialist-home-visual">'+homeVisual+'</style><style id="home-journey">'+journeyCSS+'</style><style id="tth-home-one-row-css">'+oneRowCSS+'</style><style id="specialty-programmes-css">'+programmeCSS+ '</style><style id="specialty-service-catalogue-css">'+serviceCatalogueCSS+'</style><style id="tth-approved-masthead-css">'+mastheadCSS+'\nhtml body.portal-site #app#app .tth-no-repeat-v4 .ttclarity-name{display:none!important}html body.portal-site #app#app .tth-no-repeat-v4 h1{margin:0!important;padding:0!important}html body.portal-site #app#app .tth-no-repeat-v4{gap:10px!important}</style></head>');
 put('</body>','<script id="tt-editorial-released-js">'+tabs+'\n'+slider+'\n'+triControls+'</script><script id="home-journey-js">'+journeyJS+'</script><script id="specialist-contact-consistency">'+contactConsistency+'</script><script id="tth-home-one-row-js">'+oneRowJS+'</script><script id="tth-approved-masthead-js">'+mastheadJS+'</script><script id="specialty-service-catalogue-runtime">'+serviceCatalogueRuntime+'</script></body>');
 return Buffer.from(s);
}
