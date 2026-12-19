import test from 'node:test'
import assert from 'node:assert/strict'
import { subjectBank } from '../src/core/controlEvidence'
import { parseOriginal,parseOriginals,exportedBasename,originalStats,originalUrl,type OriginalAttempt } from '../src/core/originalFipiModel'
import { rasterName,structureOriginal } from '../src/core/originalFipiLayout'
const project=new URL(subjectBank.mathematics).searchParams.get('proj')!,qid='ABC123'
const src={project,qid,internal_guid:'11'.repeat(16),url:subjectBank.mathematics+'&qid='+qid,source_url:subjectBank.mathematics,
 text:'Синтетический пример: найди сумму двух чисел.',html:'',options:[{value:'1',text:'Учебный вариант'}],kes:['1.1 Синтетическая тема'],image_refs:[],local_images:[],task_number:qid,answer:null,explanation:null}
test('Schema preserves source identity and topic but never treats a qid as an exam slot or source data as an answer key',async()=>{
 const row=parseOriginal({...src,answer:'untrusted',explanation:'untrusted',task_number:'7',theme:'untrusted',kes:['1.1 '+ 'т'.repeat(550)]})
 assert.equal(row.subject,'mathematics');assert.equal(row.guid,src.internal_guid);assert.equal(row.topics.length,1);assert.equal(row.qid,qid)
 const c=await structureOriginal(row);assert.equal(originalUrl(c),src.url);assert.equal(c.layout,false);assert.deepEqual(c.options,src.options)
 for(const field of ['answer','explanation','task_number','theme','html','local_images','page_html_sha1','refs','project'])assert.equal(field in c,false)
})
test('Unknown project, URL mismatch/confusion and malformed batches do not produce partial cards',()=>{
 for(const x of [{project:'F'.repeat(32)},{url:'https://example.org/bank/index.php?proj='+project+'&qid='+qid},
  {url:src.url+'&qid='+qid},{source_url:subjectBank.physics},{qid:'ABCDEZ'},{internal_guid:'x'},{options:[{value:1,text:'abc'}]}])assert.throws(()=>parseOriginal({...src,...x}))
 assert.throws(()=>parseOriginals(JSON.stringify(src)+'\n{'),/Строка 2/);assert.throws(()=>parseOriginals('{}\n'.repeat(650)),/400/)
 assert.equal(parseOriginals('\uFEFF'+JSON.stringify(src)+'\r\n').length,1)
})
test('Only typed local exporter basenames are accepted; file references never become network paths',async()=>{
 const base=project+'_beefdeadface.png'
 assert.equal(exportedBasename('C:\\Sample\\images\\'+base,project),base.toLowerCase())
 for(const name of ['../images/'+base,'https://example.org/images/'+base,'C:\\data\\not-images\\'+base,'images/'+base+'.svg','//share/images/'+base])assert.equal(exportedBasename(name,project),null)
 const href='https://oge.fipi.ru/docs/'+project+'/questions/'+src.internal_guid+'/plot.png'
 const {createHash}=await import('node:crypto');assert.equal(await rasterName(project,href),project.toLowerCase()+'_'+createHash('sha1').update(href).digest('hex').slice(0,12)+'.png')
 assert.equal(await rasterName(project,href.replace('oge.fipi.ru','example.org')),null)
 assert.equal(await rasterName(project,href.replace('/docs/'+project,'/docs/other')),null)
})
test('Practice coverage, first independent responses, repeats, and self review have different denominators',()=>{
 const a=parseOriginal(src),b={...a,key:'mathematics:ABC124',qid:'ABC124',topics:[...a.topics,'1.2 Ещё одна тема']},c={...a,key:'mathematics:ABC125',qid:'ABC125',topics:[]}
 const make=(id:number,over:Partial<OriginalAttempt>):OriginalAttempt=>({id,at:id,key:a.key,qid:a.qid,subject:a.subject,review:'unknown',response:'черновик',repeat:false,mode:'independent',...over})
 const attempts=[make(1,{review:'self-review'}),make(2,{repeat:true,review:'self-correct'}),make(3,{key:c.key,qid:c.qid,mode:'familiar'})]
 const s=originalStats([a,b,c],attempts)
 assert.deepEqual(s.all,{total:3,touched:2,tries:3,solo:1,repeats:1,unknown:1,ok:1,review:1})
 assert.equal(s.pending.length,0);assert.equal(s.next?.key,b.key)
 assert.equal(s.topics.find(t=>t.topic==='Без кода КЭС')?.unknown,1)
 const advised=originalStats([a,b,c],[make(1,{review:'self-review'}),make(2,{repeat:true,review:'unknown'})]);assert.equal(advised.pending.length,1);assert.equal(advised.next?.key,b.key)
})
