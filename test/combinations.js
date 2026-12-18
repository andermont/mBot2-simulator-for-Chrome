// Run the same deterministic inputs through independent graph and visual paths.
async function checkCombinations(api,E,visualFixture,doc){
 const start=performance.now()
 const assert={
  equal(a,b){if(a!==b)throw Error('Expected '+JSON.stringify(b)+', got '+JSON.stringify(a))},
  deepEqual(a,b){this.equal(JSON.stringify(a),JSON.stringify(b))},
  ok(v){if(!v)throw Error('Unexpected motor position')}
 }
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
 let count=0,failed=0
 const failures=new Map()
 async function compare(name,expected,replay){
  count++
  for(const lang of ['ES','EN']){
   try{
    const actual=await replay(lang)
    if(typeof expected==='boolean')assert.equal(actual,expected)
    else for(const [key,value] of Object.entries(expected)){
     try{assert.deepEqual(actual[key],value)}
     catch(e){throw Error(key+' · '+e.message)}
    }
   }catch(e){
    failed++
    const key=lang+' '+e.message.slice(0,170)
    if(!failures.has(key))failures.set(key,{first:'#'+count+' '+name,n:0})
    failures.get(key).n++
   }
  }
 }
 async function run(seq,extra={},reject){
  const blocks={...extra,h:{opcode:'event_whenflagclicked',topLevel:true,next:'0'}}
  seq.forEach((v,i)=>blocks[i]={...v,next:i<seq.length-1?String(i+1):null})
  async function execute(source){
   let checks=0,last
   const frames=[]
   try{
    await api.interpret(source.program('@inicio'),s=>{
     last=s
     if(s.label&&frames.at(-1)!==s.label.text)frames.push(s.label.text)
    },async()=>{},()=>{if(++checks>5000)throw Error('Infinite loop');return true},k=>source.program(k))
   }catch(e){
    if(reject?.test(e.message))return {rejected:true}
    throw e
   }
   if(reject)throw Error('Expected error '+reject)
   if(!last)throw Error('No output')
   return {last,frames}
  }
  function snapshot({last,frames,rejected}){
   if(rejected)return {rejected}
   const {vars,label,labels,hw}=last
   return {frames,vars,label,labels:[...labels],strips:hw.strips,servo:hw.servo,angle:hw.angle,rpm:hw.rpm}
  }
  const reference=await execute(api.compileGraph(blocks))
  await compare(seq.map(b=>b.opcode).join(' '),snapshot(reference),async lang=>
   snapshot(await execute(visualFixture(api,blocks,lang,doc))))
  return reference
 }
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
  const device=api.schoolDevice({}, {mask},state)
  assert.equal(device.read('is_line_and_background',{inputMenu_2:d,inputMenu_3:kind}),Boolean(mask&(1<<i))===(kind==='line'))
  const blocks={sensor:B('is_line_and_background',{inputMenu_2:d,inputMenu_3:kind})}
  await compare('mask '+mask+' '+d+' '+kind,Boolean(mask&(1<<i))===(kind==='line'),lang=>{
   const {device:id,params}=visualFixture(api,blocks,lang,doc).expression('sensor')
   assert.equal(id,'is_line_and_background')
   assert.equal(params.index,'1')
   return device.read(id,params)
  })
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
  await run([B(id,{step:0,fieldMenu_1:'S5',string_1:'import sys'})],{},re)
 }
 assert.equal(count,673)
 if(failed)throw Error(failed+' of '+2*count+' visual checks failed\n'+[...failures].slice(0,8).map(([k,v])=>v.n+' × '+k+' · '+v.first).join('\n'))
 for(const lang of ['ES','EN']){
  const blocks={rgb:B('get_rgb_gray_light',{inputMenu_2:'L1',index:'2',inputMenu_3:'red'})}
  const {device,params}=visualFixture({...api,importOrder:true},blocks,lang,doc).expression('rgb')
  assert.equal(device,'get_rgb_gray_light')
  assert.deepEqual(params,{inputMenu_2:'L1',index:'2',inputMenu_3:'red'})
 }
 return count+' combinations verified · '+count+' ES + '+count+' EN visual checks · 2 RGB field checks · '+Math.round(performance.now()-start)+' ms'
}
if(typeof module!=='undefined')module.exports=checkCombinations
