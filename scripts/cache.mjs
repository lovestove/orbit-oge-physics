import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const files=readdirSync('dist',{recursive:true,withFileTypes:true}).filter(d=>d.isFile()&&d.name!=='sw.js').map(d=>d.parentPath.replaceAll('\\','/').replace(/^dist/,'')+'/'+d.name)
const hash=createHash('sha256')
files.forEach(f=>hash.update(readFileSync('dist'+f)))
writeFileSync('dist/sw.js','const name="orbit-'+hash.digest('hex').slice(0,12)+'",files='+JSON.stringify(files)+';'+readFileSync('scripts/worker.js','utf8'))
