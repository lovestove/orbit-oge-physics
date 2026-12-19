import test from 'node:test'
import assert from 'node:assert/strict'
import {measuredBank,physicalLabs} from '../scripts/coverageInventory2027'
import {paper} from '../src/examPaper'
import {examSpec,scoreShort} from '../src/examSpec'
import {extraPhysicsBank} from '../src/physicsTransferDrills'
import {holdoutForms} from '../src/holdoutPhysics'
import {topics} from '../src/course'
import {mathPaper,gradePart1Answer,MATH_EXAM_VARIANTS} from '../src/subjects/mathematics/examPaper'
import {findMathTopic} from '../src/subjects/mathematics/curriculum'
import {holdoutMathForms} from '../src/subjects/mathematics/holdoutMath'
const phKeys=['425|24|3|3521|2|20|15|200|300|24|16|12|23|25|4|13','341|32|1|6241|3|90|0.72|40|8|3|4|12|23|24|2|35','254|41|4|3517|3|2|0.6|600|450|300|1|31|21|14|1|25']
const maKeys=['312|10|45|55|80|-5,5|3|-2,5|3|0,5|312|70|3|63|9|12|9|9|23','231|3600|5|50|72|0,3|2|9|7|0,15|231|-10|4|3|50|74|6|0,75|1','16|192|10|18|1750|0,025|1|15|4|0,75|321|15|2|180|22|135|105|4|13']
test('locked forms: independent verified short keys, unique fixed IDs, rubric, totals and registered topics',()=>{
 assert.equal(new Set(holdoutForms.flatMap(f=>f.questions.map(q=>q.family))).size,66)
 assert.equal(new Set(holdoutMathForms.flatMap(f=>f.questions.map(q=>q.family))).size,75)
 for(const [index,form] of holdoutForms.entries()){assert.equal(form.questions.length,22);assert.equal(form.questions.slice(0,16).map(q=>q.key).join('|'),phKeys[index]);for(const [i,q] of form.questions.entries()){assert.ok(topics.some(t=>t.id===q.topic));if(i<16)assert.equal(scoreShort(examSpec.tasks[i],q.key,q.key),examSpec.tasks[i].max);else assert.ok(q.checkpoints&&q.checkpoints.length>=2)}}
 for(const [index,form] of holdoutMathForms.entries()){assert.equal(form.questions.length,25);assert.equal(form.questions.reduce((n,q)=>n+q.max,0),31);assert.equal(form.questions.slice(0,19).map(q=>q.key).join('|'),maKeys[index]);for(const [i,q] of form.questions.entries()){assert.ok(findMathTopic(q.topicId));assert.equal(q.n,i+1);if(i<19)assert.equal(gradePart1Answer(q.key,q),1);else assert.equal(q.rubric?.length,3)}}
})
test('all 900 ordinary math slots validate; protocols for before/after and user-reported graphical task',()=>{
 assert.equal(MATH_EXAM_VARIANTS.length,36)
 for(const v of MATH_EXAM_VARIANTS){const qs=mathPaper(v);assert.equal(qs.length,25);assert.equal(qs.reduce((n,q)=>n+q.max,0),31);for(const q of qs){assert.doesNotMatch(q.key+q.prompt+q.solution,/NaN|undefined|Infinity/);assert.ok(q.prompt&&q.key&&q.solution);if(q.n<=19)assert.equal(gradePart1Answer(q.key,q),1);if(q.n===7||q.n===13){assert.match(q.key,/^[1-4]$/);for(let j=1;j<=4;j++)assert.ok(q.prompt.includes(j+')'))}if(q.n===11||q.n===18)assert.ok(q.figure?.panels.length)}}
 const gardens=[2,6,10].map(v=>mathPaper(v));assert.deepEqual(gardens.map(q=>q[0].key),['1234','3421','2143'])
 for(const [i,g] of gardens.entries()){assert.ok(g.slice(0,5).every(q=>q.figure?.panels.length&&q.storyIntro));assert.deepEqual(g[0].figure?.panels[0].letters?.map(p=>p[2]).join(''),g[0].key);assert.equal(mathPaper([2,6,10][i],{legacyDachaOrder:true})[0].key,'1234')}
 assert.throws(()=>mathPaper(0));assert.throws(()=>mathPaper(37));assert.throws(()=>mathPaper(3.5))
})
test('no duplicate learner-facing stem, even number-masked, between closed and practice pools',()=>{
 const mask=(s:string)=>s.normalize('NFKC').toLowerCase().replace(/[0-9]+(?:[.,][0-9]+)?/g,'#').replace(/\s+/g,' ').trim()
 const phy=new Set([...Array.from({length:15},(_,i)=>paper(i+1)).flat(),...Object.values(extraPhysicsBank).flat()].map(q=>mask(q.prompt)));const math=new Set(MATH_EXAM_VARIANTS.flatMap(v=>mathPaper(v)).map(q=>mask(q.prompt)))
 for(const f of holdoutForms)for(const q of f.questions)assert.ok(!phy.has(mask(q.prompt)),q.family)
 for(const f of holdoutMathForms)for(const q of f.questions)assert.ok(!math.has(mask(q.prompt)),q.family)
})
test('append-only new physics practice: correct exam formats, no missing keys, pair distinct, topics valid',()=>{
 const qs=Object.values(extraPhysicsBank).flat();assert.equal(qs.length,63);assert.equal(new Set(qs.map(i=>i.family)).size,63)
 for(const [key,row] of Object.entries(extraPhysicsBank)){const i=Number(key);for(const q of row){assert.ok(topics.some(t=>t.id===q.topic));if(i<=16){assert.equal(scoreShort(examSpec.tasks[i-1],q.key,q.key),examSpec.tasks[i-1].max);assert.ok(q.options?.every(s=>s.trim()));assert.ok([...q.key].every(a=>+a>=1&&+a<=(q.options?.length||0)));if([14,16].includes(i))assert.equal(new Set(q.key).size,2)}else assert.ok(q.checkpoints?.length)}}
})
test('four further truth sets keep their mathematical assertion keys after every displayed permutation',()=>{
 const expected=[['isometries-truth','13'],['triangle-existence-order-truth','1'],['line-circle-intersections-truth','13'],['equal-area-dissection-truth','23'],['isometries-truth','23'],['triangle-existence-order-truth','3'],['line-circle-intersections-truth','23'],['equal-area-dissection-truth','12'],['isometries-truth','12'],['triangle-existence-order-truth','2'],['line-circle-intersections-truth','12'],['equal-area-dissection-truth','13']];
 [13,14,15,16,19,20,21,22,25,26,27,28].forEach((v,i)=>{const q=mathPaper(v)[18];assert.equal(q.family,'prac-'+expected[i][0]);assert.equal(q.key,expected[i][1]);assert.equal(gradePart1Answer(q.key,q),1);assert.equal(gradePart1Answer('4',q),0)})
})
test('inventory distinguishes authored recipes, repeat quantities, reserve and the separate lab',()=>{
 const phys=measuredBank('physics'),math=measuredBank('math');assert.equal(phys.length,22);assert.equal(math.length,25);assert.equal(phys[0].families,4);assert.equal(phys[16].families,3);assert.equal(math[18].families,8);assert.equal(math[18].numericExtras,0);assert.equal(math[23].families,9);assert.equal(math[23].numericExtras,0);assert.equal(math[23].slots,36);assert.equal(physicalLabs.trainerSelectable,30);assert.equal(physicalLabs.families,6);assert.ok([...phys,...math].every(a=>a.holdout===3&&a.holdoutFamilies===3&&a.families>=3))
})
