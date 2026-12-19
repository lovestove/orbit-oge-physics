import type { Original, OriginalNode, RawOriginal } from './originalFipiModel'

const origin='https://oge.fipi.ru'
const base=origin+'/bank/questions.php'
// URL arithmetic for matching local files only. No request is made for these addresses.
function locationFor(value:string):string|null{
 if(!value||value.length>2000||/[\\\u0000-\u001f]/.test(value))return null
 try{const s=value.trim().replace(/^docs\//,'/docs/'),u=new URL(s,base)
  if(u.origin!==origin||u.username||u.password||u.hash||!u.pathname.startsWith('/docs/'))return null
  return u.href
 }catch{return null}
}
export async function rasterName(project:string,href:string):Promise<string|null>{
 if(!/^[0-9A-F]{32}$/.test(project)||locationFor(href)!==href)return null
 const u=new URL(href),suffix=u.pathname.match(/\.(png|jpe?g|webp|gif|bmp)$/i)?.[0].toLowerCase()
 if(!suffix||!u.pathname.toUpperCase().startsWith('/DOCS/'+project+'/'))return null
 // SHA-1 here is solely the upstream filename convention, never an integrity/security check.
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-1',new TextEncoder().encode(href)))
 return project.toLowerCase()+'_'+Array.from(digest.slice(0,6),v=>v.toString(16).padStart(2,'0')).join('')+suffix
}
const containers=new Set('p div span br hr b strong i em u sub sup ul ol li table thead tbody tfoot tr th td caption blockquote math mrow mi mn mo mtext mstyle mfrac msqrt mroot msup msub msubsup mtable mtr mtd mover munder munderover mfenced mspace'.split(' '))
const blocked=new Set('style link meta base iframe frame frameset object embed audio video track source canvas svg annotation annotation-xml script noscript button input form textarea select option label template head title portal applet'.split(' '))
const compact=(x:OriginalNode[])=>x.flatMap(v=>typeof v==='string'&&!v?[]:[v])
export async function structureOriginal(r:RawOriginal):Promise<Original>{
 const bindings=new Map<string,string|null>(),missing=new Set<string>(),used=new Set<string>()
 for(const value of r.refs){const href=locationFor(value);const name=href?await rasterName(r.project,href):null
  if(href)bindings.set(href,name)
  if(!name)missing.add(href||value)
 }
 const fileNames=[...new Set([...bindings.values()].filter((k):k is string=>!!k))]
 const asset=(raw:string,alt='',inline=false):OriginalNode=>{
  const href=locationFor(raw),image=href?bindings.get(href):null
  if(image)used.add(image);else missing.add(href||raw||'unknown')
  return {tag:'image',image:image||'',alt:alt.trim().slice(0,140),inline}
 }
 let count=0,cut=false
 function walk(n:Node,depth:number):OriginalNode[]{
  if(++count>10000||depth>55){cut=true;return []}
  if(n.nodeType===3)return [n.textContent||''];if(n.nodeType!==1)return []
  const el=n as Element,t=el.localName.toLowerCase().replace(/^m:/,'')
  if(t==='img')return [asset(el.getAttribute('src')||'',el.getAttribute('alt')||'',true)]
  if(t==='script'){
   // Only read characters matching an already-declared asset. Never evaluate script, even in a frame.
   const code=el.textContent||'';if(!/ShowPicture|document\.write|showXGraphic/i.test(code))return []
   const urls=[...code.matchAll(/(?:["']|&quot;)([^"'<>\\\s]+?\.(?:png|jpe?g|gif|webp|bmp)(?:\?[^"'<>\\\s]*)?)(?:["']|&quot;)/gi)].map(m=>m[1])
   const known=[...new Set(urls.filter(v=>{const u=locationFor(v);return u&&bindings.has(u)}))]
   return known.map(v=>asset(v,'',true))
  }
  if(blocked.has(t)||el.hasAttribute('hidden')||el.getAttribute('aria-hidden')==='true')return []
  const kids=()=>compact(Array.from(el.childNodes).flatMap(c=>walk(c,depth+1)))
  if(!containers.has(t))return kids()
  const children=kids()
  // A background image becomes a normal, independently validated local image, never CSS.
  const style=el.getAttribute('style')||''
  if(style.length<3500){for(const m of style.matchAll(/url\(\s*['"]?([^)'"]+)['"]?\s*\)/gi)){
   const ref=m[1].trim(),href=locationFor(ref);if(href&&bindings.has(href))children.push(asset(ref,'',true))
  }}
  const cell=t==='td'||t==='th',size=(s:string|null)=>/^[1-9]\d?$/.test(s||'')?Math.min(16,Number(s)):undefined
  return [{tag:t,children,...(t==='mstyle'&&['true','false'].includes(el.getAttribute('displaystyle')||'')?{displayStyle:el.getAttribute('displaystyle')==='true'}:{}),...(cell?{span:size(el.getAttribute('colspan')),rows:size(el.getAttribute('rowspan'))}:{})}]
 }
 let nodes:OriginalNode[]=[],optionNodes:OriginalNode[][]=[],layout=false
 if(r.html.trim()&&typeof document!=='undefined'){
  // A template's contents live in an inert document: no image loads, no custom-element upgrade.
  // Never adopt any parsed node, attribute, URL, style or event handler into the live DOM.
  const template=document.createElement('template');template.innerHTML=r.html
  const root=template.content
  const inner=root.querySelector('.cell_0,.qst-text,.question-text,.qtext,.question_text')||root
  const normal=(s:string)=>s.replace(/\s+/g,' ').trim()
  const candidates=[...root.querySelectorAll('.active-distractor')]
  optionNodes=r.options.map((o,i)=>{const e=candidates.find(c=>normal(c.textContent||'')===normal(o.text));if(!e)return []
   if(e.localName==='tr'){const cells=Array.from(e.children).filter(c=>c.localName==='td'||c.localName==='th')
    // Native radio rows have a blank control cell, a "1)" marker, then rich choice text.
    // The visible list supplies the number. Keep any nonstandard label and the actual math/figures.
    return cells.flatMap((c,j)=>j<cells.length-1&&(normal(c.textContent||'')===''&&!c.querySelector('img,math,.mml,script')||
     new RegExp('^'+(i+1)+'[.)]$').test(normal(c.textContent||'')))?[]:Array.from(c.childNodes).flatMap(n=>walk(n,0)))}
   return Array.from(e.childNodes).flatMap(n=>walk(n,0))
  })
  nodes=Array.from(inner.childNodes).flatMap(n=>walk(n,0))
  function letters(xs:OriginalNode[]):string{return xs.map(n=>typeof n==='string'?n:letters(n.children||[])).join('')}
  layout=!cut&&(letters(nodes).replace(/[\s.\u2026]/g,'').length>4||used.size>0)
 }
 if(!layout){nodes=[];used.clear()}
 const unplaced=fileNames.filter(k=>!used.has(k))
 const {html:_,refs:__,project:___,localNames:____,...meta}=r
 return {...meta,nodes,optionNodes,layout,assets:fileNames,expectedImages:fileNames.length+missing.size,unplaced,
  contextWarning:/общ[еийя]+\s+услови|групп[аыуе]\s+задани|предыдущ[а-яё]+\s+задани|выполните\s+задания\s+\d+\s*[–—-]\s*\d+/i.test(r.text)}
}
