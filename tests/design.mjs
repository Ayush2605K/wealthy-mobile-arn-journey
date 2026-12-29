import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseHTML} from 'linkedom';
import {scenarios} from '../docs/fixtures.mjs';
import {project} from '../docs/model.mjs';
import {journeyView,pct} from '../docs/ui.mjs';
const {window,document}=parseHTML(readFileSync(new URL('../docs/index.html',import.meta.url),'utf8'));
Object.defineProperty(window.HTMLSelectElement.prototype,'value',{
 get(){return this.querySelector('option[selected]')?.value||this.querySelector('option')?.value||'';},
 set(v){for(const o of this.querySelectorAll('option'))o.toggleAttribute('selected',o.value===v);}
});
window.innerWidth=1440;window.innerHeight=1000;
const opened=[];window.open=(...args)=>opened.push(args);
Object.assign(globalThis,{window,document,location:{search:'',hash:'',pathname:'/'},history:{pushState(){}}});
await import('../docs/app.mjs');
const $=id=>document.getElementById(id);
const click=selector=>{const el=typeof selector==='string'?document.querySelector(selector):selector;assert.ok(el,selector);el.dispatchEvent(new window.Event('click',{bubbles:true}));};
const choose=(id,v)=>{$(id).value=v;$(id).onchange({target:$(id)});};
const close=()=>{if(!$('overlay').hidden)click('#close-sheet');};
assert.equal($('sheet').dataset.kind,'welcome');
assert.equal($('app-frame').inert,true);
assert.equal(document.querySelectorAll('.journey-dock').length,1);
assert.equal(document.querySelectorAll('.home-scroll .journey-banner').length,0);
click('#sheet-footer [data-action="journey"]');
assert.ok(document.querySelector('.journey-header'));
assert.equal($('overlay').hidden,true);
assert.equal($('app-frame').inert,false);
let variants=0;
for(const [id,sample] of Object.entries(scenarios)){
 choose('scenario',id);
 const expected=project(sample.overview,{http:sample.http||200});
 assert.doesNotMatch($('page').textContent,/undefined|NaN|\[object Object\]/,id);
 assert.doesNotMatch($('page').textContent,/Questions attempted|Learning time|Modules completed|Enrolment ID|Booking reference|Exam History/i,id);
 if(sample.loading||expected.hidden||expected.unavailable)continue;
 assert.ok($('page').textContent.includes(expected.badge),id);
 assert.equal(document.querySelectorAll('.learning-card').length,1,id);
 assert.equal(document.querySelectorAll('.academy-cta').length,1,id);
 const l=expected.learning;
 assert.equal(document.querySelector('.mock-stat strong').textContent,pct(l.best),id);
 assert.equal(document.querySelector('.mock-stat small').textContent,`${l.mocks??'—'} ${l.mocks===1?'mock':'mocks'} taken`,id);
 assert.equal(document.querySelector('.course-stat strong').firstChild.textContent,pct(l.progress),id);
 click('[data-action=learning]');
 const metrics=document.querySelectorAll('.learning-sheet-list dd');
 assert.deepEqual([...metrics].map(x=>x.textContent),[pct(l.latest),l.latestDate,String(l.practice??'—'),pct(l.accuracy)],id);
 close();
 for(const [key,value] of expected.fields){assert.ok($('page').textContent.includes(key),`${id} ${key}`);assert.ok($('page').textContent.includes(String(value)),`${id} ${value}`);}
 if(expected.feedback)assert.ok($('page').textContent.includes(expected.feedback));
 for(const connection of ['ok','invalid_credentials','temporarily_unavailable'])for(const education of ['200','409','403','502','401','404'])for(const team of ['available','partial','empty','502','specialist']){
  $('connection').value=connection;$('education').value=education;choose('team',team);variants++;
  assert.ok($('page').textContent.includes(expected.badge));
  assert.equal(Boolean(document.querySelector('.connection-alert')),connection!=='ok');
  const before=$('page').innerHTML;
  const action=document.querySelector('.stage-card>.primary').dataset.action;
  const opensBefore=opened.length;
  click('.stage-card>.primary');
  if(action==='support'){assert.equal($('sheet').dataset.kind,'support');assert.equal($('app-frame').inert,true);assert.equal($('page').innerHTML,before);close();}
  else assert.equal(opened.length,opensBefore+1);
  click('.academy-cta');
  if(education==='200')assert.equal(opened.at(-1)[0],'https://academy.wealthy.in/course/nism-series-va');
  else{
   assert.equal($('overlay').hidden,false);
   if(education==='404')assert.equal($('sheet').dataset.kind,'support');
   else{
    assert.equal($('sheet').dataset.kind,'academy');
    click('#sheet-footer [data-action]');
    if(education==='502'){assert.equal($('education').value,'200');click('#sheet-footer [data-action="academy"]');assert.equal(opened.at(-1)[0],'https://academy.wealthy.in/course/nism-series-va');}
    else if(education==='401')assert.equal(opened.at(-1)[0],'https://app.buildwealth.in/');
    else assert.equal($('sheet').dataset.kind,'support');
   }
   close();
  }
 }
 if(expected.step>=0){
  click('[data-action="milestones"]');assert.equal(document.querySelectorAll('.timeline li').length,7);close();
 }
}
choose('scenario','arn-attached');
assert.equal(document.querySelector('.stage-card>.primary').textContent,'Create Proposal');
choose('scenario','overview-error');click('#page [data-action="retry"]');
assert.equal($('scenario').value,'arn-attached');
choose('scenario','zero-mock');assert.equal(document.querySelector('.mock-stat strong').textContent,'0%');
choose('scenario','programme-started');click('[data-action="home"]');
assert.equal(document.querySelectorAll('.journey-dock').length,1);
click('.journey-dock');assert.ok(document.querySelector('.journey-header'));
click('#replay');assert.equal($('sheet').dataset.kind,'welcome');
close();assert.ok(document.querySelector('.home-layout'));assert.equal($('app-frame').inert,false);
document.body.classList.add('preview-open');
choose('scenario','programme-started');
assert.equal(document.body.classList.contains('preview-open'),false);
assert.equal($('sheet').dataset.kind,'welcome');
close();
choose('scenario','not-enrolled');assert.equal(document.querySelectorAll('.journey-dock').length,0);assert.equal($('overlay').hidden,true);
for(const device of [...$('device-model').options].map(x=>x.value)){choose('device-model',device);assert.equal($('phone').dataset.model,device);}
for(const [url,target,features] of opened){assert.ok(['https://cert.nism.ac.in/','https://academy.wealthy.in/course/nism-series-va','https://app.buildwealth.in/create-proposal','https://app.buildwealth.in/'].includes(url));assert.equal(target,'_blank');assert.equal(features,'noopener,noreferrer');}
console.log(`New mobile flow: 37 scenarios, ${variants} access/support combinations, 7 device presets passed.`);
console.log('Verified initial sheet → details / close → Home, persistent dock, merged learning, metrics, current exam fields, recovery and action handlers.');
