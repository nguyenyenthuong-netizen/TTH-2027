import vm from 'node:vm';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const elements=[],listeners={},timers=new Map();let timerId=0,clock=0;
class Element {
 constructor(tag='div'){this.tagName=tag;this.id='';this.attrs={};this.style={cssText:''};this.dataset={};this.classList={remove(){},toggle(){},contains(){return false}};this.contentWindow={messages:[],postMessage(m){this.messages.push(m)}};this.writes=0;this._srcdoc='';elements.push(this);}
 set srcdoc(value){this.writes++;this._srcdoc=value;}get srcdoc(){return this._srcdoc;}
 setAttribute(k,v){this.attrs[k]=v;}getAttribute(k){return this.attrs[k]??null;}removeAttribute(k){delete this.attrs[k];if(k==='style')this.style.cssText='';}
 remove(){this.removed=true;}append(){}replaceChildren(){}focus(){}
}
for(const id of ['frame','catalog','find','items','home','menu','pagesData','imagesData']){const e=new Element(id==='frame'?'iframe':'div');e.id=id;e.value='';}
const doc={getElementById:id=>elements.find(e=>e.id===id&&!e.removed),createElement:tag=>new Element(tag),body:{append(){}},documentElement:{dataset:{}}};
doc.getElementById('frame').title='Healthcare';doc.getElementById('frame').setAttribute('sandbox','allow-scripts allow-forms');
const template='<head><script>window.__TTH_NAV_CONFIG__={};window.__TTH_OFFLINE_ROUTE_QUERY__=window.__TTH_OFFLINE_ROUTE_QUERY__||"";</script></head><body><img src="../assets/img/a.png"></body>';
doc.getElementById('pagesData').textContent=JSON.stringify({'Main.html':template,'Doctors.html':template,'Services.html':template});doc.getElementById('imagesData').textContent=JSON.stringify({'a.png':'data:image/png;base64,AAAA'});
const history={state:null,pushes:0,replaceState(s){this.state=s;},pushState(s){this.state=s;this.pushes++;}};
const w={addEventListener(type,fn){(listeners[type]||=[]).push(fn)}};
const ctx={window:w,document:doc,history,location:{hash:'',href:'https://example.test/'},JSON,Map,Object,String,Number,performance:{now:()=>clock+=10},setTimeout(fn){const id=++timerId;timers.set(id,fn);return id;},clearTimeout:id=>timers.delete(id),CustomEvent:class{constructor(type,options){this.type=type;this.detail=options.detail}},dispatchEvent(){}};
vm.runInNewContext(readFileSync(new URL('../tth-healthcare-release/shell.js',import.meta.url),'utf8'),ctx);
let count=0;const check=(condition,message)=>{assert(condition,message);count++;};
const message=(frame,data)=>listeners.message.forEach(fn=>fn({source:frame.contentWindow,data}));
const ready=frame=>{const token=Number(/__TTH_SHELL_NAV_ID__=(\d+)/.exec(frame.srcdoc)[1]);message(frame,{type:'TTH_HC_READY',token,imagesReady:true,images:1,scroll:{x:0,y:0}});};
const first=doc.getElementById('frame'),next=doc.getElementById('tth-pending-frame');
check(first.writes===0,'Never clear/reload the visible frame to start a navigation');
check(!next.style.cssText.includes('visibility:hidden'),'Do not suspend staging frame rendering');
check(next.getAttribute('sandbox')==='allow-scripts allow-forms','Keep sandbox permissions unchanged');
ready(next);let active=doc.getElementById('frame');check(active===next&&first.removed,'Swap only after ready');check(history.pushes===0,'Initial/direct route replaces, not pushes, history');
message(active,{type:'TTH_HC_SCROLL',scroll:{x:0,y:720}});check(history.state.scroll.y===720,'Record actual active-page scroll');
message(active,{type:'TTH_WEBSITE_OFFLINE_NAV',target:'Doctors.html?lang=en'});const doctor=doc.getElementById('tth-pending-frame');check(doc.getElementById('frame')===active&&!active.removed,'Retain old page until destination readiness');check(active.writes===1,'Never assign new srcdoc to painted page');
message(active,{type:'TTH_WEBSITE_OFFLINE_NAV',target:'Doctors.html?lang=en'});check(doc.getElementById('tth-pending-frame')===doctor,'Coalesce duplicate clicks');
message(active,{type:'TTH_WEBSITE_OFFLINE_NAV',target:'Services.html'});const service=doc.getElementById('tth-pending-frame');check(doctor.removed&&service!==doctor,'Latest request cancels unfinished destination');
ready(doctor);check(doc.getElementById('frame')===active,'Stale readiness must not replace current page');ready(service);check(doc.getElementById('frame')===service&&history.pushes===1,'Only committed destination adds one history entry');
message(service,{type:'TTH_WEBSITE_OFFLINE_NAV',target:'Services.html'});check(!doc.getElementById('tth-pending-frame'),'Current route is a no-op, preserving state');
message(service,{type:'TTH_WEBSITE_OFFLINE_NAV',target:'TienIch_Hotline.html'});check(service.contentWindow.messages.at(-1).type==='TTH_WEBSITE_OPEN_HOTLINE','Hotline remains a modal, not a page reload');
message(service,{type:'TTH_WEBSITE_OFFLINE_NAV',target:'Doctors.html'});const blocked=doc.getElementById('tth-pending-frame');const fail=timers.get(timerId);fail();check(blocked.removed&&doc.getElementById('frame')===service&&!service.removed,'A failed destination never blanks the active page');
history.state={route:'Doctors.html',scroll:{x:0,y:480}};ctx.location.hash='#Doctors.html';listeners.popstate[0]();const back=doc.getElementById('tth-pending-frame');check(back.srcdoc.includes('"y":480'),'Back navigation restores saved scroll before reveal');ready(back);check(history.pushes===1,'Back does not push an extra history entry');
check(doc.documentElement.dataset.tthRoute==='Doctors.html','Direct, back, UI and title share the committed route');
const directListeners={},directWindow={addEventListener(type,fn){(directListeners[type]||=[]).push(fn)}};
vm.runInNewContext(readFileSync(new URL('../tth-healthcare-release/shell.js',import.meta.url),'utf8'),{...ctx,window:directWindow,location:{hash:'#TienIch_Hotline.html',href:'https://example.test/#TienIch_Hotline.html'}});
const hotlineHome=doc.getElementById('tth-pending-frame');check(!!hotlineHome,'Direct hotline URL prepares a page rather than leaving a blank iframe');
const hotlineToken=Number(/__TTH_SHELL_NAV_ID__=(\d+)/.exec(hotlineHome.srcdoc)[1]);directListeners.message[0]({source:hotlineHome.contentWindow,data:{type:'TTH_HC_READY',token:hotlineToken,imagesReady:true,scroll:{x:0,y:0}}});
check(hotlineHome.contentWindow.messages.at(-1).type==='TTH_WEBSITE_OPEN_HOTLINE','Direct hotline URL opens its modal after the underlying page is ready');
console.log(`PASS ${count} Healthcare shell lifecycle/history/regression assertions`);
