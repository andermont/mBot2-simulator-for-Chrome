// Minimal extension adapter for the loopback test service worker.
self.chrome??={}
self.chrome.action={onClicked:{addListener(){}}}
self.chrome.runtime={id:'local-test',onConnect:{addListener(){}},onMessage:{
 addListener(listener){
  self.addEventListener('message',event=>{
   const port=event.ports[0]
   event.waitUntil(new Promise(resolve=>{
    const reply=value=>{port.postMessage(value);resolve()}
    if(!listener(event.data,{tab:{id:1},url:'https://ide.mblock.cc/',id:'local-test'},reply))reply(null)
   }))
  })
 }
}}
self.addEventListener('install',()=>self.skipWaiting())
