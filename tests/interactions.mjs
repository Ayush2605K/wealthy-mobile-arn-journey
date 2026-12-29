// DOM interaction checks. This is not a browser layout or native-device test.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseHTML} from 'linkedom';
import {scenarios} from '../docs/previous/fixtures.mjs';
import {project} from '../docs/previous/model.mjs';
import {card} from '../docs/previous/view.mjs';

const {window,document}=parseHTML(readFileSync(new URL('../docs/previous/index.html',import.meta.url),'utf8'));
// Linkedom does not implement native select selection or browser navigation.
Object.defineProperty(window.HTMLSelectElement.prototype,'value',{
  get(){return this.querySelector('option[selected]')?.value||this.querySelector('option')?.value||'';},
  set(value){for(const option of this.querySelectorAll('option'))option.toggleAttribute('selected',option.value===value);}
});
Object.assign(globalThis,{window,document,location:{search:'?state=overview-error'}});
const opened=[];
window.open=(...args)=>opened.push(args);
await import('../docs/previous/app.mjs');
const $=id=>document.getElementById(id);
const click=element=>{
  assert.ok(element,'A requested action must be present');
  element.dispatchEvent(new window.Event('click',{bubbles:true}));
};
const choose=(id,value)=>{
  $(id).value=value;
  $(id).onchange({target:$(id)});
};
const close=()=>{if(!$('overlay').hidden)click($('close-sheet'));};
const healthy=element=>{
  assert.doesNotMatch(element.textContent,/undefined|NaN|\[object Object\]/);
  for(const anchor of element.querySelectorAll('a[href]')){
    assert.match(anchor.getAttribute('href'),/^(https:\/\/|tel:\+\d+|mailto:[^\s@]+@[^\s@]+$)/);
  }
};
const destinations=new Set([
  'https://cert.nism.ac.in/',
  'https://academy.wealthy.in/course/nism-series-va',
  'https://app.buildwealth.in/create-proposal',
  'https://app.buildwealth.in/'
]);
// A first-load API error cannot invent a previously loaded journey.
click($('journey').querySelector('[data-action="retry"]'));
assert.equal($('scenario').value,'overview-error');
assert.ok($('journey').textContent.includes('Information unavailable'));
let combinations=0,actions=0;
const connections=[...$('connection').options].map(o=>o.value);
const educationModes=[...$('education').options].map(o=>o.value);
const teamModes=[...$('team').options].map(o=>o.value);

for(const [id,scenario] of Object.entries(scenarios)){
  choose('scenario',id);
  if(scenario.loading||scenario.http===404||!scenario.overview||!Object.keys(scenario.overview).length){
    healthy($('journey'));
    if(scenario.http===404)assert.equal($('journey').querySelector('[data-action]'),null);
    else{
      click($('journey').querySelector('[data-action="retry"]'));
      assert.doesNotMatch($('journey').textContent,/Information unavailable|Loading your progress/);
    }
    continue;
  }
  const expected=project(scenario.overview);
  for(const connection of connections)for(const education of educationModes)for(const team of teamModes){
    close();
    $('connection').value=connection;$('education').value=education;choose('team',team);
    combinations++;
    healthy($('journey'));
    assert.ok($('journey').textContent.includes(expected.badge),id);
    for(const label of ['Best mock score','Latest mock','Practice sets','Practice accuracy','NISM Series V-A course']){
      assert.ok($('journey').textContent.includes(label),`${id}: ${label} is in Home`);
    }
    assert.equal(Boolean($('journey').querySelector('.connection')),connection!=='ok');
    assert.equal($('journey').querySelectorAll('.rm-direct a').length,['empty','502'].includes(team)?0:team==='partial'?1:2);
    assert.equal($('journey').querySelectorAll('.open-progress').length,expected.step>=0?1:0);
    if(education==='404')assert.equal($('journey').querySelectorAll('[data-action="academy"],[data-action="course"]').length,0);
    const homeActions=[...new Set([...$('journey').querySelectorAll('[data-action]')].map(e=>e.dataset.action))];
    for(const action of homeActions){
      // Reset the access mode after exercising a simulated successful retry.
      if($('education').value!==education)choose('education',education);
      const before=$('journey').innerHTML;
      const openedBefore=opened.length;
      click($('journey').querySelector(`[data-action="${action}"]`));
      actions++;
      if(!$('overlay').hidden){
        assert.ok($('sheet-title').textContent.trim());
        assert.equal($('home-frame').inert,true);
        assert.equal(document.querySelector('.studio').inert,true);
        assert.equal($('journey').innerHTML,before,'Opening details preserves the Home content');
        healthy($('sheet-body'));
        const seen=new Set();
        for(let depth=0;depth<4&&!$('overlay').hidden;depth++){
          const footer=$('sheet-footer').querySelector('[data-action]');
          if(!footer)break;
          const key=`${$('sheet-title').textContent}:${footer.dataset.action}:${$('education').value}`;
          assert.ok(!seen.has(key),`${id}: ${action} repeats an unchanged error screen`);
          seen.add(key);
          const count=opened.length;
          click(footer);actions++;
          healthy($('sheet-body'));
          if(opened.length>count)break;
        }
        close();
        assert.equal($('home-frame').inert,false);
        assert.equal(document.querySelector('.studio').inert,false);
      }else assert.ok(opened.length>openedBefore,`${id}: ${action} must open a sheet or destination`);
    }
  }
}

for(const [url,target,features] of opened){
  assert.ok(destinations.has(url),url);
  assert.equal(target,'_blank');assert.equal(features,'noopener,noreferrer');
}

// A load failure must not move a completed journey back to profile setup.
choose('scenario','arn-attached');
choose('scenario','overview-error');
click($('journey').querySelector('[data-action="retry"]'));
assert.equal($('scenario').value,'arn-attached');
assert.ok($('journey').textContent.includes('Create Proposal'));
choose('scenario','exam-rescheduled');
choose('scenario','empty-response');
click($('journey').querySelector('[data-action="retry"]'));
assert.equal($('scenario').value,'exam-rescheduled');

// All supplied facts must be available in the current-stage sheet.
for(const [id,scenario] of Object.entries(scenarios)){
  choose('scenario',id);
  const details=$('journey').querySelector('[data-action="details"]');
  if(!details)continue;
  click(details);
  for(const [label,value] of project(scenario.overview).fields){
    assert.ok($('sheet-body').textContent.includes(label),`${id}: ${label}`);
    assert.ok($('sheet-body').textContent.includes(String(value)),`${id}: ${value}`);
  }
  close();
}

// Long feedback is shortened only when the complete text has an accessible action.
const originalFeedback=scenarios['profile-disapproved'].overview.profile.feedback;
const feedback='Please upload a clearer image. '.repeat(40);
scenarios['profile-disapproved'].overview.profile.feedback=feedback;
choose('scenario','profile-disapproved');
assert.ok($('journey').textContent.includes('Read full feedback'));
click($('journey').querySelector('[data-action="details"]'));
assert.ok($('sheet-body').textContent.includes(feedback));
close();scenarios['profile-disapproved'].overview.profile.feedback=originalFeedback;

// Incomplete bookings still expose the attempt and explain the missing date.
const incomplete=card(project(scenarios['exam-booked-no-details'].overview));
assert.ok(incomplete.includes('Date unavailable'));
assert.ok(incomplete.includes('Attempt 1'));

// Preview controls are not left covering the Home screen after changing states.
$('options').open=true;choose('scenario','profile-approved');assert.equal($('options').open,false);
click($('journey').querySelector('[data-action="details"]'));
const escape=new window.Event('keydown',{bubbles:true});escape.key='Escape';document.dispatchEvent(escape);
assert.equal($('overlay').hidden,true);assert.equal($('home-frame').inert,false);
click($('journey').querySelector('[data-action="progress"]'));
click(document.querySelector('[data-dismiss]'));
assert.equal($('overlay').hidden,true);
console.log(`37 scenarios; ${combinations} connection/access/support combinations; ${actions} action invocations passed.`);
console.log('Includes sheet open/close, unchanged Home, data coverage, URI handlers, recovery flows and full feedback.');
console.log('Does not verify rendered geometry, native phone/mail apps or authenticated external flows.');
