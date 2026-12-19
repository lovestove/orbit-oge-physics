// Rebuild the downloadable companion with deterministic entry timestamps.
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {zipSync} from 'fflate'
const root = new URL('../tools/fipi-companion/',import.meta.url)
const names = ['manifest.json','worker.js','link.mjs','help.html','README.txt']
const entries = Object.fromEntries(names.map(n=>[n,new Uint8Array(readFileSync(new URL(n,root)))]))
const out = new URL('../public/fipi-companion.zip',import.meta.url)
writeFileSync(out,zipSync(entries,{level:9,mtime:new Date(2026,0,1,0,0)}))
console.log(fileURLToPath(out))
