// Read-only adapter for public APIs when available in the editor page.
// Only the current block workspace is read. No project data leaves this tab.
(()=>{
 const prefix='mbot2-simulator:'
 let listening=false
 function reply(data){
   const text=JSON.stringify(data)
   if(text.length<2000000)document.dispatchEvent(new CustomEvent(prefix+'reply',{detail:text}))
 }
 function subscribe(){
   if(listening)return
   const workspace=window.app?.workspace
   if(typeof workspace?.onBroadcast!=='function')return
   try{
     workspace.onBroadcast(msg=>{
       if(typeof msg==='string')reply({event:msg.slice(0,256)})
     })
     listening=true
   }catch{}
 }
 function capture(){
   subscribe()
   const api=[window.ScratchBlocks,window.Blockly].find(v=>typeof v?.getMainWorkspace==='function')
   const ws=api?.getMainWorkspace()
   if(!ws?.getTopBlocks)return reply({listening})
   const blocks=Object.create(null)
   let count=0
   function visit(b,topLevel=false,depth=0){
     if(!b)return null
     if(depth>250||++count>4000)throw Error('Proyecto demasiado grande')
     if(blocks[b.id])return b.id
     const item=blocks[b.id]={opcode:b.type,topLevel,inputs:{},fields:{},shadow:b.isShadow?.()||false,disabled:b.disabled===true||b.isEnabled?.()===false}
     if(/^procedures_(prototype|call)$/.test(b.type)){
       const xml=b.mutationToDom?.()
       if(xml)item.mutation=Object.fromEntries(['proccode','argumentids','argumentnames'].map(k=>[k,xml.getAttribute(k)]))
     }
     for(const input of b.inputList){
       // A virtual Wi-Fi link needs only the network name.
       if(b.type==='cyberpi.cyberpi_wifi_set'&&input.name==='wifipassword')continue
       for(const f of input.fieldRow||[]){
         if(!f.name)continue
         const value=f.getValue()
         item.fields[f.name]=[/^(VARIABLE|LIST|BROADCAST_OPTION)$/.test(f.name)?f.getText():value,null]
       }
       const child=b.getInputTargetBlock(input.name)
       if(child)item.inputs[input.name]=[2,visit(child,false,depth+1)]
     }
     item.next=visit(b.getNextBlock(),false,depth+1)
     return b.id
   }
   for(const head of ws.getTopBlocks(true))visit(head,true)
   reply({listening,blocks})
 }
 document.addEventListener(prefix+'read',()=>{try{capture()}catch{reply({listening})}})
})()
