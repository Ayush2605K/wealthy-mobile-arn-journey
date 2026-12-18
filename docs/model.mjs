// Read-only UI projection of the 9 December 2026 contract. No backend writes.
export const milestones=['Programme started','NISM profile created','NISM profile approved','NISM exam','Exam cleared','ARN application submitted','ARN attached'];
export const previewNow='2026-12-09T12:00:00+05:30';
export const dateKey=v=>v && Number.isFinite(Date.parse(v))?new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(v)):null;
export const displayDate=v=>v && Number.isFinite(Date.parse(v))?new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric'}).format(new Date(v)):'—';
const steps={added:0,nism_profile_created:1,nism_profile_approved:2,exam_scheduled:3,exam_failed:3,exam_cleared:4,arn_applied:5,arn_attached:6};
const state=(badge,title,description,next,cta,action='nism',tone='info')=>({badge,title,description,next,cta,action,tone,fields:[]});
export function learning(r){
 const m=r?.mock,p=r?.practice,c=r?.course;
 // Agreed fallback: Hydra omits zero scores; released, answered mocks count.
 const score=k=>Number.isFinite(m?.[k])?m[k]:m?.taken>0?0:null;
 return {progress:Number.isFinite(c?.progress_pct)?c.progress_pct:null,mocks:m?.taken??null,best:score('best_pct'),latest:score('last_pct'),latestDate:m?.last_at?displayDate(m.last_at):'—',practice:p?.taken??null,accuracy:Number.isFinite(p?.accuracy_pct)?p.accuracy_pct:null};
}
export function project(r,{http=200,now=previewNow}={}){
 if(http===404)return {hidden:true};
 if(http!==200||!r||typeof r!=='object'||!Object.keys(r).length)return {...state('Information unavailable','We couldn’t load your journey','Your progress has not been reset. Try again to load the latest information.','Retry, or contact your Wealthy team if this continues.','Try again','retry','waiting'),step:-1,unavailable:true};
 let step=steps[r.status]??-1, d;
 const exams=(r.exams||[]).filter(e=>e&&typeof e==='object');
 const today=dateKey(now);
 const bookings=exams.filter(e=>e.state==='scheduled'&&dateKey(e.date)&&dateKey(e.date)>=today).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
 const newest=arr=>[...arr].sort((a,b)=>(Date.parse(b.date)||0)-(Date.parse(a.date)||0))[0];
 const active=bookings[0];
 const last=newest(exams.filter(e=>e.state!=='refunded'));
 const refund=newest(exams.filter(e=>e.state==='refunded'));
 const relevantRefund=refund&&!active&&(!last||dateKey(refund.date)&&dateKey(last.date)&&dateKey(refund.date)>=dateKey(last.date));
 // A historical exam must not regress a confirmed ARN/pass milestone.
 const conflict=step>=0&&step<3&&exams.some(e=>e.state!=='refunded'&&['completed','scheduled'].includes(e.state));
 if(step===0)d=state('Profile setup needed','Your advisor journey has begun','Your NISM profile needs to be created. Your onboarding team can help you get started.','Connect with your RM for NISM profile creation assistance.','Connect with RM','rm');
 if(step===1){
  const approval=r.profile?.status;
  if(approval==='PENDING')d=state('Awaiting approval','Your profile is being reviewed','NISM has received your profile and approval is pending.','Continue preparing while NISM reviews your profile.','Check profile status','nism','waiting');
  else if(approval==='DISAPPROVED'){d=state('Profile disapproved','Your profile needs a correction','Review the feedback before correcting your profile on NISM.','Correct your NISM profile. Your RM can help with the required changes.','Correct NISM profile','nism','danger');d.feedback=r.profile.feedback||null;}
  else if(approval==='APPROVED')d=state('Profile approved','Your profile approval is recorded','NISM reports an approved profile, but the journey stage has not yet advanced.','Ask your RM to verify the journey update before proceeding.','Connect with RM','rm','success');
  else d=state('Profile created','Your profile approval is not confirmed','Your NISM profile is created. Its approval status is unavailable.','Check your profile status on NISM. You can continue learning meanwhile.','Check profile status');
 }
 if(step===2)d=state('Profile approved','You’re ready to book your exam','Your NISM profile is approved. No exam booking is recorded here.','Choose an exam date and centre on NISM.','Book NISM exam','nism','success');
 if(step===3){
  const e=active||last;d=state('Booking details unavailable','Check your exam booking','Your exam stage is recorded, but the booking details are unavailable.','Check your booking on NISM. Your RM can help confirm the details.','Check exam booking','nism','waiting');
  if(active){d=state(active.reschedule_count>0?'Exam rescheduled':active.attempt>1?'Next attempt booked':'Exam booked',active.reschedule_count>0?'Your exam date has changed':'Your exam booking is recorded','Review your booking details and continue preparing.','Check your booking on NISM and continue preparing.','View exam booking');if(active.reschedule_count>0)d.cta='View updated booking';else if(active.attempt>1)d.cta='View new booking';}
  else if(e?.outcome==='fail')d=state('Exam not cleared','Prepare for your next attempt','Your recorded NISM exam result is not cleared.','Review your preparation and book another attempt when ready.','Book another attempt','nism','danger');
  else if(e?.outcome==='not_appeared')d=state('Did not appear','Your exam was not attended','NISM records that you did not appear for this sitting.','Choose a new exam date on NISM.','Rebook NISM exam','nism','waiting');
  else if(e?.outcome==='pass')d=state('Journey status needs verification','Your result and journey status differ','A passed result is recorded, but the journey stage has not updated.','Connect with your RM to verify the next step.','Connect with RM','rm','waiting');
  else if(e?.state==='completed')d=state('Exam outcome unconfirmed','Check your official exam result','The sitting is marked completed, but attendance and the result are not confirmed.','Verify your official result before deciding your next step.','Check NISM result','nism','waiting');
  else if(e?.state==='scheduled'&&dateKey(e.date)&&dateKey(e.date)<today)d=state('Result unavailable','Your exam date has passed','The date has passed. This does not confirm attendance or the exam outcome.','Check your booking or official result on NISM.','Check NISM result','nism','waiting');
  else if(r.status==='exam_failed')d=state('Exam outcome unconfirmed','Check your official exam result','A confirmed result is unavailable for this exam stage.','Verify the official result before planning another attempt.','Check NISM result','nism','waiting');
  if(relevantRefund){d=state('Booking refunded','Your exam booking was refunded','The booking is recorded as cancelled and refunded. It is not an exam result.','Check the booking on NISM. Your RM can help with the next step.','Check booking on NISM');d.exam=refund;}else d.exam=e;
 }
 if(step===4)d=state('Exam cleared','You have cleared your NISM exam','Your official NISM result is passed.','Connect with your RM for ARN application assistance.','Connect with RM','rm','success');
 if(step===5)d=state('ARN application submitted','Your ARN application is submitted','Your application is recorded as submitted. ARN attachment is the next milestone.','Connect with your RM for an application update.','Connect with RM','rm','waiting');
 if(step===6)d=state('ARN attached','Your ARN journey is complete','Your ARN is attached to your Wealthy profile.','Your RM can guide your next steps.','Connect with RM','rm','success');
 if(step<0)d=state('Status unavailable','Your current stage needs confirmation','We can’t identify your journey stage from the available update.','Connect with your RM to confirm your next step.','Connect with RM','rm','waiting');
 if(conflict){step=-1;d=state('Journey status needs verification','Let’s confirm your current stage','The profile and exam records do not agree. Your current stage needs verification.','Connect with your RM before acting on an unconfirmed stage.','Connect with RM','rm','waiting');}
 // A refund is a booking substate, not a new top-level status. It can coexist
 // with profile-approved, so show it without inventing a new journey status.
 if(relevantRefund&&step===2){d=state('Booking refunded','Your exam booking was refunded','Your profile remains approved. The booking is recorded as refunded.','Check the booking on NISM. Your RM can help with the next step.','Check booking on NISM');d.exam=refund;}
 d.step=step;d.learning=learning(r);
 if(d.exam){const e=d.exam;d.fields=[['Exam date',e.date?displayDate(e.date):null],['Exam time',e.time],['Test centre',e.centre],['Attempt',e.state!=='refunded'?e.attempt:null]];if(e.reschedule_count>0){d.fields.push(['Original date',e.original_date?displayDate(e.original_date):null],['Observed date changes',e.reschedule_count]);}}
 if(step===4&&r.passed_at)d.fields.push(['Passed on',displayDate(r.passed_at)]);
 d.fields=d.fields.filter(([,v])=>v!==null&&v!==undefined&&v!=='');
 const connection=r.nism_connection?.status;
 if(connection==='invalid_credentials')d.warning={title:'NISM connection needs attention',text:'We can’t sign in to refresh your NISM information. Your RM can help update the saved credentials. The details shown may be out of date.'};
 if(connection==='temporarily_unavailable')d.warning={title:'NISM updates are temporarily unavailable',text:'We couldn’t refresh NISM information. Your confirmed stage and learning data are retained. Contact your RM if you need help.'};
 // Generic backend message never overrides a confirmed outcome or feedback.
 return d;
}
