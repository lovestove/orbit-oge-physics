const projects = {
 B24AFED7DE6AB5BC461219556CCA4F9B: 'physics',
 DE0E276E497AB3784C3FC4CC20248DC0: 'mathematics'
}
function subjectFrom(href) {
 try {
  const u = new URL(href)
  if(u.origin!=='https://oge.fipi.ru'||u.username||u.password||!['/bank/index.php','/bank/questions.php'].includes(u.pathname))return null
  const projs=u.searchParams.getAll('proj')
  if(projs.length!==1)return null
  const proj=projs[0].toUpperCase()
  return Object.hasOwn(projects,proj)?projects[proj]:null
 } catch { return null }
}
// The user must select the visible ID, then explicitly choose the matching command.
// Never pass the selection or page URL through; only a validated public reference.
export function getDraftLink(info) {
 const kind=info.menuItemId==='orbit-fipi-task'?'task':info.menuItemId==='orbit-fipi-group'?'group':null
 const subject=subjectFrom(info.pageUrl), frame=info.frameUrl?subjectFrom(info.frameUrl):null
 if(!kind||!subject||(info.frameUrl&&frame!==subject))return null
 const code=typeof info.selectionText==='string'?info.selectionText.trim().replace(/^№\s*/,'').toUpperCase():''
 if(!/^[0-9A-F]{6}$/.test(code))return 'invalid'
 return 'http://127.0.0.1:4317/#fipi/'+subject+':'+kind+':'+code
}
