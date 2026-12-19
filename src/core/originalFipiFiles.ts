import { LIMIT, parseOriginals, type Original } from './originalFipiModel'
import { structureOriginal } from './originalFipiLayout'
import { commitOriginals, originalShelf } from './originalFipiStorage'
const no=(m:string):never=>{throw Error(m)}
type ImageKind='png'|'jpeg'|'gif'|'webp'|'bmp'
function header(ab:ArrayBuffer):[ImageKind,number,number]|null{
 const b=new Uint8Array(ab),d=new DataView(ab),s=(i:number,n:number)=>String.fromCharCode(...b.subarray(i,i+n))
 if(b.length<24)return null
 if(b[0]===137&&s(1,3)==='PNG'&&b[4]===13&&b[5]===10&&b[6]===26&&b[7]===10&&s(12,4)==='IHDR')return ['png',d.getUint32(16),d.getUint32(20)]
 if(s(0,6)==='GIF87a'||s(0,6)==='GIF89a')return ['gif',d.getUint16(6,true),d.getUint16(8,true)]
 if(s(0,2)==='BM'&&b.length>=30)return ['bmp',d.getInt32(18,true),Math.abs(d.getInt32(22,true))]
 if(s(0,4)==='RIFF'&&s(8,4)==='WEBP'&&b.length>=30){
  if(s(12,4)==='VP8X')return ['webp',1+b[24]+b[25]*256+b[26]*65536,1+b[27]+b[28]*256+b[29]*65536]
  if(s(12,4)==='VP8 ')return ['webp',d.getUint16(26,true)&16383,d.getUint16(28,true)&16383]
  if(s(12,4)==='VP8L'&&b[20]===47)return ['webp',1+b[21]+((b[22]&63)<<8),1+(b[22]>>6)+(b[23]<<2)+((b[24]&15)<<10)]
 }
 if(b[0]===255&&b[1]===216){
  let i=2
  while(i+9<=b.length){if(b[i++]!==255)return null;while(i<b.length&&b[i]===255)i++
   const marker=b[i++];if(marker===0xda||marker===0xd9)return null
   if(marker===1||marker>=0xd0&&marker<=0xd8)continue
   if(i+7>b.length)return null;const n=d.getUint16(i);if(n<2||i+n>b.length)return null
   if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker))return ['jpeg',d.getUint16(i+5),d.getUint16(i+3)]
   i+=n
  }
 }
 return null
}
export async function localRaster(f:File){
 if(f.size<=0||f.size>LIMIT.image)throw Error('Рисунок пуст или больше 8 МБ.')
 const h=header(await f.arrayBuffer());if(!h)throw Error('Формат изображения не распознан.')
 const [type,w,hgt]=h,ext=f.name.toLowerCase().split('.').pop()?.replace(/^jpg$/,'jpeg')
 const mime=f.type.toLowerCase().replace('image/jpg','image/jpeg').replace('image/x-ms-bmp','image/bmp')
 if(type!==ext||(mime&&mime!=='image/'+type)||w<=0||hgt<=0||w>10000||hgt>10000||w*hgt>LIMIT.pixels)throw Error('Расширение, тип или размеры изображения не подходят.')
 // Decode and re-encode the first frame to a new local PNG. No original metadata or active content.
 const bitmap=await createImageBitmap(f);try{
  if(bitmap.width*bitmap.height>LIMIT.pixels||!bitmap.width||!bitmap.height)throw Error('Слишком большой рисунок.')
  const c=document.createElement('canvas');c.width=bitmap.width;c.height=bitmap.height;const ctx=c.getContext('2d')
  if(!ctx)throw Error('Не удалось прочитать пиксели рисунка.');ctx.drawImage(bitmap,0,0)
  const blob=await new Promise<Blob>((resolve,reject)=>c.toBlob(x=>x?resolve(x):reject(Error('Не удалось подготовить рисунок.')),'image/png'))
  if(blob.size>LIMIT.image)throw Error('Рисунок слишком велик после преобразования.')
  return {name:f.name.toLowerCase(),blob}
 }finally{bitmap.close()}
}
const picMatch=/^(?:de0e276e497ab3784c3fc4cc20248dc0|b24afed7de6ab5bc461219556cca4f9b)_[a-f0-9]{12}\.(?:png|jpe?g|gif|webp|bmp)$/i
export async function importPrivateFiles(selected:FileList|File[],kind:'folder'|'json'|'pictures'){
 if(!selected.length||selected.length>LIMIT.files)throw Error('Выбери одну папку небольшого экспорта (не более 3500 файлов).')
 const json:File[]=[],pics:File[]=[]
 for(const f of Array.from(selected)){
  if(kind==='folder'){
   const parts=f.webkitRelativePath.split('/').slice(1)
   if(parts.length<1||parts.length>3||parts.some(n=>!n||n==='.'||n==='..'||/[\\:%?#]/.test(n)))continue
   // Only tasks.jsonl and images/* adjacent to it, optionally in one subject subfolder.
   if(parts.length<=2&&parts.at(-1)==='tasks.jsonl'){json.push(f);continue}
   if(parts.at(-2)?.toLowerCase()==='images'&&picMatch.test(f.name))pics.push(f)
  }else if(kind==='json'&&/\.jsonl$/i.test(f.name))json.push(f)
  else if(kind==='pictures'&&picMatch.test(f.name))pics.push(f)
 }
 if(kind!=='pictures'&&json.length===0)throw Error('Файл tasks.jsonl не найден. Выбери JSONL или папку, в которой он находится.')
 if(kind==='pictures'&&!pics.length)throw Error('Нет растровых файлов с именами этого выгрузчика.')
 if(json.length>12||json.reduce((n,f)=>n+f.size,0)>LIMIT.jsonBytes||pics.length>LIMIT.assets)throw Error('За раз: до 12 МБ JSONL и 256 рисунков. Раздели импорт.')
 const cards:Original[]=[]
 for(const f of json){if(!f.size)no('Пустой JSONL.')
  const s=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer()),rows=parseOriginals(s)
  if(cards.length+rows.length>LIMIT.batch)no('Не более 400 заданий за один импорт.')
  for(const r of rows)cards.push(await structureOriginal(r))
 }
 // Even if a whole folder is selected, unopened files are ignored unless explicitly referenced by a valid card.
 const available=new Set(cards.flatMap(c=>c.assets))
 if(kind==='pictures'){for(const subject of ['physics','mathematics'] as const){const s=await originalShelf(subject);for(const c of s.cards)for(const n of c.assets)available.add(n)}}
 const wanted=pics.filter(f=>available.has(f.name.toLowerCase()))
 if(wanted.reduce((n,f)=>n+f.size,0)>LIMIT.totalImages)no('Рисунки больше 64 МБ суммарно.')
 const decoded:Awaited<ReturnType<typeof localRaster>>[]=[];let rejected=0,totalBytes=0
 for(const f of wanted){try{const img=await localRaster(f);totalBytes+=img.blob.size;decoded.push(img)}catch{rejected++}
  if(totalBytes>LIMIT.totalImages)no('Подготовленные рисунки больше 64 МБ.')
 }
 const result=await commitOriginals(cards,decoded)
 return {...result,rejected,ignored:pics.length-wanted.length,unlinked:kind==='pictures'&&!wanted.length}
}
