async function loadProject(file){
 if(!file||file.size>100*1024*1024)throw Error('Selecciona un .mblock de hasta 100 MB')
 const data=new Uint8Array(await file.arrayBuffer()),view=new DataView(data.buffer)
 const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true),decoder=new TextDecoder()
 let end=data.length-22
 while(end>=0&&u32(end)!==0x06054b50)end--
 if(end<0)throw Error('Archivo mBlock no válido')
 for(let i=0,p=u32(end+16);i<u16(end+10);i++){
   if(u32(p)!==0x02014b50)break
   const len=u16(p+28)
   if(decoder.decode(data.subarray(p+46,p+46+len))==='project.json'){
     const local=u32(p+42),start=local+30+u16(local+26)+u16(local+28)
     let stream=new Blob([data.subarray(start,start+u32(p+20))]).stream()
     if(u16(p+10)===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))
     else if(u16(p+10)!==0)throw Error('Compresión no compatible')
     const reader=stream.getReader(),chunks=[]
     let size=0
     for(;;){
       const {done,value}=await reader.read()
       if(done)break
       if((size+=value.length)>16000000){await reader.cancel();throw Error('Demasiados bloques')}
       chunks.push(value)
     }
     const {targets}=JSON.parse(await new Blob(chunks).text())
     const robots=targets.filter(t=>Object.values(t.blocks).some(b=>/^(cyberpi|mbot2|cyberpi_mbuild_ultrasonic2|mbuild_quad_color_sensor)\./.test(b.opcode)))
     if(!robots.length)throw Error('No hay instrucciones de mBot2 o CyberPi en este archivo')
     const choices=new Map()
     for(const t of targets)if(!robots.includes(t))for(const [k,v] of compileGraph(t.blocks).routes())choices.set(k,v)
     return robots.map(t=>({name:t.name,graph:compileGraph(t.blocks),choices}))
   }
   p+=46+len+u16(p+30)+u16(p+32)
 }
 throw Error('Falta project.json')
}
