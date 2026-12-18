// Deterministic combinations, counted separately from the one-case-per-type report.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const E=require('./examples.json')
const ctx=vm.createContext({structuredClone})
const src=n=>fs.readFileSync(path.resolve(__dirname,'..','extension',n+'.js'),'utf8')
for(const n of ['education','sounds','services','visual','graph'])vm.runInContext(src(n),ctx)
const {interpret}=vm.runInContext(src('simulator').split('const host=')[0]+'return {interpret}})()',ctx)
const ref=id=>[2,id],varRef=name=>[3,[12,name,'var']]
const B=(id,inputs={},fields={})=>{
 const b=structuredClone(E[id]||{opcode:id,inputs:{},fields:{}})
 for(const [k,v] of Object.entries(inputs))b.inputs[k]=Array.isArray(v)?v:[1,[10,v]]
 for(const [k,v] of Object.entries(fields))b.fields[k]=[v,null]
 return b
}
const label=(v,x=0,y=0,id='1')=>B('cyberpi.cyberpi_display_label_show_label_xy_with_size',{string_2:v,number_2:x,number_3:y,inputMenu_4:24},{fieldMenu_1:id})
const set=(name,n)=>B('data_setvariableto',{VALUE:n},{VARIABLE:name})
const wait=B('control_wait',{DURATION:0.1})
const clear=B('cyberpi.cyberpi_display_clear')
let count=0
async function run(seq,extra={}){
 let checks=0,last
 const frames=[]
 const blocks={...extra,h:{opcode:'event_whenflagclicked',topLevel:true,next:'0'}}
 seq.forEach((v,i)=>blocks[i]={...v,next:i<seq.length-1?String(i+1):null})
 const graph=ctx.compileGraph(blocks)
 await interpret(graph.program('@inicio'),s=>{
  last=s
  if(s.label&&frames.at(-1)!==s.label.text)frames.push(s.label.text)
 },async()=>{},()=>{if(++checks>5000)throw Error('Ejecución sin fin');return true},k=>graph.program(k))
 count++
 return {last,frames}
}
;(async()=>{
 for(let n=1;n<=20;n++)for(const first of [true,false]){
  const loop=B('control_repeat',{TIMES:n,SUBSTACK:ref(first?'clear':'show')})
  const {frames}=await run([set('n',n),set('x',10),set('y',20),loop],{
   clear:{...clear,next:'show'},show:{...label(varRef('n'),varRef('x'),varRef('y')),next:'minus'},
   minus:B('data_changevariableby',{VALUE:-1},{VARIABLE:'n'})
  })
  assert.deepEqual(frames,Array.from({length:n},(_,i)=>n-i))
 }
 for(const key of ['n','brillo','grande','1','5','0','__proto__','constructor']){
  const {last}=await run([set(key,99),label(key,5,1)])
  assert.equal(last.label.text,key);assert.equal(last.label.x,5);assert.equal(last.label.y,1)
  const {last:second}=await run([set(key,7),label(varRef(key),varRef(key),varRef(key))])
  assert.equal(second.label.text,7);assert.equal(second.label.x,7);assert.equal(second.label.y,7)
 }
 for(let s=1;s<=4;s++)for(let pixel=1;pixel<=15;pixel++)for(const delta of [-17,-1,0,1,17]){
  const k='S'+s
  const {last}=await run([set('p',pixel),B('led_on_with_color',{fieldMenu_1:k,fieldMenu_2:varRef('p'),color_1:'#0102ff'}),B('led_move_with_cycle',{fieldMenu_1:k,number_2:delta})])
  assert.equal(last.hw.strips.flat().filter(Boolean).length,1)
  assert.equal(last.hw.strips[s-1][(pixel-1+delta+30)%15].join(','),'1,2,255')
 }
 for(let s=1;s<=4;s++)for(let n=-20;n<=200;n+=5){
  const k='S'+s
  const {last}=await run([set('v',n),B('servo_set_angle',{fieldMenu_1:k,angle:varRef('v')}),label(ref('read'))],{read:B('servo_get_angle',{fieldMenu_1:k})})
  assert.equal(last.label.text,Math.min(180,Math.max(0,n)))
 }
 for(let mask=0;mask<16;mask++)for(const [i,d] of ['R2','R1','L1','L2'].entries())for(const kind of ['line','background']){
  const state={labels:new Map()}
  const device=ctx.schoolDevice({}, {mask},state)
  assert.equal(device.read('is_line_and_background',{inputMenu_2:d,inputMenu_3:kind}),Boolean(mask&(1<<i))===(kind==='line'))
  count++
 }
 for(const id of ['event_broadcast','event_broadcastandwait']){
  const {last}=await run([set('n',0),B(id,{BROADCAST_INPUT:'go'}),set('n',2)],{
   recv:{...B('event_whenbroadcastreceived',{},{BROADCAST_OPTION:'go'}),topLevel:true,next:'sleep'},
   sleep:{...wait,next:'change'},change:set('n',1)
  })
  assert.equal(last.vars.n,id==='event_broadcast'?1:2)
 }
 for(const [l,r] of [[50,0],[0,-50],[50,-50],[-50,-50]]){
  const {last}=await run([B('encoder_motor_drive_speed2',{LEFT_POWER:l,RIGHT_POWER:r}),wait,E.encoder_motor_stop])
  assert.ok(Math.abs(last.hw.angle[0]-.6*l)<.001&&Math.abs(last.hw.angle[1]-.6*r)<.001)
 }
 for(const [id,re] of [['control_for_new',/paso/],['servo_set_angle',/Puerto/],['python_insert',/Python parcial/]]){
  await assert.rejects(run([B(id,{step:0,fieldMenu_1:'S5',string_1:'import sys'})]),re)
  count++
 }
 console.log(count+' combinations verified')
})().catch(err=>{console.error(err);process.exitCode=1})
