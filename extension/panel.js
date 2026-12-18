chrome.action.onClicked.addListener(t=>chrome.tabs.sendMessage(t.id,'abrir').catch(()=>chrome.action.setBadgeText({tabId:t.id,text:'F5'})))
// In-memory routing for tabs where the user explicitly enabled sharing.
// Never target a website, another browser profile or the other browsing mode.
const simulations=new Set()
chrome.runtime.onConnect.addListener(port=>{
 if(port.name!=='mbot2-local-v1'||!port.sender?.tab||!port.sender.url?.startsWith('https://ide.mblock.cc/'))return
 simulations.add(port)
 port.onDisconnect.addListener(()=>simulations.delete(port))
 let windowStart=Date.now(),sent=0
 port.onMessage.addListener(packet=>{
  if(!simulations.has(port)||!packet)return
  const {name,bus,channel,value}=packet
  if(!['lan','nube'].includes(bus)||!Number.isInteger(channel)||channel<1||channel>14)return
  if(typeof name!=='string'||!name.trim()||name.length>256||!['string','number','boolean'].includes(typeof value)||String(value).length>4096)return
  if(Date.now()-windowStart>1000){windowStart=Date.now();sent=0}
  if(++sent>40)return
  for(const other of simulations){
   if(other.sender.tab.id===port.sender.tab.id||other.sender.tab.incognito!==port.sender.tab.incognito)continue
   try{other.postMessage({name,bus,channel,value})}catch{simulations.delete(other)}
  }
 })
})
