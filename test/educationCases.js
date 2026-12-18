// The fixtures preserve mBlock's field/input split, including its legacy spellings.
async function educationCases({examples:E,run,api,test,eq,B,ref,show,set,inc}){
 const mod=(id,changes)=>{
  const b=structuredClone(E[id])
  for(const [k,v] of Object.entries(changes)){
   if(b.fields[k])b.fields[k][0]=v
   else b.inputs[k]=typeof v==='object'?[2,v.ref]:[1,[10,v]]
  }
  return b
 }
 const result=async(id,before=[],block=E[id],after=[])=>run([...before,block,...after])
 const action=(id,key,want,before=[],block,after)=>test(id,async()=>{
  const r=await result(id,before,block,after)
  eq(typeof key==='function'?key(r):r.hw[key],want)
 })
 const read=(id,want,before=[],values={},block=E[id],after=[])=>test(id,async()=>{
  const s=api.sensors,backup={...s}
  try{
   Object.assign(s,values)
   const r=await run([...before,show(ref('r')),...after],{r:block})
   eq(r.label.text,want)
  }finally{for(const k of Object.keys(values))if(!(k in backup))delete s[k];Object.assign(s,backup)}
 })
 await action('motor_set_power_cw','motors',[50,50])
 await action('motor_add_power_cw','motors',[60,50],[E.motor_set_power_cw],mod('motor_add_power_cw',{fieldMenu_1:'M1'}))
 await action('motor_driver_power_cw','motors',[50,-70],[],mod('motor_driver_power_cw',{number_2:-70}))
 await read('motor_get_power_cw',50,[E.motor_driver_power_cw])
 await action('motor_stop_power','motors',[0,0],[E.motor_driver_power_cw])
 await action('servo_set_angle','servo',[90,90,90,90])
 await action('servo_add_angle','servo',[90,90,90,100],[E.servo_set_angle],mod('servo_add_angle',{fieldMenu_1:'S4'}))
 await action('servo_driver','servo',[90,70,90,90],[],mod('servo_driver',{number_2:70}))
 await read('servo_get_angle',90,[E.servo_driver])
 await action('servo_release_angle','servo',[null,null,null,null],[E.servo_driver])
 await action('servo_reset_angle_to_zero','servo',[0,0,0,0],[E.servo_driver])
 await action('led_show',r=>r.hw.strips[1][7],[249,249,249])
 await action('led_on_with_color',r=>r.hw.strips[2].slice(0,2),[null,[239,22,37]],[],mod('led_on_with_color',{fieldMenu_1:'S3',fieldMenu_2:2}))
 await action('led_on_with_rgb',r=>r.hw.strips[3][14],[255,0,0])
 await action('led_move_with_cycle',r=>r.hw.strips[0].slice(0,2),[null,[255,0,0]],[mod('led_on_with_rgb',{fieldMenu_2:1})])
 await action('led_off',r=>r.hw.strips.flat().every(v=>v===null),true,[E.led_on_with_color])
 await action('led_set_brightness','brightness',[30,30,30,30])
 await action('led_add_brightness','brightness',[40,40,40,40],[E.led_set_brightness])
 await read('led_get_brightness',30,[E.led_set_brightness])
 await action('pin_write_digtial','pins',[1,1,1,1])
 for(const id of ['pin_is_high','pin_read_digtial','pin_use_5V_read_digtial'])await read(id,id==='pin_is_high'?true:id==='pin_use_5V_read_digtial'?5:1,[E.pin_write_digtial])
 await action('pin_set_pwm_with_duty_and_frquency',r=>r.hw.pwm[0],{duty:50,hz:2000})
 const us='mbuild_ultrasonic2_',on=E[us+'set_bri']
 await read(us+'out_of_range',true,[],{distancia:301})
 await read(us+'get_bri',50,[on])
 await action(us+'set_bri','ultrasonic',Array(8).fill(50))
 await action(us+'add_bri','ultrasonic',[70,50,50,50,50,50,50,50],[on],mod(us+'add_bri',{order:1}))
 await action(us+'off_led','ultrasonic',Array(8).fill(0),[on])
 await action(us+'show_emotion',r=>[r.hw.emotion,r.hw.ultrasonic.filter(Boolean).length],['sleepy',4])
 await read('get_sta_with_inputMenu',true,[],{mask:9})
 await read('BLOCK_1618397596925',2,[],{mask:13})
 await read('BLOCK_1618364921511',false,[],{mask:9})
 await read('BLOCK_1618397679204',9,[],{mask:9})
 await read('is_line_and_background',true,[],{mask:1})
 await read('get_rgb_gray_light',193,[],{R2_red:193})
 await read('get_off_track',-42,[],{linea:-42})
 await action('BLOCK_1618382823173','fill','green')
 await action('BLOCK_1620904215289','fill',null,[E.BLOCK_1618382823173])
 await action('BLOCK_1626250042594','target',{rgb:[0,0,0],tolerance:50})
 await action('BLOCK_1663048571053','reference',[0,0,0,0])
 await action('BLOCK_1663048571165','mode','standard')
 await action('display_line_chart_add_data','line',[72,50],[mod('display_line_chart_add_data',{number_1:72})])
 await action('display_bar_chart_set_interval','interval',8,[],mod('display_bar_chart_set_interval',{number_3:8}))
 await action('display_bar_chart_add_data','bars',[50])
 await action('display_table_add_data_at_row_column_2','cells',{'0,0':'excel_content'})
 await action('display_rotate_to_2','rotation',-90)
 await action('show_led',r=>r.led[0],[208,2,27])
 await action('move_led',r=>r.led[1],[208,2,27],[E.show_led])
 await action('play_led_animation_until',r=>[r.wait.length,r.frames[0].led[0],r.frames[1].led[0],r.led[0]],[7,[208,2,27],[189,16,224],null])
 for(const [id,key,tag] of [['variable','VARIABLE','v'],['list','LIST','l']]){
  const open=B('data_show'+id,{},{[key]:'total'})
  await action('data_show'+id,'monitors',[tag+'total'],[],open)
  await action('data_hide'+id,'monitors',[],[open],B('data_hide'+id,{},{[key]:'total'}))
 }

 for(const [id,name] of Object.entries({when_direction_key_press:'@mando up',when_detect_attitude:'@postura tiltleft',when_detect_action:'@acción waveleft',when_sensor_value_bigger_or_smaller_than:'@sensor light_sensor greater 50',event_whenkeypressed:'@tecla space'})){
  await test(id,async()=>eq((await run([show('ok')],{},E[id],name)).label.text,'ok'))
 }
 await test('control_for_new',async()=>{
  for(const [start,end,step,want] of [[0,4,1,[5,4]],[5,1,-2,[3,1]],[1,0,1,[0,undefined]]]){
   const f=mod('control_for_new',{start,end,step,SUBSTACK:ref('inc')})
   const r=await run([set(0),f],{inc})
   eq([r.vars.n,r.vars.i],want)
  }
 })
 await test('restart',async()=>{
  const head=B('event_whenbroadcastreceived',{},{BROADCAST_OPTION:'boot'})
  const boot={...B('event_whenflagclicked'),topLevel:true,next:'after'}
  const r=await run([set(99),show('A'),E.restart,set(1)],{boot,after:show('B')},head,'boot')
  eq([r.label.text,Object.keys(r.vars)],['B',[]])
 })
 await test('python_insert',async()=>{
  eq((await run([E.python_insert])).labels.get('@print0').text,'hello world')
  let rejected=false
  try{await run([mod('python_insert',{string_1:'import math'})])}catch(e){rejected=/Python parcial/.test(e.message)}
  eq(rejected,true)
 })
 await read('detect_attitude',true,[],{attitude:'tiltforward'})
 await read('detect_action',true,[],{action:'waveup'})
 for(const id of ['shaked_value','wave_angle','wave_speed'])await read(id,33,[],{[id]:33})
 for(const id of ['axis_acceleration','axis_angle_speed','axis_rotation_angle'])await read(id,-9,[],{[id+'_x']:-9})
 await read('tilt_degree',25,[],{tilt_up:25})
 for(const [id,a] of [['reset_axis_rotation_angle','x'],['reset_yaw','z']])await read(id,0,[E[id]],{['axis_rotation_angle_'+a]:41},mod('axis_rotation_angle',{axis:a}))
 await read('direction_key_press',true,[],{direction:'middle'})
 for(const [id,k] of [['direction_key_count','middle'],['button_count','a']]){
  await read(id,3,[],{['count_'+k]:3})
  await read(id+'_reset',0,[E[id+'_reset']],{['count_'+k]:3},E[id])
 }
 await read('name','mBot2 Simulator')
 await read('battery_macaddress_blename_and_so_on',63,[],{battery:63})
 await read('makex_mode',true,[],{makex:'auto'})
 await read('makex_mode',false,[],{makex:'manual'})
 const stop=E.encoder_motor_stop,start=E.encoder_motor_set,timed=E.encoder_motor_set_with_time
 await action('encoder_motor_set_with_time',r=>[Math.round(r.hw.angle[0]),Math.round(r.wait.reduce((a,b)=>a+b,0)),r.hw.rpm],[300,1000,[0,0]])
 await action('encoder_motor_set',r=>r.frames[0].hw.rpm,[50,0],[],start,[B('control_wait',{DURATION:0.1}),stop])
 await action('encoder_motor_set_with_time_angle_and_circle',r=>r.hw.angle.map(Math.round),[180,0])
 await action('encoder_motor_drive_power',r=>r.frames[0].hw.rpm,[100,100],[],E.encoder_motor_drive_power,[B('control_wait',{DURATION:0.1}),stop])
 await read('encoder_motor_get_speed',50,[start],{},E.encoder_motor_get_speed,[stop])
 await test('encoder_motor_get_angle',async()=>eq(Math.round((await run([timed,show(ref('r'))],{r:E.encoder_motor_get_angle})).label.text),300))
 await read('encoder_motor_reset_angle',0,[timed,E.encoder_motor_reset_angle],{},E.encoder_motor_get_angle)
 await action('encoder_motor_lock_and_unlock','lock',[true,false])
 await action('set_para','para','set_auto')
 await action('follow_mblock_sprite',r=>[r.hw.sprite.name,Math.round(r.hw.sprite.y)],['Panda',20],[],E.follow_mblock_sprite,[E.move_straight_with_cm_and_inch])
}
if(typeof module!=='undefined')module.exports=educationCases
