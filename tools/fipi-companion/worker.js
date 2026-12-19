import { getDraftLink } from './link.mjs'
chrome.runtime.onInstalled.addListener(async()=>{
 await chrome.contextMenus.removeAll()
 for(const [id,title] of [['orbit-fipi-task','В ORBIT: номер задания'],['orbit-fipi-group','В ORBIT: номер группы']]) {
  chrome.contextMenus.create({id,title,contexts:['selection'],documentUrlPatterns:['https://oge.fipi.ru/bank/*']})
 }
})
chrome.contextMenus.onClicked.addListener(info=>{
 const next=getDraftLink(info)
 if(next)chrome.tabs.create({url:next==='invalid'?chrome.runtime.getURL('help.html'):next})
})
