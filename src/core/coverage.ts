export type InventoryItem={prompt:string;key:string;topic?:string;topicId?:string;family?:string;options?:string[];table?:string[][];storyIntro?:string}
export function structuralText(s:string){return s.toLocaleLowerCase('ru').normalize('NFKC').replace(/ё/g,'е').replace(/[\d]+(?:[.,]\d+)?/gu,'#').replace(/[−–]/g,'-').replace(/[^а-яa-z#()+*/^=|<>:²³√·÷%\\-]+/gu,' ').trim().replace(/\s+/g,' ')}
export function coverage(train:InventoryItem[][],hold:InventoryItem[][]){
 const n=Math.max(0,...train.map(p=>p.length),...hold.map(p=>p.length));return Array.from({length:n},(_,i)=>{
  const qs=train.map(v=>v[i]).filter(Boolean),hs=hold.map(v=>v[i]).filter(Boolean)
  return {n:i+1,slots:qs.length,exact:new Set(qs.map(q=>q.prompt)).size,shapes:new Set(qs.map(q=>structuralText(q.prompt))).size,controls:hs.length,controlFamilies:new Set(hs.map(q=>q.family)).size}
 })
}
