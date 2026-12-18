// 37 mBlock exports. Inline the value of each menu shadow for the portable suite.
async function checkServices({api,test,eq,run,show,ref,B,set}){
 const browser=typeof module==='undefined'
 const E=browser?await (await fetch('services.json')).json():require('./services.json')
 const block=(id,args={},fields={})=>{
  const b=structuredClone(E[id]||B(id)),patch=B(id,args,fields)
  Object.assign(b.inputs,patch.inputs);Object.assign(b.fields,patch.fields)
  return b
 }
 const wait=B('control_wait',{DURATION:.4})
 const check=(id,fn)=>test(id,async()=>{
  const old={...api.sensors}
  try{await fn()}finally{
   for(const k of Object.keys(api.sensors))if(!(k in old))delete api.sensors[k]
   Object.assign(api.sensors,old)
  }
 })
 const val=async (id,seq=[],args={},fields={})=>(await run([...seq,show(ref('r'))],{r:block(id,args,fields)})).label.text
 const {trace}=api.audioProbe
 for(const [id,n,want] of [['set_volume',28,28],['add_volume',95,100],['set_audio_speed',75,75],['add_audio_speed',-20,80]]){
  await check(id,async()=>{
   const r=await run([set(n),block(id,{number_1:ref('value')})],{value:B('data_variable',{},{VARIABLE:'n'})})
   eq(r.io[id.endsWith('volume')?'volume':'speed'],want)
  })
 }
 await check('get_volume',async()=>eq(await val('get_volume',[E.set_volume,E.add_volume]),40))
 await check('get_audio_speed',async()=>eq(await val('get_audio_speed',[E.set_audio_speed,E.add_audio_speed]),110))
 for(const id of ['play_audio_3','play_audio_until_3'])await check(id,async()=>{
  trace.length=0
  const r=await run([block('set_audio_speed',{number_1:200}),E[id]])
  eq(trace.filter(x=>x[0]==='start').map(x=>x[1]),[523,659,784])
  eq(r.wait,id.includes('until')?[165]:[])
 })
 await check('play_music_with_tone_and_note_2',async()=>{
  trace.length=0
  const r=await run([block('play_music_with_tone_and_note_2',{number_1:69,number_2:1})])
  eq(trace.find(x=>x[0]==='start')[1],440);eq(r.wait,[500])
 })
 await check('play_music_with_note',async()=>{
  trace.length=0
  const r=await run([E.play_music_with_note])
  eq(r.wait,[125]);eq(trace.filter(x=>x[0]==='start').map(x=>x[1]),[185,185*2.39])
 })
 const record=[E.start_record,E.play_music_with_tone_and_note_2,wait,E.stop_record]
 await check('start_record',async()=>eq((await run([E.start_record,wait])).io.recording.ms,400))
 await check('stop_record',async()=>{
  const r=await run([...record,wait]);eq([r.io.clip.ms,r.io.clip.score.length,r.io.recording],[525,1,null])
 })
 for(const id of ['play_record','play_record_until'])await check(id,async()=>{
  trace.length=0
  const r=await run([...record,E[id]])
  eq(r.wait,id.endsWith('until')?[125,400,525]:[125,400])
  eq(trace.filter(x=>x[0]==='start').map(x=>Math.round(x[1])),[262,262])
 })
 await check('wifi_set',async()=>{
  const r=await run([block('wifi_set',{wifipassword:'dummy-private-value'})])
  eq(r.io.connected,true);eq(JSON.stringify(r.frames).includes('dummy-private-value'),false)
 })
 await check('wifi_disconnect',async()=>eq((await run([E.wifi_set,E.wifi_disconnect])).io.connected,false))
 await check('wifi_reconnect',async()=>eq((await run([E.wifi_set,E.wifi_disconnect,E.wifi_reconnect])).io.connected,true))
 await check('wifi_is_connect',async()=>{
  eq(await val('wifi_is_connect',[E.wifi_set]),true)
  api.sensors.wifiAvailable=false;eq(await val('wifi_is_connect',[E.wifi_set]),false)
 })
 for(const [bus,send,head,read] of [['lan','set_wifi_broadcast','wifi_broadcast_when_received_message','wifi_broadcast_get_value'],['nube','set_cloud_broadcast','when_cloud_broadcast','cloud_broadcast_get_value']]){
  const h={...block(head,{message:'Prueba'}),topLevel:true,next:'dest'}
  await check(head,async()=>eq((await run([show('ok')],{},h,'@'+bus+' prueba')).label.text,'ok'))
  await check(send,async()=>{
   const r=await run([block(send,{message:'PRUEBA'})],{recv:h,dest:set(93)})
   eq(r.vars.n,93);eq(r.io.lastMessage.bus,bus)
  })
  await check(send+'_with_value',async()=>{
   const r=await run([set(8),block(send+'_with_value',{message:'prueba',value:ref('v')})],{
    v:B('data_variable',{},{VARIABLE:'n'}),recv:h,dest:show(ref('r')),r:block(read,{message:'prueba'})})
   eq(r.label.text,8)
  })
  await check(read,async()=>{
   // The value socket is text. Use numeric reporters to test typed delivery.
   const r=(await run([block('set_wifi_broadcast_with_value',{value:ref('a')}),block('set_cloud_broadcast_with_value',{message:'message',value:ref('b')}),show(ref('r'))],{
    a:B('operator_add',{NUM1:30,NUM2:4}),b:B('operator_add',{NUM1:10,NUM2:7}),r:block(read,{message:'message'})
   })).label.text
   eq(r,bus==='lan'?34:17)
  })
 }
 await check('set_wifi_channels',async()=>{
  const sent=E.set_wifi_broadcast_with_value,change=block('set_wifi_channels',{},{channel:'9'})
  eq(await val('wifi_broadcast_get_value',[sent,change]),'')
  eq(await val('wifi_broadcast_get_value',[sent,change,E.set_wifi_channels]),'1')
 })
 await check('speak_with_some_language_3',async()=>{
  const r=await run([block('speak_with_some_language_3',{fieldMenu_1:'es',string_2:'hola'})])
  eq((await run([block('speak_with_some_language_3')])).io.utterance.text,'hello world');eq(r.io.utterance.text,'hola');eq(r.io.utterance.lang,'es')
 })
 const hear=block('speech_recognition_with_time_3',{fieldMenu_1:'spanish',number_2:2})
 await check('speech_recognition_with_time_3',async()=>{
  api.sensors.transcript='adelante'
  const r=await run([hear]);eq(r.wait,[2000]);eq(r.io.speech,'adelante')
 })
 await check('speech_recognition_result',async()=>{
  api.sensors.transcript='izquierda';eq(await val('speech_recognition_result',[hear]),'izquierda')
 })
 await check('translate_to_some_language_2',async()=>{
  eq(await val('translate_to_some_language_2'),'你好')
  eq(await val('translate_to_some_language_2',[],{string_1:'hello',fieldMenu_2:'es'}),'hola')
  eq(await val('translate_to_some_language_2',[],{string_1:'hola',fieldMenu_2:'zh'}),'你好')
 })
 const weather='get_weather_from_internet',air='get_air_quality_from_internet',solar='get_sun_time_from_internet'
 await check(weather,async()=>{
  Object.assign(api.sensors,{high:23,low:-5,humidity:82,weather:'lluvia'})
  eq(await val(weather),23)
  for(const [code,want] of [23,-5,73.4,23,'lluvia',82].entries())
   eq(await val(weather,[],{},{WEATHER_TYPE:String(code)}),want)
  api.sensors.high=0
  eq(await val(weather,[],{},{WEATHER_TYPE:'2'}),32)
 })
 await check(air,async()=>{
  const metrics={aqi:47,pm25:13,pm10:21,co:0.6,so2:4,no2:19}
  Object.assign(api.sensors,metrics)
  eq(await val(air),47)
  for(const [aq_type,want] of Object.entries(metrics))eq(await val(air,[],{},{aq_type}),want)
 })
 await check(solar,async()=>{
  Object.assign(api.sensors,{sunrise:'06:03',sunset:'19:52'})
  for(const [sun_move_type,hour,minute] of [['sunrise',6,3],['sunset',19,52]]){
   eq(await val(solar,[],{},{sun_move_type,time_type:'hour'}),hour)
   eq(await val(solar,[],{},{sun_move_type,time_type:'minute'}),minute)
  }
 })
 const midnight=Date.UTC(2026,11,31,23,45,33)
 const stamp=block('cloud_get_time_data',{},{fieldMenu_1:'UTC+1'})
 await check('BLOCK_1610527804319',async()=>{
  api.sensors.clockMs=midnight;eq(await val('BLOCK_1610527804319',[],{},{fieldMenu_1:'UTC+5:30',fieldMenu_2:'minute'}),15)
 })
 await check('cloud_get_time_data',async()=>{
  api.sensors.clockMs=midnight;eq(await val('cloud_get_time_data',[],{},{fieldMenu_1:'UTC+1'}),'2027-01-01 00:45:33')
 })
 await check('cloud_read_data',async()=>{
  api.sensors.clockMs=midnight;eq(await val('cloud_read_data'),2026)
  const r=await run([show(ref('stamp')),show(ref('year'))],{stamp,year:E.cloud_read_data})
  eq(r.label.text,2027)
 })
}
if(typeof module!=='undefined')module.exports=checkServices
