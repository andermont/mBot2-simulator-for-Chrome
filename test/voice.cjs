const assert=require('node:assert/strict')
const fs=require('node:fs/promises')
const vm=require('node:vm')
const root=require('node:path').resolve(__dirname,'../extension')
const tick=()=>new Promise(r=>setImmediate(r))

async function engine(){
 const {createSpeaker}=await import('../extension/voice/engine.mjs')
 const files=[]
 const speak=createSpeaker(url=>{files.push(url.pathname.split('/').pop());return fs.readFile(url)})
 await assert.rejects(speak('hello','fr'))
 await assert.rejects(speak('a'.repeat(513),'en'))
 assert.equal(await speak('   ','es'),'')
 assert.equal(files.length,0)
 const samples=await Promise.all([
  speak('Hola, uno, dos, tres.','es'),speak('Hello, one, two, three.','en'),
  speak('¿Qué día es hoy? El robot avanza 12 centímetros.','es'),speak('Turn left. Now stop.','en')
 ])
 assert.equal(files.length,5)
 assert.equal(new Set(files).size,5)
 for(const pcm of samples){
  const buf=Buffer.from(pcm,'base64')
  assert.ok(buf.length>16000&&buf.length<32000*15)
  let loud=0
  for(let i=0;i<buf.length;i+=2)if(Math.abs(buf.readInt16LE(i))>500)loud++
  assert.ok(loud>1000,'Silent speech')
 }
 assert.notEqual(samples[0],samples[1])
 return samples[0]
}
async function playback(pcm){
 const requests=[],sources=[]
 const ctx=vm.createContext({registerSchool(){},atob,setTimeout,clearTimeout,
  chrome:{runtime:{sendMessage(req){return new Promise(reply=>requests.push({req,reply}))}}}})
 vm.runInContext(await fs.readFile(root+'/services.js','utf8'),ctx)
 const player=ctx.serviceMedia(()=>({
  resume(){},createBuffer(c,n,hz){assert.equal(hz,16000);return {duration:n/hz,getChannelData:()=>new Float32Array(n)}},
  createBufferSource(){return {playbackRate:{},connect(){},disconnect(){},start(){sources.push(this)},stop(){this.stopped=true}}},
  createGain(){return {gain:{},connect(){},disconnect(){}}}
 }))
 const say=(text,lang)=>{player.speak(text,lang,50,1);return player.speechDone()}
 const first=say('Hola','auto')
 assert.equal(requests[0].req.lang,'es')
 player.clear()
 await first
 requests[0].reply({pcm});await tick()
 assert.equal(sources.length,0,'A cancelled request started late')
 const second=say('Hello','auto')
 assert.equal(requests[1].req.lang,'en')
 requests[1].reply({pcm});await tick()
 assert.equal(sources.length,1)
 player.stopSound();await second
 assert.equal(sources[0].stopped,true)
 const third=say('hola','es')
 requests[2].reply({pcm});await tick()
 sources[1].onended();await third
 assert.equal(player.speechDone(),undefined)
 let failed=0
 player.speak('Hello','en',50,1,()=>failed++)
 requests[3].reply({error:true})
 await player.speechDone()
 assert.equal(failed,1)
}
engine().then(playback).then(()=>console.log('Local speech and cancellation OK')).catch(e=>{console.error(e);process.exitCode=1})
