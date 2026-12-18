// Record Web Audio commands in simulated time. Never connect to the sound device.
function audioProbe(){
 const trace=[],clock={ms:0}
 class AudioContext{
   resume(){}
   createGain(){return {gain:{},connect(){}}}
   createOscillator(){
     return {frequency:{},connect(){},disconnect(){},
       start(){trace.push(['start',this.frequency.value,clock.ms])},
       stop(){trace.push(['stop',this.frequency.value,clock.ms])}}
   }
 }
 return {trace,clock,AudioContext}
}
async function checkCases(api,cat){
 const results={},errors=[]
 const eq=(got,want)=>{if(JSON.stringify(got)!==JSON.stringify(want))throw Error(JSON.stringify(got)+' ≠ '+JSON.stringify(want))}
 const ids=new Set(Object.values(cat).join(' ').split(/\s+/))
 const test=async(id,fn)=>{
   if(!ids.has(id))throw Error('Block outside the catalog '+id)
   try{await fn();if(!results[id])results[id]='ok'}catch(e){results[id]='fallo';errors.push(id+' — '+e.message)}
 }
 const code=id=>/^(operator_|data_|event_|control_)/.test(id)&&id!=='operator_casts'?id:
 id.startsWith('mbuild_')?'cyberpi_mbuild_ultrasonic2.'+id:/^(encoder_|move_direction|move_straight|cw_and)/.test(id)?'mbot2.mbot2_'+id:'cyberpi.cyberpi_'+id
 const B=(id,args={},fields={})=>({opcode:code(id),inputs:Object.fromEntries(Object.entries(args).map(([k,v])=>[k,typeof v==='object'?[2,v.ref]:[1,[typeof v==='number'?4:10,v]]])),fields:Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,[v,null]]))})
 const ref=ref=>({ref})
 const flag=()=>B('event_whenflagclicked')
 const show=v=>B('display_label_show_label_xy_with_size',{string_2:v,number_2:15,number_3:31,inputMenu_4:24},{fieldMenu_1:'1'})
 const set=v=>B('data_setvariableto',{VALUE:v},{VARIABLE:'n'})
 const run=async(seq,extra={},head=flag(),name='@inicio',limit=2500)=>{
  const blocks={...extra,h:{...head,topLevel:true,next:'0'}}
  seq.forEach((v,i)=>blocks[i]={...v,next:i<seq.length-1?String(i+1):null})
  const graph=api.compileGraph(blocks),frames=[],wait=[]
  let checks=0,last
  if(!graph.events().includes(name))throw Error('Evento ausente')
  await api.interpret(graph.program(name),s=>{last=s;frames.push(structuredClone(s))},async ms=>{wait.push(ms);if(api.audioProbe)api.audioProbe.clock.ms+=ms},()=>{if(++checks>limit)throw Error('Límite');return true},k=>graph.program(k))
  if(!last)throw Error('Sin fotograma')
  return {...last,frames,wait}
 }
 for(const [id,inputs,expected,fields] of [
 ['add',{NUM1:3,NUM2:4},7],['subtract',{NUM1:5,NUM2:2},3],['multiply',{NUM1:3,NUM2:4},12],['divide',{NUM1:8,NUM2:4},2],
 ['random',{FROM:3,TO:3},3],['gt',{OPERAND1:3,OPERAND2:1},true],['lt',{OPERAND1:3,OPERAND2:1},false],
 ['equals',{OPERAND1:3,OPERAND2:'3'},true],['and',{OPERAND1:1,OPERAND2:0},false],['or',{OPERAND1:0,OPERAND2:1},true],['not',{OPERAND:0},true],
 ['join',{STRING1:'Hola',STRING2:'!'},'Hola!'],['letter_of',{LETTER:2,STRING:'Hola'},'o'],['length',{STRING:'niño'},4],
 ['contains',{STRING1:'Hola',STRING2:'OLA'},true],['mod',{NUM1:-1,NUM2:5},4],['round',{NUM:3.7},4],['mathop',{NUM:25},5,{OPERATOR:'sqrt'}],
 ['casts',{string_2:'42.5'},42,{fieldMenu_1:'int'}]
 ])await test('operator_'+id,async()=>eq((await run([show(ref('op'))],{op:B('operator_'+id,inputs,fields)})).label.text,expected))
 for(const [id,kv,expected] of [['display_set_brush_with_color',{color_1:'#d0021b'},'#d0021b'],['display_set_brush_with_r_g_b',{number_1:0,number_2:88,number_3:255},'#0058ff']])await test(id,async()=>eq((await run([B(id,kv),show('A')])).label.color,expected))
 await test('display_label_show_at_somewhere_with_size',async()=>{const {label:l}=await run([B('display_label_show_at_somewhere_with_size',{string_2:'5',inputMenu_4:24},{fieldMenu_2:'center'})]);eq([l.center,l.text,l.size],[true,'5',24])})
 await test('display_label_show_label_xy_with_size',async()=>{const {label:l}=await run([show('X')]);eq([l.text,l.x,l.y,l.size],['X',15,31,24])})
 await test('display_clear',async()=>eq((await run([show('A'),B('display_clear')])).labels.size,0))
 for(const id of ['display_print','display_println'])await test(id,async()=>eq([...(await run([B(id,{string_2:'A'}),B('display_print',{string_2:'B'})])).labels.values()].map(l=>l.text),id.endsWith('ln')?['A','B']:['AB']))
 const on=B('led_show_single_with_color_2',{fieldMenu_1:'all',color_1:'#d0021b'})
 for(const id of ['led_show_single_with_color_and_time_2','led_show_single_with_color_2','led_show_single_with_rgb_and_time','led_show_single_with_rgb_2']){
 await test(id,async()=>{
  const timed=id.includes('time'),res=await run([B(id,{fieldMenu_1:2,...(id.includes('rgb')?{r:208,g:2,b:27}:{color_1:'#d0021b'}),...(timed?{[id.includes('rgb')?'number_5':'number_3']:0.25}:{})})])
  eq(res.frames[0].led,[null,[208,2,27],null,null,null]);if(timed){eq(res.wait,[250]);eq(res.led[1],null)}
 })}
 await test('led_off_2',async()=>eq((await run([on,B('led_off_2',{fieldMenu_1:2})])).led.slice(0,2),[[208,2,27],null]))
 const bright=B('set_led_brightness',{number_1:35})
 await test('set_led_brightness',async()=>eq((await run([bright])).light,35))
 await test('add_led_brightness',async()=>eq((await run([bright,B('add_led_brightness',{number_1:-10})])).light,25))
 for(const [id,expected] of [['get_led_brightness',35],['brightness',api.sensors.luz],['loudness',api.sensors.sonido],['button_press',false],['mbuild_ultrasonic2_get_distance',api.sensors.distancia]])await test(id,async()=>eq((await run([bright,show(ref('s'))],{s:B(id,{},{fieldMenu_1:'a'})})).label.text,expected))
 for(const id of ['timer_get','timer_reset'])await test(id,async()=>{const s=await run([...(id==='timer_reset'?[B(id)]:[]),show(ref('s'))],{s:B('timer_get')});eq(s.label.text>=0&&s.label.text<1,true)})
 const inc=B('data_changevariableby',{VALUE:1},{VARIABLE:'n'}),variable=B('data_variable',{},{VARIABLE:'n'})
 await test('data_variable',async()=>eq((await run([set(7),show(ref('v'))],{v:variable})).label.text,7))
 await test('data_setvariableto',async()=>eq((await run([set(5)])).vars.n,5))
 await test('data_changevariableby',async()=>eq((await run([set(3),inc])).vars.n,4))
 const receiver=B('event_whenbroadcastreceived',{},{BROADCAST_OPTION:'Prueba'})
 for(const [id,h,n] of [['event_whenflagclicked',flag(),'@inicio'],['when_launch',B('when_launch'),'@inicio'],['event_whenbroadcastreceived',receiver,'prueba'],['when_button_press',B('when_button_press',{},{fieldMenu_2:'b'}),'@botón b']])await test(id,async()=>eq((await run([show('ok')],{},h,n)).label.text,'ok'))
 for(const id of ['event_broadcast','event_broadcastandwait'])await test(id,async()=>eq((await run([B(id,{BROADCAST_INPUT:'Prueba'})],{recv:{...receiver,topLevel:true,next:'sub'},sub:show('mensaje')})).label.text,'mensaje'))
 await test('control_wait',async()=>eq((await run([B('control_wait',{DURATION:0.1})])).wait,[100]))
 for(const [id,cond,want] of [['control_if',1,5],['control_if_else',0,7]])await test(id,async()=>eq((await run([B(id,{CONDITION:cond,SUBSTACK:ref('a'),SUBSTACK2:ref('b')})],{a:set(5),b:set(7)})).vars.n,want))
 for(const id of ['control_repeat','control_repeat_until','control_if_repeat_new'])await test(id,async()=>eq((await run([set(0),B(id,{TIMES:3,CONDITION:ref('c'),SUBSTACK:ref('sub')})],{sub:inc,c:B(id.endsWith('new')?'operator_lt':'operator_equals',{OPERAND1:ref('v'),OPERAND2:3}),v:variable})).vars.n,3))
 await test('control_wait_until',async()=>eq((await run([B('control_wait_until',{CONDITION:1}),set(3)])).vars.n,3))
 await test('control_stop',async()=>eq((await run([set(3),B('control_stop',{},{STOP_OPTION:'all'}),set(9)])).vars.n,3))
 await test('control_forever',async()=>{
  const graph=api.compileGraph({h:{...flag(),topLevel:true,next:'loop'},loop:B('control_forever',{SUBSTACK:ref('inc')}),inc})
  let n=0,steps=0
  await api.interpret(graph.program('@inicio'),s=>n=s.vars.n,async()=>{},()=>n<3&&++steps<100)
  eq(n,3)
 })
 await test('move_straight_with_cm_and_inch',async()=>eq(Math.round((await run([B('move_straight_with_cm_and_inch',{POWER:20},{DIRECTION:'forward',fieldMenu_3:'cm'})])).dy),-20))
 await test('cw_and_ccw_with_angle',async()=>eq((await run([B('cw_and_ccw_with_angle',{ANGLE:90},{fieldMenu_1:'cw'})])).angle,-90))
 for(const id of ['move_direction_with_time','move_direction_with_rpm','encoder_motor_drive_speed2','encoder_motor_stop'])await test(id,async()=>{
 const move=id==='encoder_motor_drive_speed2'?B(id,{LEFT_POWER:60,RIGHT_POWER:-60}):B(id==='move_direction_with_time'?id:'move_direction_with_rpm',{POWER:60,TIME:1},{DIRECTION:'forward'})
 const s=await run([move,...(id==='move_direction_with_time'?[]:[B('control_wait',{DURATION:1}),B('encoder_motor_stop',{},{fieldMenu_1:'all'})])])
 eq(Math.round(s.dy*100),-2042)
 })
 const list='puntos',L=(id,args)=>B('data_'+id,args,{LIST:list}),add=x=>L('addtolist',{ITEM:x})
 for(const [id,args,want] of [['addtolist',{ITEM:'c'},['a','b','c']],['deleteoflist',{INDEX:1},['b']],['deletealloflist',{},[]],['insertatlist',{INDEX:2,ITEM:'X'},['a','X','b']],['replaceitemoflist',{INDEX:1,ITEM:'X'},['X','b']]])await test('data_'+id,async()=>eq((await run([add('a'),add('b'),L(id,args)])).lists[list],want))
 for(const [id,args,want] of [['itemoflist',{INDEX:2},'b'],['itemnumoflist',{ITEM:'b'},2],['lengthoflist',{},2],['listcontainsitem',{ITEM:'B'},true],['listcontents',{},'ab']])await test('data_'+id,async()=>eq((await run([add('a'),add('b'),show(ref('r'))],{r:L(id,args)})).label.text,want))
 await test('console_set_font',async()=>{
   const r=await run([B('console_set_font',{inputMenu_1:24}),B('display_print',{string_2:'A'})])
   eq(r.labels.get('@print0').size,24)
 })
 for(const id of ['control_break_new','control_continue_new'])await test(id,async()=>{
   const first={...inc,next:'condition'},condition={...B('control_if',{CONDITION:1,SUBSTACK:ref('flow')}),next:'skipped'}
   const r=await run([set(0),B('control_repeat',{TIMES:3,SUBSTACK:ref('sub')})],{sub:first,condition,flow:B(id),skipped:set(99)})
   eq(r.vars.n,id==='control_break_new'?1:3)
 })
 for(const id of ['play_buzzer_tone','play_buzzer_tone_with_time','stop_audio'])await test(id,async()=>{
   const {trace,clock}=api.audioProbe
   clock.ms=0;trace.length=0
   const start=B('play_buzzer_tone',{number_2:700}),stop=B('stop_audio')
   if(id==='play_buzzer_tone_with_time'){
     await run([B(id,{number_1:440,number_2:0.25})])
     eq(trace,[['start',440,0],['stop',440,250]])
   }else{
     await run([start,B('control_wait',{DURATION:0.5}),stop])
     eq(trace,[['start',700,0],['stop',700,500]])
     if(id==='stop_audio'){
       trace.length=0;clock.ms=0
       await run([start,stop,stop])
       eq(trace,[['start',700,0],['stop',700,0]])
     }
   }
 })
 const browser=typeof module==='undefined'
 const examples=browser?await (await fetch('examples.json')).json():require('./examples.json')
 await (browser?educationCases:require('./educationCases.js'))({examples,run,api,test,eq,B,ref,show,set,inc})
 await (browser?checkServices:require('./services.test.js'))({api,test,eq,run,show,ref,B,set})
 // Negative probes exercise error reporting, not functional support.
 const pending=[]
 for(const [category,items] of Object.entries(cat))for(const id of items.split(' ').filter(Boolean)){
   if(results[id]||pending.some(i=>i.id===id))continue
   const prefix=category==='Extension port'||category==='Chassis'?'mbot2.mbot2_':
     category==='Quad RGB sensor'?'mbuild_quad_color_sensor.'+(id.startsWith('BLOCK_')?'':'mbuild_quad_color_sensor_'):
     id.startsWith('BLOCK_')?'cyberpi.':null
   const opcode=prefix?prefix+id:code(id)
   const kind=/^(event_when|when_|wifi_broadcast_when)/.test(id)?'evento':
     /^(get_|.*_get_|.*_count$|detect_|direction_key_press|wifi_is_connect|speech_recognition_result|name$|battery_|.*_out_of_range|.*_is_|pin_read|pin_use|BLOCK_)/.test(id)?'entrada':'acción'
   let status='Unverified'
   const raw={opcode,inputs:{},fields:{}}
   try{
     if(kind==='evento'){
       const g=api.compileGraph({h:{...raw,topLevel:true}})
       if(g.unsupportedEvents().includes(opcode))status='Unsupported event'
     }else{
       const block=kind==='entrada'?show(ref('unknown')):raw
       api.compileGraph({h:{...flag(),topLevel:true,next:'a'},a:block,unknown:raw}).program('@inicio')
     }
   }catch(e){
     if(!/sin traducir|Faltan datos|no admitid|no reconocid/.test(e.message))errors.push(id+' — '+e.message)
     status=e.message.includes('sin traducir')?'Untranslated':'Parameters required'
   }
   pending.push({id,category,kind,status})
 }
 return {results,errors,total:ids.size,pending}
}
if(typeof module!=='undefined')module.exports=Object.assign(checkCases,{audioProbe})
