import assert from 'node:assert/strict';
import {project} from '../docs/previous/model.mjs';
import {scenarios} from '../docs/previous/fixtures.mjs';
import {card,guidance} from '../docs/previous/view.mjs';
for(const [id,s] of Object.entries(scenarios)){
 const d=project(s.overview,{http:s.http||200});
 const html=card(d,{loading:s.loading});assert.ok(html.length>80,id);
 assert.ok(!html.includes('undefined'),id);
 assert.ok(!html.includes('expanded-wrap'),id);
 if(d.learning&&!s.loading){assert.ok(html.includes('Latest mock'),id);assert.ok(html.includes('Practice sets'),id);assert.ok(html.includes('Practice accuracy'),id);assert.ok(html.includes('data-action="academy"'),id);assert.ok(guidance(d)[1].length<120,id);}
}
const unknown=project(scenarios['result-unknown-old'].overview);assert.equal(unknown.cta,'Check NISM result');assert.ok(!guidance(unknown)[1].includes('book'));
assert.equal(project(scenarios['zero-mock'].overview).learning.best,0);
assert.ok(!card(project(scenarios['not-enrolled'].overview,{http:404})).includes('Your ARN journey'));
console.log(`${Object.keys(scenarios).length} scenarios pass rendering, data and action checks.`);

const booked=card(project(scenarios['exam-booked'].overview));
assert.ok(booked.includes('Mumbai – Andheri'));
assert.ok(booked.includes('10:00 AM'));
assert.ok(!booked.includes('journey-card'));
const rejected=card(project(scenarios['profile-disapproved'].overview));
assert.ok(rejected.includes('The uploaded photograph is unclear'));
console.log('Exam facts and rejection feedback appear directly on Home.');
