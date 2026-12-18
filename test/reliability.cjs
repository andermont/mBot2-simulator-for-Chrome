const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const root=path.join(__dirname,'..','extension')
const source=n=>fs.readFileSync(path.join(root,n),'utf8')
const ctx=vm.createContext({structuredClone,Blob,TextDecoder,DecompressionStream,console})
for(const file of require('../extension/manifest.json').content_scripts.find(s=>!s.world).js.slice(0,-1))vm.runInContext(source(file),ctx)
const {interpret,sensors}=vm.runInContext(source('simulator.js').split('const host=')[0]+'return {interpret,sensors}})()',ctx)
const E=require('./services.json')
function router(){
 let connect
 const chrome={action:{onClicked:{addListener(){}}},runtime:{onConnect:{addListener:f=>connect=f}}}
 vm.runInNewContext(source('panel.js'),{chrome})
 const tab=(id,incognito=false,url='https://ide.mblock.cc/')=>{
  const port={name:'mbot2-local-v1',sender:{tab:{id,incognito},url},messages:[],postMessage(m){this.messages.push(m)},
    onMessage:{addListener:f=>port.send=f},onDisconnect:{addListener:f=>port.disconnect=f}}
  connect(port);return port
 }
 const a=tab(1),b=tab(2),c=tab(3,true),other=tab(4,false,'https://example.org/')
 assert.equal(other.send,undefined)
 const msg={bus:'lan',channel:6,name:'fila 2',value:0}
 for(const p of [{...msg,value:{}},{...msg,channel:0},{...msg,name:''},{...msg,bus:'other'}])a.send(p)
 assert.equal(b.messages.length,0)
 a.send(msg);assert.equal(b.messages[0].value,0)
 assert.equal(a.messages.length+c.messages.length,0)
 b.send({...msg,bus:'nube',value:'azul'});assert.equal(a.messages[0].value,'azul')
 b.disconnect();a.send(msg);assert.equal(b.messages.length,1)
}
async function recording(){
 let stopped=0,ended=0,requested=0
 const mock={getTracks:()=>[{stop(){stopped++}}]}
 const tasks=new Map()
 class Recorder{
  constructor(stream){this.stream=stream}
  start(){this.state='recording'}
  stop(){this.state='inactive';this.ondataavailable({data:new Blob(['mock'])});this.onstop();ended++}
 }
 let clock=0
 const mediaCtx=vm.createContext({Blob,performance:{now:()=>clock},registerSchool(){},MediaRecorder:Recorder,
  navigator:{mediaDevices:{async getUserMedia(){requested++;return mock}}},
  setTimeout:(f,n)=>{tasks.set(f,n);return f},clearTimeout:f=>tasks.delete(f)})
 vm.runInContext(source('services.js'),mediaCtx)
 const media=mediaCtx.serviceMedia()
 assert.equal(media.begin(),false);assert.equal(requested,0)
 await media.arm();assert.equal(media.begin(),true)
 clock=1250
 assert.equal(media.progress().phase,'recording')
 assert.equal(media.progress().seconds,1.25)
 clock=3000
 media.stopCapture();assert.equal(stopped,1);assert.equal(ended,1)
 assert.equal(media.progress().phase,'stopped')
 assert.equal(media.progress().seconds,3)
 assert.equal(tasks.size,0)
 assert.equal(media.begin(),false)
 assert.equal(media.progress(),null)
 await media.arm();for(const f of [...tasks.keys()])f()
 assert.equal(stopped,2);assert.equal(media.begin(),false)
 await media.arm();assert.equal(media.begin(),true);media.clear();assert.equal(stopped,3)
 let accept
 const delayed=media.arm(()=>new Promise(resolve=>{accept=resolve}))
 media.disarm()
 accept(mock)
 assert.equal(await delayed,false)
 assert.equal(stopped,4)
 assert.equal(media.begin(),false)
}
function speech(){
 let line,failed=0
 const log=[]
 const speechSynthesis={getVoices:()=>[{lang:'es-ES',localService:true},{lang:'en-US',localService:false}],speak:v=>{line=v},cancel(){}}
 const t=vm.createContext({registerSchool(){},speechSynthesis,SpeechSynthesisUtterance:class{}})
 vm.runInContext(source('services.js'),t)
 const player=t.serviceMedia(undefined,event=>log.push(event))
 const say=()=>player.speak('hola','es',50,1,()=>failed++)
 assert.equal(player.speak('hello','en',50,1),false)
 assert.equal(say(),true)
 line.onstart();line.onend({type:'end'})
 assert.equal(failed,0)
 say();line.onend({type:'end'})
 say();line.onerror({type:'error'})
 assert.equal(failed,2)
 say();player.stopSound();line.onerror({type:'error'})
 assert.equal(failed,2)
 assert.deepEqual(log,['speech started','speech ended','speech ended without start','speech error'])
}
async function interrupt(){
 const screen={labels:new Map()},states=[]
 let resume,started
 const waiting=new Promise(r=>started=r)
 const sleep=()=>new Promise(r=>{resume=r;started()})
 const task=interpret([{fields:['espera'],inputs:[1]},{fields:['','fija','fin','a'],inputs:[3]}],s=>states.push(structuredClone(s)),sleep,()=>true,undefined,screen)
 await waiting
 assert.equal(screen.inject([{fields:['','fija','aviso','a'],inputs:[1]}]),true)
 resume();await task
 assert.equal(screen.vars.aviso,1);assert.equal(screen.vars.fin,3);assert.equal(screen.inject,undefined)
}
function limits(){
 const state={},screen={},s={}
 const service=ctx.serviceRuntime(state,screen,s,ctx.serviceMedia())
 for(let i=0;i<500;i++)service.receive('lan','n'+i,i)
 assert.equal(state.io.messages.size,256)
 assert.equal(service.read('wifi_broadcast_get_value',{message:'n499'}),499)
 assert.equal(service.read('cloud_broadcast_get_value',{message:'n499'}),'')
 assert.throws(()=>service.read('translate_to_some_language_2',{string_1:'a phrase',language:'es'}),/configurar/)
 assert.throws(()=>ctx.serviceTime('UTC+20',0),/rango/)
 assert.throws(()=>ctx.serviceTime('UTC+1:90',0),/Zona/)
 for(let n=-12;n<=14;n++){
  const utc=ctx.serviceTime('UTC'+(n<0?'':'+')+n,Date.UTC(2026,0,1))
  assert.equal(utc.hour,(24+n)%24);assert.equal(utc.year,n<0?2025:2026)
 }
}
async function rawExport(file){
 const blob=new Blob([fs.readFileSync(file)])
 const [robot]=await ctx.loadProject(blob)
 const cloud=robot.graph.events().includes('@nube message')
 assert.ok(cloud||robot.graph.events().includes('@lan message'))
 const {targets}=JSON.parse(require('node:child_process').execFileSync('tar',['-xOf',file,'project.json'],{encoding:'utf8'}))
 let total=0
 const sounds=new Set(),drums=new Set()
 for(const {blocks} of targets)for(const [id,b] of Object.entries(blocks)){
  if(b.shadow||b.opcode.endsWith("_when_launch")||!b.opcode.startsWith('cyberpi.'))continue
  total++
  if(b.opcode.includes('_when_'))continue
  const reporter=ctx.schoolBlock(b.opcode,true)
  const base={...Object.fromEntries(Object.entries(blocks).filter(([,v])=>!v.opcode.endsWith('_when_launch'))),h:{topLevel:true,opcode:'event_whenflagclicked',next:reporter?'show':id}}
  if(reporter)base.show={opcode:'cyberpi.cyberpi_display_print',inputs:{string_2:[2,id]}}
  const rows=ctx.compileGraph(base).program('@inicio')
  const op=reporter?rows[0].inputs[0]:rows[0]
  assert.equal(op.device,b.opcode.split('.').at(-1).replace(/^cyberpi_/,''),b.opcode)
  if(op.device==='play_audio_until_3')sounds.add(op.params.file_name)
  if(op.device==='play_music_with_note')drums.add(op.params.fieldMenu_1.replaceAll("'",''))
  if(op.device==='wifi_set')assert.equal('wifipassword' in op.params,false)
  if(op.device.startsWith('play_record'))rows.unshift({device:'start_record',params:{},fields:[]},{device:'stop_record',params:{},fields:[]})
  let last
  await interpret(rows,s=>last=s,async()=>{},()=>true,k=>robot.graph.program(k))
  assert.ok(last)
 }
 if(total===80){
  assert.equal(sounds.size,47);assert.equal(drums.size,9)
  for(const id of sounds)assert.ok(ctx.effectScore(id,1).length)
  for(const id of drums)assert.ok(ctx.drumScore(id,125).length)
 }else assert.equal(total,cloud?11:26)
 console.log(total+' raw blocks from mBlock')
}
;(async()=>{
 router();limits();speech();await interrupt();await recording()
 if(process.argv[2])await rawExport(process.argv[2])
 console.log('Passed · tab isolation, limits, UTC, recording and cancellation')
})().catch(err=>{console.error(err);process.exitCode=1})
