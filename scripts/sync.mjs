import {createServer} from 'node:http'
import {writeFile,readFile,rename} from 'node:fs/promises'
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto'
if(process.argv.includes('--generate')){
 const key=randomBytes(32)
 console.log('Ключ ученицы (только для её устройств)',key.toString('hex'))
 console.log('ORBIT_TOKEN='+createHash('sha256').update(key).digest('hex'))
 process.exit(0)
}
const {ORBIT_TOKEN,ORBIT_FILE,PORT='8787'}=process.env
if(!ORBIT_FILE||!/^[a-f0-9]{64}$/.test(ORBIT_TOKEN||''))throw Error('Нужны ORBIT_FILE и ORBIT_TOKEN')
const expected=Buffer.from('Bearer '+ORBIT_TOKEN)
let writing=false
createServer(async(req,res)=>{
 const finish=(code,data)=>{res.writeHead(code,{'Cache-Control':'no-store','Content-Type':'application/octet-stream'});res.end(data)}
 const actual=Buffer.from(req.headers.authorization||'')
 if(req.url!=='/api/orbit'||actual.length!==expected.length||!timingSafeEqual(actual,expected))return finish(403)
 try{
 if(req.method==='GET')return finish(200,await readFile(ORBIT_FILE))
 if(req.method!=='PUT')return finish(405)
 if(writing)return finish(409)
 writing=true
 try{
 let size=0
 const parts=[]
 for await(const b of req){size+=b.length;if(size>16*1024*1024)return finish(413);parts.push(b)}
 if(size<29)return finish(400)
 await writeFile(ORBIT_FILE+'.new',Buffer.concat(parts),{mode:0o600})
 await rename(ORBIT_FILE+'.new',ORBIT_FILE)
 return finish(204)
 }finally{writing=false}
 }catch(e){finish(e.code==='ENOENT'?404:500)}
}).listen(Number(PORT),'127.0.0.1')
