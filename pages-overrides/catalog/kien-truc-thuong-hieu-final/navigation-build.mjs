import {readFileSync} from 'node:fs';
export function assertStableRouting(data,registry){for(const [site,types] of Object.entries(registry))for(const [type,records]of Object.entries(types))for(const [i,expected]of records.entries()){const actual=data[site]?.[type]?.[i];if(!actual||(actual.id||actual.route||actual.name)!==expected.id||actual.name!==expected.name)throw Error('Stable navigation identity changed: '+site+'/'+type+'/'+i+'; migrate the route registry and profile together');}}
// Full directories use wrapping rows. Home previews retain their carousel.
function prepareBachDirectories(sites) {
  const layouts = {services: 'nb-specialties', news: 'hn-grid'};
  sites.bach.body = sites.bach.body.replace(/(<template id="tpl-([^"]+)">)([\s\S]*?)(<\/template>)/g,
    (template, open, route, body, close) => {
      const grid = layouts[route];
      if (!grid) return template;
      const classes = new RegExp('(class="[^"]*\\b' + grid + '\\b[^"]*)(")');
      if (!classes.test(body)) throw Error('Missing Nguyên Bách directory: ' + route);
      return open + body.replace(classes, '$1 tth-directory-grid$2') + close;
    });
}

export function prepareDirectoryLayout(html) {
  const swipe = "if(n>4||(g.matches('.qc103-required-media')&&innerWidth<=650&&n>1))";
  const balance = "g.matches('.pkg-final-grid,.hn-grid,.hc-program-grid')";
  if (html.split(swipe).length !== 2 || html.split(balance).length !== 2) {
    throw Error('Legacy card layout rules changed');
  }
  return html.replace(swipe,
    "if(!g.matches('.tth-directory-grid')&&(n>4||(g.matches('.qc103-required-media')&&innerWidth<=650&&n>1)))")
    .replace(balance, "g.matches('.pkg-final-grid,.hn-grid,.hc-program-grid,.tth-directory-grid')")
    .replace('</head>', `<style id="tth-directory-layout">
html body.portal-site #app :is(.nb-specialties,.hn-grid).tth-directory-grid {
  display:grid!important;
  grid-template-columns:repeat(auto-fill,minmax(min(100%, 16rem),1fr))!important;
  grid-auto-flow:row!important;
  grid-auto-columns:auto!important;
  gap:18px!important;
  overflow:visible!important;
}
html body.portal-site #app :is(.nb-specialties,.hn-grid).tth-directory-grid > :is(article,a) {
  grid-column:auto!important;
  min-width:0!important;
}
html body.portal-site #app .hn-grid.tth-directory-grid > .hn-card[hidden] {
  display:none!important;
}
html body.portal-site #app :is(.nb-specialties,.hn-grid).tth-directory-grid > :is(article,a) > figure {
  aspect-ratio:auto!important;
  width:100%!important;
  margin:0!important;
}
html body.portal-site #app :is(.nb-specialties,.hn-grid).tth-directory-grid > :is(article,a) > figure > img {
  width:100%!important;
  aspect-ratio:16/10!important;
  height:auto!important;
  object-fit:cover;
}
</style></head>`);
}

// Register newly added service records in both content and legacy route titles.
// Existing templates, photographs, styles and brand hierarchy remain byte-identical.
export function prepareNavigationContent(html) {
  const dataMarker='const DATA=', dataStart=html.indexOf(dataMarker)+dataMarker.length;
  const dataEnd=html.indexOf(';\nfor(const item',dataStart);
  const marker='const NORMALIZED=', start=html.indexOf(marker)+marker.length;
  const end=html.indexOf(';\n',start);
  if(dataStart<dataMarker.length||dataEnd<0||start<marker.length||end<0)throw Error('Navigation source markers changed');
  const sites=JSON.parse(html.slice(dataStart,dataEnd));
  prepareBachDirectories(sites);
  const normalized=JSON.parse(html.slice(start,end));
  const registry=JSON.parse(readFileSync(new URL('./navigation-registry.json',import.meta.url),'utf8'));
  assertStableRouting(normalized,registry);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const specialties=['Tai Mũi Họng','Mắt','Răng Hàm Mặt','Y học cổ truyền','Thẩm mỹ'];
  const visualSource=['tri','chau','thao','phuc','tam'];
  sites.group.body=sites.group.body.replace(/(<template id="tpl-([^"]+)">)([\s\S]*?)(<\/template>)/g,(all,open,page,body,close)=>open+body.replace(/<h([1-4])([^>]*)>([\s\S]*?)<\/h\1>/g,(tag,level,attrs,text)=>{if(attrs.includes('data-nav-object-id'))return tag;const slug=text.replace(/<[^>]*>/g,' ').replace(/&amp;/g,'and').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,Math.max(1,94-page.length));if(!slug)return tag;return '<h'+level+attrs+' data-nav-object-id="'+page+'--'+slug+'">'+text+'</h'+level+'>';})+close);
  const additions=[];
  for(const [site,d]of Object.entries(normalized))for(const [index,r]of d.services.entries()){
    const route='med-service-'+index;
    if(sites[site].body.includes('id="tpl-'+route+'"'))continue;
    const facilities=r.facilities.map(i=>({i,f:d.facilities[i]}));
    if(!r.name||facilities.some(x=>!x.f)||!r.spec.length)throw Error('Incomplete service route: '+site+'/'+route);
    const figure=/<template id="tpl-med-service-0">[\s\S]*?(<figure>[\s\S]*?<\/figure>)/.exec(sites[visualSource[r.spec[0]]]?.body||'')?.[1]||'';
    const photo=figure.replace(/alt="[^"]*"/,`alt="${esc(r.name)} – hình ảnh minh họa"`);
    const units=facilities.map(({i,f})=>`<a href="#${esc(f.route||'med-facility-'+i)}">${esc(f.name)}</a>`).join(' · ');
    const body=`<div class="med-wrap"><div class="med-disclaimer">Thông tin minh họa; không phải hồ sơ hoặc dịch vụ đã được xác nhận.</div><div class="med-lead"><div><span class="med-kicker">Chăm sóc chuyên sâu</span><h2>${esc(r.name)}</h2><p>Thông tin dịch vụ theo phạm vi chuyên khoa và cơ sở trong danh mục minh họa.</p><a class="med-button" href="#med-book" onclick="demoAppointment('service',${index});return false">Đặt lịch khám</a></div>${photo}</div><table class="med-table"><tr><th>Dịch vụ</th><td>${esc(r.name)}</td></tr><tr><th>Chuyên khoa</th><td>${r.spec.map(i=>esc(specialties[i])).join(' · ')}</td></tr><tr><th>Đơn vị thực hiện</th><td>${units} (minh họa)</td></tr></table><div class="med-links"><a href="#treatment">Danh mục dịch vụ</a><a href="#facilities">Cơ sở</a></div></div>`;
    sites[site].body+=`<template id="tpl-${route}">${body}</template>`;
    additions.push({site,route,title:r.name});
  }
  let output=html.slice(0,dataStart)+JSON.stringify(sites).replaceAll('</script','<\\/script')+html.slice(dataEnd);
  for(const {site,route,title}of additions){
    const prefix=`const ID="${site}",TITLE={`;
    if(output.split(prefix).length!==2)throw Error('Route-title registration is not unique: '+site);
    output=output.replace(prefix,prefix+JSON.stringify(route)+':'+JSON.stringify(title)+',');
  }
  console.log('Registered normalized service routes: '+additions.map(x=>x.site+'/'+x.route).join(', '));
  return output;
}

export function prepareUtilityLayout(html) {
  const replacements = [
    // Preserve the existing functions for the home, forms and out-of-scope routes.
    ["const side=document.querySelector('.pagebody .side');if(!side)return;const route=currentHash.slice(1)||'home';",
      "const route=currentHash.slice(1)||'home';if(window.TTHNavigation?.ownsUtility(active,route))return;const side=document.querySelector('.pagebody .side');if(!side)return;"],
    ["function v19Side(k){const side=", "function v19Side(k){if(window.TTHNavigation?.ownsUtility(active,k)){v19Active(k);return}const side="],
    ["if(side){side.classList.add('v19-esg-sidebar');", "if(side&&!window.TTHNavigation?.ownsUtility(active,'sustainability')){side.classList.add('v19-esg-sidebar');"],
    ["if(!group){old?.remove();return}const key=active+route", "if(!group||window.TTHNavigation?.ownsUtility(active,route.slice(1))){old?.remove();return}const key=active+route"],
    ["if(/^#health-article-/.test(currentHash)&&!n){", "if(/^#health-article-/.test(currentHash)&&!n&&!window.TTHNavigation?.ownsUtility(active,currentHash.slice(1))){"],
    // The contextual rail owns its grid. Shared design rules for the content still apply.
    ['#app .qc121-pagebody{display:grid', '#app .qc121-pagebody:not([data-tth-rail-layout]){display:grid'],
    ['#app .qc121-pagebody{grid-template-columns:', '#app .qc121-pagebody:not([data-tth-rail-layout]){grid-template-columns:']
  ];
  for (const [before, after] of replacements) {
    if (html.split(before).length !== 2) throw Error('Unexpected legacy utility markup: ' + before);
    html = html.replace(before, after);
  }
  return html;
}

export function prepareMenuAndFilters(html) {
  const replacements = [
    // Rebuilt menu items must use the original label even if a render has already translated it.
    ['const tthTextState=new WeakMap(),tthAttrState=new WeakMap();',
      `const tthTextState=new WeakMap(),tthAttrState=new WeakMap();
function tthOriginalText(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let text = '';
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const state = tthTextState.get(node);
    text += state?.last === node.nodeValue ? state.source : node.nodeValue;
  }
  return text;
}
Object.assign(clinicalDictionary, {'Mở danh mục con': 'Open submenu'});`],
    ['const label=s.textContent.trim(),root=', 'const label=tthOriginalText(s).trim(),root='],
    ['const label=(prior?.textContent||s.textContent).trim()',
      'const label=tthOriginalText(prior||s).trim()'],
    ["b.setAttribute('aria-label',en?'Open submenu':'Mở danh mục con');",
      "b.setAttribute('aria-label',!multilingualKeys.has(id)&&en?'Open submenu':'Mở danh mục con');"],
    ['if((m=t.match(/^Trang chủ',
      "if(t.startsWith('Mở danh mục '))return 'Open menu: '+tthTranslate(t.slice('Mở danh mục '.length));\nif((m=t.match(/^Trang chủ"],
  ];
  for (const [before, after] of replacements) {
    if (html.split(before).length !== 2) throw Error('Unexpected menu or filter markup: ' + before);
    html = html.replace(before, after);
  }
  // Leave cards marked hidden by the category filter out of each legacy layout.
  const healthCardLayouts = [
    '.tth-balanced-card',
    '#app .qc-photo-grid>.qc-photo-card',
    'html body.portal-site #app .hn-grid>[data-qc92-curated="1"]',
    'html body.portal-site:not(:has(.g-footer)) #app .qc103-required-media>*',
    '#app .hn-card.editorial-text-only:has(.tth-topic-art)',
  ];
  for (const selector of healthCardLayouts) {
    const original = selector + '{';
    if (html.split(original).length !== 2) throw Error('Unexpected health-card layout: ' + selector);
    html = html.replace(original, selector + ':where(:not(.hn-card[hidden])){');
  }
  return html;
}

export function prepareElderSupportDialog(html) {
  const intro = 'Chọn thông tin bạn muốn tìm hiểu về Viện dưỡng lão Thái Thượng Hoàng.';
  const choices = '<a href="#care">Dịch vụ chăm sóc</a><a href="#rooms">Phòng ở và tiện ích</a><a href="#fees">Chi phí</a><a href="#contact">Tư vấn và tham quan</a>';
  const replacements = [
    ["Object.assign(clinicalDictionary, {'Mở danh mục con': 'Open submenu'});",
      `Object.assign(clinicalDictionary, {
  'Mở danh mục con': 'Open submenu',
  '${intro}': 'Choose the information you would like to explore about Thai Thuong Hoang Nursing Home.',
});`],
    ['<h2>${zalo?', '<h2 id="elder-support-title">${zalo?'],
    ["dialog.id='elder-support-dialog';document.body.append(dialog)",
      "dialog.id='elder-support-dialog';dialog.setAttribute('aria-labelledby','elder-support-title');document.body.append(dialog)"],
    ['aria-label="Đóng">Đóng ×</button></form><h2 id="elder-support-title">',
      'aria-label="Đóng">Đóng <span aria-hidden="true">×</span></button></form><h2 id="elder-support-title">'],
    [`<div class="med-links">${choices}</div>`,
      `<div class="med-links tth-assist-grid" data-tth-assist-grid="1">${choices.replaceAll('<a ', '<a class="tth-assist-choice" ')}</div>`],
    ["dialog.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>dialog.close()));dialog.showModal()",
      "dialog.classList.toggle('tth-assist-panel',!zalo);dialog.showModal();clinicalApply()"],
  ];
  for (const [before, after] of replacements) {
    if (html.split(before).length !== 2) throw Error('Unexpected elder support dialog markup: ' + before);
    html = html.replace(before, after);
  }
  return html;
}
