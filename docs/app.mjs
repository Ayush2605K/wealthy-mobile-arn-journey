import {project,milestones} from './model.mjs';
import {scenarios,teamFixture} from './fixtures.mjs';
import {esc,pct,icon,button,initials,homeView,journeyView,welcomeSheet} from './ui.mjs?v=design-6';

const $=id=>document.getElementById(id);
const ids=Object.keys(scenarios);
const query=new URLSearchParams(location.search);
let current=scenarios[query.get('state')]?query.get('state'):'programme-started';
let route=location.hash.includes('arn-journey')?'journey':'home';
let state,response,lastFocus,toastTimer,lastLoadedScenario=null;
let homeScroll=0;
const devices={
 iphone14:['iPhone 14',390,844],
 'iphone-se':['iPhone SE',375,667],
 iphone16pro:['iPhone 16 Pro',402,874],
 'iphone-promax':['iPhone Pro Max',430,932],
 pixel:['Pixel',412,915],galaxy:['Galaxy',360,800],small:['Small phone',320,568]
};
$('scenario').innerHTML=ids.map(id=>`<option value="${id}">${esc(scenarios[id].label)}</option>`).join('');
function team(){return teamFixture($('team').value,response?.status);}
function relationshipManager(){return team().members.find(m=>m.role==='RELATIONSHIP_MANAGER')||null;}
function derive(){
 const sample=scenarios[current];
 response=sample.overview?structuredClone(sample.overview):sample.overview;
 if(response?.status)response.nism_connection={status:$('connection').value};
 state=project(response,{http:sample.http||200});
 if(state.step===6){state.action='proposal';state.cta='Create Proposal';state.next='You’re now ready to create client proposals.';}
 if(!sample.loading&&!state.unavailable&&!state.hidden)lastLoadedScenario=current;
}
function render({preserve=false}={}){
 const scroll=$('journey-scroll')?.scrollTop||0;
 const detailOpen=$('stage-details')?.open,learningOpen=$('learning-activity')?.open;
 derive();
 const options={rm:relationshipManager(),loading:scenarios[current].loading,education:$('education').value};
 $('page').innerHTML=route==='home'?homeView(state,options):journeyView(state,options);
 if(route==='home')$('home-scroll').scrollTop=homeScroll;
 if(preserve&&route==='journey'){
  if($('stage-details'))$('stage-details').open=detailOpen;
  if($('learning-activity'))$('learning-activity').open=learningOpen;
  if($('journey-scroll'))$('journey-scroll').scrollTop=scroll;
 }
 $('scenario-count').textContent=`${ids.indexOf(current)+1} / ${ids.length}`;
 $('phone').dataset.page=route;
 document.title=route==='journey'?'Your ARN journey — Wealthy':'Wealthy — Partner App';
}
function setRoute(next,{historyEntry=true}={}){
 if(route==='home')homeScroll=$('home-scroll')?.scrollTop||0;
 closeSheet();route=next;
 if(historyEntry)history.pushState({route},'',`${location.pathname}${location.search}${route==='journey'?'#arn-journey':'#home'}`);
 render();
}
function select(id,{welcome=true}={}){
 closeSheet();current=id;const sample=scenarios[current];
 closePreviewControls();
 $('scenario').value=id;$('connection').value=sample.connection||'ok';
 $('education').value=String(sample.education||200);$('team').value=sample.team||'available';
 $('options').open=false;homeScroll=0;render();
 if(welcome&&route==='home'&&!state.hidden)showWelcome();
}
function closePreviewControls(){
 document.body.classList.remove('preview-open');
 $('mobile-preview').textContent='Preview settings ⌄';
}
function fitDevice(){
 const [name,width,height]=devices[$('device-model').value]||devices.iphone14;
 const scale=window.innerWidth<=700?1:Math.max(.45,Math.min(1,(window.innerHeight-100)/(height+12)));
 document.documentElement.style.setProperty('--phone-width',`${width}px`);
 document.documentElement.style.setProperty('--phone-height',`${height}px`);
 document.documentElement.style.setProperty('--preview-scale',scale);
 $('phone').dataset.model=$('device-model').value;
 $('device-caption').textContent=`${name} · ${width} × ${height}${scale<1?' · Scaled to fit':''}`;
}
function showSheet(kind,body,footer=''){
 if($('overlay').hidden)lastFocus=document.activeElement;
 $('sheet').className=`sheet ${kind==='welcome'?'welcome-sheet':''}`;
 $('sheet').dataset.kind=kind;
 $('sheet-body').innerHTML=body;$('sheet-footer').innerHTML=footer;
 $('overlay').hidden=false;$('app-frame').inert=true;
 $('sheet-body').scrollTop=0;$('close-sheet').focus({preventScroll:true});
}
function closeSheet(){
 if($('overlay').hidden)return;
 $('overlay').hidden=true;$('app-frame').inert=false;
 if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
}
function showWelcome(){
 if(state.hidden)return;
 showSheet('welcome',welcomeSheet(state,{loading:scenarios[current].loading}),button('View Details','journey'));
}
function showMilestones(){
 const complete=state.step===6?7:Math.max(0,state.step);
 showSheet('milestones',`<h2 id="sheet-title">All journey steps</h2><p>Your seven registration milestones. Upcoming steps unlock as you progress.</p><section aria-labelledby="milestones-title"><div class="timeline-header"><h3 id="milestones-title">Your milestones</h3><span>${complete} of 7 completed</span></div><ol class="timeline" aria-label="ARN journey steps">${milestones.map((name,i)=>{const done=i<complete,current=i===state.step&&!done;return `<li class="${done?'done':current?'current':'upcoming'} ${done&&i<complete-1?'connected':''}"><button ${current?'data-action="close-sheet" aria-current="step"':'disabled'} aria-pressed="${current}"><span class="milestone-number">${i+1}</span><span class="milestone-label">${name}</span>${done?`<span class="milestone-check" aria-label="Completed">${icon('check')}</span>`:current?icon('right'):icon('lock')}</button></li>`}).join('')}</ol></section>`);
}
function showSupport(){
 const members=team().members;
 if(!members.length){showSheet('support',`<h2 id="sheet-title">Onboarding support</h2><p>Your RM’s contact details aren’t available right now. Wealthy support can help you get connected.</p><div class="contact-row">${icon('mail')}<span>partner.support@wealthy.in</span><a href="mailto:partner.support@wealthy.in">Email</a></div>`);return;}
 const rm=members.find(x=>x.role==='RELATIONSHIP_MANAGER')||members[0];
 showSheet('support',`<div class="support-head"><span class="rm-avatar">${esc(initials(rm.name))}</span><h2 id="sheet-title">${esc(rm.name)}</h2><p>Your relationship manager, to help with your advisor journey</p></div>${rm.phone?`<div class="contact-row">${icon('phone')}<span>${esc(rm.phone)}</span><a href="tel:${esc(rm.phone)}">Call</a></div>`:''}${rm.email?`<div class="contact-row">${icon('mail')}<span>${esc(rm.email)}</span><a href="mailto:${esc(rm.email)}">Email</a><button data-action="copy-email" aria-label="Copy RM email">${icon('copy')}</button></div>`:''}${rm.phone?`<div class="contact-row">${icon('chat')}<span>${esc(rm.phone)}</span><a href="https://wa.me/${rm.phone.replace(/\D/g,'')}" target="_blank" rel="noopener noreferrer">WhatsApp</a></div>`:''}${!rm.phone?'<div class="sheet-note"><p>A phone number isn’t available for this RM. You can contact them by email.</p></div>':''}${members.length>1?'<div class="sheet-note"><p>Your RM can also connect you with onboarding support.</p></div>':''}`);
}
function showConnection(){
 showSheet('connection',`<h2 id="sheet-title">${esc(state.warning.title)}</h2><p>${esc(state.warning.text)}</p>`,button('Connect with RM','support'));
}
function academy(){
 const mode=$('education').value;
 if(mode==='200'){openExternal('https://academy.wealthy.in/course/nism-series-va');return;}
 const errors={
 409:['Your course is being set up','Your learning access isn’t ready yet. Your RM can help with an update.','Connect with RM','support'],
 403:['Learning access unavailable','Connect with your RM to confirm your course access.','Connect with RM','support'],
 502:['Academy is temporarily unavailable','Your recorded learning progress is kept. Try opening Academy again.','Retry Academy','academy-retry'],
 401:['Sign in to continue','Open the Partner App and sign in again to access your learning.','Open Partner App','partner'],
 404:['Confirm your learning access','No active programme access was found. Your RM can help confirm your enrolment.','Connect with RM','support']
 };
 const [title,description,label,action]=errors[mode]||errors[502];
 showSheet('academy',`<h2 id="sheet-title">${title}</h2><p>${description}</p>`,button(label,action));
}
function retry(){
 if(lastLoadedScenario){select(lastLoadedScenario,{welcome:false});toast('Preview restored the last available journey.');}
 else if(scenarios[current].loading){select('profile-approved',{welcome:false});toast('Preview loaded sample journey data.');}
 else toast('The preview request is still unavailable. Choose another sample state to inspect a loaded journey.');
}
function openExternal(url){window.open(url,'_blank','noopener,noreferrer');}
function toast(text){clearTimeout(toastTimer);$('toast').textContent=text;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,3800);}
async function action(name){
 if(name==='home')setRoute('home');
 else if(name==='journey')setRoute('journey');
 else if(name==='close-sheet')closeSheet();
 else if(name==='milestones')showMilestones();
 else if(name==='learning'){
 const l=state.learning;
 showSheet('learning',`<h2 id="sheet-title">Learning activity</h2><p>NISM Series V-A · Sample records</p><dl class="learning-sheet-list">${[['Latest mock score',pct(l.latest)],['Latest mock date',l.latestDate],['Practice sets',l.practice??'—'],['Practice accuracy',pct(l.accuracy)]].map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`);
 }
 else if(name==='support')showSupport();
 else if(name==='connection')showConnection();
 else if(name==='academy')academy();
 else if(name==='academy-retry'){
  $('education').value='200';render({preserve:true});
  showSheet('academy',`<h2 id="sheet-title">Your learning is ready</h2><p>You can continue your course and mocks in Wealth Academy.</p>`,button('Open Wealth Academy','academy','primary','external'));
  toast('Preview: learning access restored.');
 }
 else if(name==='nism')openExternal('https://cert.nism.ac.in/');
 else if(name==='proposal')openExternal('https://app.buildwealth.in/create-proposal');
 else if(name==='partner')openExternal('https://app.buildwealth.in/');
 else if(name==='retry')retry();
 else if(name==='copy-email'){
  try{await navigator.clipboard.writeText(relationshipManager().email);toast('RM email copied.');}catch{toast('Copy isn’t available here. Use Email to contact your RM.');}
 }
 else if(name==='business-aum')toast('Showing sample total AUM.');
}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-action]');
 if(target){action(target.dataset.action);return;}
 const context=e.target.closest('[data-context]');
 if(context)toast(`${context.dataset.context} belongs to the Partner App. This preview focuses on the ARN journey.`);
});
document.addEventListener('keydown',e=>{
 if($('overlay').hidden)return;
 if(e.key==='Escape'){e.preventDefault();closeSheet();}
 if(e.key==='Tab'){
  const controls=[...$('sheet').querySelectorAll('button:not([disabled]),a[href],summary')];
  const first=controls[0],last=controls.at(-1);
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
 }
});
$('scenario').onchange=e=>select(e.target.value);
['connection','education','team'].forEach(id=>$(id).onchange=()=>{const wasWelcome=!$('overlay').hidden&&$('sheet').dataset.kind==='welcome';closeSheet();render({preserve:true});if(wasWelcome)showWelcome();});
$('device-model').onchange=fitDevice;
$('previous').onclick=()=>select(ids[(ids.indexOf(current)+ids.length-1)%ids.length]);
$('next').onclick=()=>select(ids[(ids.indexOf(current)+1)%ids.length]);
$('replay').onclick=()=>{closePreviewControls();setRoute('home');showWelcome();};
$('mobile-preview').onclick=()=>{const open=document.body.classList.toggle('preview-open');$('mobile-preview').textContent=open?'Close preview settings':'Preview settings ⌄';};
window.addEventListener('resize',fitDevice);
window.addEventListener('popstate',()=>setRoute(location.hash.includes('arn-journey')?'journey':'home',{historyEntry:false}));
if(devices[query.get('device')])$('device-model').value=query.get('device');
select(current);fitDevice();
