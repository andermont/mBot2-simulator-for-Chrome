// SVOX Pico runs in the extension worker. All file names are fixed at build time.
import SvoxPico from './svoxpico.mjs'

const files={
 es:['es-ES_ta.bin','es-ES_zl0_sg.bin'],
 en:['en-US_ta.bin','en-US_lh0_sg.bin']
}
const encoder=new TextEncoder()
const arenaSize=4*1024*1024
const idle=200,busy=201,pcm16=1
const maxBytes=16000*2*90

async function load(url){
 const r=await fetch(url)
 if(!r.ok)throw Error('Missing local voice file')
 return new Uint8Array(await r.arrayBuffer())
}

export function createSpeaker(read=load){
 const bytes=name=>read(new URL(name,import.meta.url))
 let runtime
 const languages=new Map()
 async function prepare(){
  const wasmBinary=await bytes('svoxpico.wasm')
  return SvoxPico({wasmBinary})
 }
 return async (text,lang)=>{
  if(!Object.hasOwn(files,lang)||typeof text!=='string'||text.length>512)throw Error('Invalid speech input')
  // Only accept plain text. Pico also supports inline control commands.
  const plain=text.replace(/[<>\u0000-\u001f]/g,' ').replace(/\s+/g,' ').trim()
  if(!plain)return ''
  runtime??=prepare().catch(e=>{runtime=null;throw e})
  const m=await runtime
  if(!languages.has(lang)){
   languages.set(lang,Promise.all(files[lang].map(async name=>{
    m.FS.writeFile('/'+name,await bytes(name))
   })).catch(e=>{languages.delete(lang);throw e}))
  }
  await languages.get(lang)
  // No awaits while the native engine owns the shared heap.
  return render(m,lang,plain)
 }
}

function render(m,lang,text){
 const memory=m._malloc(arenaSize+8192)
 if(!memory)throw Error('Pico allocation failed')
 const system=memory+arenaSize,engine=system+4,resource=engine+4
 const count=system+12,format=system+14,voice=system+16
 const path=system+64,name=system+192,input=system+512,out=system+4096
 const ptr=p=>m.HEAPU32[p>>2]
 const check=code=>{if(code!==0)throw Error('Pico status '+code)}
 const write=(p,s)=>{
  const data=encoder.encode(s+'\0')
  m.HEAPU8.set(data,p)
  return data.length
 }
 let initialized=false,created=false
 try{
  check(m._pico_initialize(memory,arenaSize,system))
  initialized=true
  const sys=ptr(system)
  write(voice,lang)
  check(m._pico_createVoiceDefinition(sys,voice))
  for(const file of files[lang]){
   write(path,'/'+file)
   check(m._pico_loadResource(sys,path,resource))
   check(m._pico_getResourceName(sys,ptr(resource),name))
   check(m._pico_addResourceToVoiceDefinition(sys,voice,name))
  }
  check(m._pico_newEngine(sys,voice,engine))
  created=true
  const handle=ptr(engine),length=write(input,text),parts=[]
  let pos=0,total=0,steps=0
  while(pos<length){
   check(m._pico_putTextUtf8(handle,input+pos,length-pos,count))
   const accepted=m.HEAP16[count>>1]
   if(accepted<=0)throw Error('Pico text buffer full')
   pos+=accepted
   let status
   do{
    status=m._pico_getData(handle,out,4096,count,format)
    if(status!==busy&&status!==idle)throw Error('Pico audio status '+status)
    const n=m.HEAP16[count>>1]
    if(++steps>250000||n<0||n>4096||(total+=n)>maxBytes)throw Error('Voice length limit')
    if(n){
     if(m.HEAP16[format>>1]!==pcm16||n%2)throw Error('Invalid PCM')
     parts.push(String.fromCharCode(...m.HEAPU8.subarray(out,out+n)))
    }
   }while(status===busy)
  }
  // Chrome extension messaging uses JSON. Each reply is mono PCM at 16 kHz.
  return btoa(parts.join(''))
 }finally{
  if(created)m._pico_disposeEngine(ptr(system),engine)
  if(initialized)m._pico_terminate(system)
  m._free(memory)
 }
}
