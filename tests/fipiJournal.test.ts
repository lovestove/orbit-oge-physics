import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { unzipSync, strFromU8 } from 'fflate'
import { bankUrl, parseHandoff, parseRef, putMark, readJournal, serializeJournal, type BankRef } from '../src/core/fipiJournal'
import { subjectBank } from '../src/core/controlEvidence'

const p:BankRef={subject:'physics',kind:'task',id:'19DFFD'}
const m:BankRef={subject:'mathematics',kind:'task',id:'D893F0'}
const g:BankRef={subject:'mathematics',kind:'group',id:'77CC6F'}
test('Exact public subject, task and group URLs; bare codes normalize',()=>{
 assert.equal(bankUrl(p),subjectBank.physics+'&qid=19DFFD')
 assert.equal(bankUrl(m),subjectBank.mathematics+'&qid=D893F0')
 assert.equal(bankUrl(g),subjectBank.mathematics+'&zid=77CC6F')
 assert.deepEqual(parseRef(' № 19dFfd ','physics','task'),{ok:true,ref:p})
 assert.deepEqual(parseRef(bankUrl(g)+'&extra=irrelevant','mathematics','task'),{ok:true,ref:g})
 assert.deepEqual(parseHandoff('physics:task:19DFFD'),p)
 assert.equal(parseHandoff('physics:task:19DFFD:extra'),null)
 assert.throws(()=>bankUrl({...p,id:'invalid'}))
})
test('Ambiguous/private/cross-subject URLs and text are not accepted as task references',()=>{
 const bad=[subjectBank.physics,bankUrl(m),bankUrl(p)+'&qid=19DFFD',bankUrl(p)+'&zid=ABCDEF',bankUrl(p)+'&proj=FAKE',
   bankUrl(p).replace('oge.fipi.ru','other.example/oge.fipi.ru'),bankUrl(p).replace('https://','http://'),
   bankUrl(p).replace('https://','https://name:pass@'),bankUrl(p).replace('index.php','anything.php'),
   'ABCDEF plus a condition','QWE123','2','javascript:alert(1)','D893F07']
 for(const input of bad)assert.equal(parseRef(input,'physics','task').ok,false,input)
})
test('Progress is one local self-mark per subject + reference kind + ID, not official scores',()=>{
 const rows=putMark(putMark(putMark([],p,'again',1),{...p,subject:'mathematics'},'saved',2),p,'done',3)
 assert.equal(rows.length,2);assert.equal(rows[0].mark,'done');assert.deepEqual(Object.keys(rows[0]).sort(),['at','id','kind','mark','subject'])
 const withGroup=putMark(rows,{...p,kind:'group'},'saved',4)
 assert.equal(withGroup.length,3);assert.throws(()=>putMark([],g,'done',1))
 assert.deepEqual(readJournal(serializeJournal(withGroup)),withGroup)
})
test('Malformed or future-version journals are not treated as empty; if valid, private unknown fields are not retained',()=>{
 const row={...p,mark:'saved',at:1}
 assert.deepEqual(readJournal(null),[])
 for(const val of ['','{}','[]','{',JSON.stringify({version:2,rows:[]}),JSON.stringify({version:1,rows:[row,row]}),JSON.stringify({version:1,rows:[{...g,mark:'again',at:1}]}),JSON.stringify({version:1,rows:[{...row,at:-1}]})])
  assert.throws(()=>readJournal(val))
 assert.deepEqual(readJournal(JSON.stringify({version:1,rows:[{...row,privateText:'not used'}]})),[row])
})
test('Unpacked companion and downloadable zip match; only contextMenus, validated user selection and a loopback draft',async()=>{
 const manifest=JSON.parse(readFileSync('tools/fipi-companion/manifest.json','utf8'))
 assert.deepEqual(manifest.permissions,['contextMenus']);for(const k of ['host_permissions','content_scripts','optional_permissions','externally_connectable'])assert.equal(manifest[k],undefined)
 const zip=unzipSync(readFileSync('public/fipi-companion.zip'))
 for(const [file,bytes] of Object.entries(zip))assert.equal(strFromU8(bytes),readFileSync('tools/fipi-companion/'+file,'utf8'))
 const lib=await import(pathToFileURL(process.cwd()+'/tools/fipi-companion/link.mjs').href)
 const args={menuItemId:'orbit-fipi-task',pageUrl:subjectBank.physics,frameUrl:subjectBank.physics.replace('index.php','questions.php'),selectionText:'№ 19dffd'}
 assert.equal(lib.getDraftLink(args),'http://127.0.0.1:4317/#fipi/physics:task:19DFFD')
 assert.equal(lib.getDraftLink({...args,frameUrl:subjectBank.mathematics}),null)
 assert.equal(lib.getDraftLink({...args,pageUrl:'https://unrelated.example/'}),null)
 assert.equal(lib.getDraftLink({...args,frameUrl:'https://unrelated.example/'}),null)
 assert.equal(lib.getDraftLink({...args,pageUrl:subjectBank.physics+'&proj=duplicate'}),null)
 assert.equal(lib.getDraftLink({...args,selectionText:'some private words'}),'invalid')
 assert.equal(lib.getDraftLink({...args,menuItemId:'other'}),null)
})
