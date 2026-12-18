// Build offline classroom integration projects from a clean mBot2 project shell.
// Usage: node test/classroom.cjs template.mblock output-directory
const path=require('node:path'),fs=require('node:fs'),{execFileSync}=require('node:child_process')
const examples={...require('./examples.json'),...require('./services.json')},layout=require('./palette.js')
const api=require('./node-api.cjs')
if(!process.argv[2]||!process.argv[3])throw Error('Use a clean .mblock template and a new output directory')
const out=path.resolve(process.argv[3]),template=path.resolve(process.argv[2])
if(fs.existsSync(out)&&fs.readdirSync(out).length)throw Error('Use an empty output directory')
fs.mkdirSync(out,{recursive:true})
const tmp=fs.mkdtempSync(path.join(out,'build-'))
const tar=(...a)=>execFileSync('tar',a,{cwd:tmp,windowsHide:true})
const base=JSON.parse(tar('-xOf',template,'project.json'))
const assets=[...new Set(base.targets.flatMap(t=>[...t.costumes,...t.sounds].map(o=>o.md5ext)))]
if(assets.some(x=>!/^\w+\.(svg|png|wav|mp3)$/i.test(x)))throw Error('Use a clean project template')
tar('-xf',template,'mscratch.json','mblock5',...assets)
const scenarios=[],types=new Set()
if(!base.targets.some(t=>t.name==='mbotneo'))throw Error('The template must contain an mBot2 device')
function build(lang,receiver=false){
 const project=structuredClone(base)
 for(const t of project.targets)for(const k of ['variables','lists','blocks','comments','broadcasts'])t[k]={}
 project.monitors=[]
 const t=project.targets.find(t=>t.name==='mbotneo'),blocks=t.blocks
 t.online=false
 const stage=project.targets.find(t=>t.isStage)
 const en=lang==='EN',z=en?2:0
 let serial=0,stack=0
 const key=()=>'MBS'+lang+String(++serial).padStart(4,'0')
 function ref(kind,name){
  const k=kind+name
  if(kind==='b')t.broadcasts[k]=stage.broadcasts[k]=name
  else if(kind==='l')stage.lists[k]=[name,[]]
  else stage.variables[k]=[name,0]
  return [name,k]
 }
 function B(op,args={},fields={}){
  if(!layout[op])throw Error(op)
  types.add(op)
  const base=examples[op],opcode=base?.opcode??(/^(data_|event_|operator_|control_)/.test(op)&&op!=='operator_casts'?op:'cyberpi.cyberpi_'+op)
  const id=key(),b=blocks[id]={opcode,next:null,parent:null,inputs:{},fields:structuredClone(base?.fields||{}),shadow:false,topLevel:false}
  for(const [k,v] of Object.entries(fields))b.fields[k]=[String(v),null]
  for(const [k,prefix] of Object.entries({BROADCAST_OPTION:'b',VARIABLE:'v',LIST:'l'}))if(b.fields[k])b.fields[k]=ref(prefix,b.fields[k][0])
  const formats=Object.fromEntries((layout[op][3]||'').split(' ').map(k=>k.includes(':')?k.split(':').reverse():[k,'n']))
  const defaults=Object.fromEntries(Object.entries(base?.inputs||{}).map(([k,v])=>[k,v[1][1]]))
  for(let [k,v] of Object.entries({...defaults,...args})){
   const fmt=formats[k]||'n'
   const raw=x=>[fmt==='c'?9:fmt==='t'?10:4,String(x)]
   if(k==='BROADCAST_INPUT'){b.inputs[k]=[1,[11,...ref('b',v)]];continue}
   if(v?.id){
    if(blocks[v.id].parent)throw Error('Reused '+v.id)
    blocks[v.id].parent=id
    b.inputs[k]=/^SUBSTACK|^CONDITION/.test(k)||layout[v.op][0]==='b'?[2,v.id]:[3,v.id,raw(fmt==='t'?'':0)]
   }else if(v?.variable||v?.list){
    types.add(v.list?'data_listcontents':'data_variable')
    b.inputs[k]=[3,v.list?[13,...ref('l',v.list)]:[12,...ref('v',v.variable)],raw(fmt==='t'?'':0)]
   }else if(fmt==='d'){
    const sub=key(),menu=opcode+'_'+k+'_menu'
    blocks[sub]={opcode:menu,next:null,parent:id,inputs:{},fields:{[menu+'_option']:[String(v),null]},shadow:true,topLevel:false}
    b.inputs[k]=[1,sub]
   }else b.inputs[k]=[1,raw(v)]
  }
  return {id,op}
 }
 function chain(...seq){
  for(let i=1;i<seq.length;i++){
   const prev=seq[i-1].id,cur=seq[i].id
   blocks[prev].next=cur;blocks[cur].parent=prev
  }
  return seq[0]
 }
 function start(hat,...seq){
  Object.assign(blocks[hat.id],{topLevel:true,x:36+930*(stack%5),y:45+Math.floor(stack++/5)*1030})
  chain(hat,...seq)
 }
 const hat=msg=>B('event_whenbroadcastreceived',{},{BROADCAST_OPTION:msg})
 const run=(i,title,expected,...seq)=>{
  const name='LAB'+lang+String(i).padStart(2,'0')
  start(hat(name),...seq)
  scenarios.push({lang,i,title,name:name.toLowerCase(),expected})
 }
 const v=(variable='n')=>({variable}),set=(VALUE,VARIABLE='n')=>B('data_setvariableto',{VALUE},{VARIABLE})
 const inc=(VALUE=1,VARIABLE='n')=>B('data_changevariableby',{VALUE},{VARIABLE})
 const xy=(string_2,number_2=5,number_3=10,label=0,inputMenu_4=24)=>B('display_label_show_label_xy_with_size',{string_2,number_2,number_3,inputMenu_4},{fieldMenu_1:label})
 const label=(string_2,inputMenu_4=24)=>B('display_label_show_at_somewhere_with_size',{string_2,inputMenu_4},{fieldMenu_1:0,fieldMenu_2:'center'})
 const wait=(DURATION=.03)=>B('control_wait',{DURATION})
 const loop=(TIMES,...steps)=>B('control_repeat',{TIMES,SUBSTACK:chain(...steps)})
 const branch=(CONDITION,SUBSTACK,SUBSTACK2)=>B(SUBSTACK2?'control_if_else':'control_if',SUBSTACK2?{CONDITION,SUBSTACK,SUBSTACK2}:{CONDITION,SUBSTACK})
 const op=(id,NUM1,NUM2)=>B('operator_'+id,{NUM1,NUM2})
 const cond=(id,OPERAND1,OPERAND2)=>B('operator_'+id,{OPERAND1,OPERAND2})
 const join=(STRING1,STRING2)=>B('operator_join',{STRING1,STRING2})
 const list=(id,args)=>B('data_'+id,args,{LIST:'points'})
 const led=(fieldMenu_1,color_1)=>B('led_show_single_with_color_2',{fieldMenu_1,color_1})
 const send=(BROADCAST_INPUT,async=false)=>B(async?'event_broadcast':'event_broadcastandwait',{BROADCAST_INPUT})
 const topic=n=>'class'+lang+n
 const get=(lan,n)=>B(lan?'wifi_broadcast_get_value':'cloud_broadcast_get_value',{message:topic(n)})
 if(receiver){
  start(hat('LAB'+lang+'RX'),label('ready'))
  for(const [j,id] of ['when_direction_key_press','when_button_press','when_detect_attitude','when_detect_action','when_sensor_value_bigger_or_smaller_than','event_whenflagclicked','event_whenkeypressed'].entries())start(B(id,{},id==='when_button_press'?{fieldMenu_2:'b'}:{}),label('test'+j))

  for(let n=1;n<=3;n++){
   const lan=n!==2
   start(B(lan?'wifi_broadcast_when_received_message':'when_cloud_broadcast',{message:topic(n)}),label(n===3?'ping'+lang:get(lan,n)))
  }
 }else{
 const num=5+z,word=en?'ready':'listo'
 run(1,'Loop first',num,loop(3,B('display_clear'),label(num,32),wait()))
 run(2,'Countdown',1,set(num),loop(num,B('display_clear'),label(v()),wait(),inc(-1)))
 run(3,'Variable coordinates',word,set(word,'text'),set(10+z,'x'),set(25,'y'),B('display_set_brush_with_color',{color_1:'#ef1625'}),xy(v('text'),v('x'),v('y')))
 run(4,'Two labels',4+z,B('display_set_brush_with_r_g_b',{number_1:0,number_2:180,number_3:50}),xy(3+z),B('display_set_brush_with_color',{color_1:'#ff0099'}),xy(4+z,90,10,1))
 run(5,'Console',null,B('console_set_font',{inputMenu_1:16}),B('display_print',{string_2:word}),B('display_println',{string_2:'!'}),B('python_insert',{string_1:'cyberpi.console.print("OK")'}))
 run(6,'Charts and table',null,B('display_rotate_to_2'),B('display_bar_chart_set_interval'),loop(2,B('display_line_chart_add_data',{number_1:num}),B('display_bar_chart_add_data')),B('display_table_add_data_at_row_column_2',{string_3:word}))
 run(7,'Picker and brightness',60+z,led('"all"','#19ac55'),B('set_led_brightness',{number_1:40+z}),B('add_led_brightness',{number_1:20}),label(B('get_led_brightness')))
 run(8,'RGB roll',word,B('show_led'),B('move_led',{led_number:1+z}),B('led_show_single_with_rgb_2',{fieldMenu_1:2,r:255,g:20,b:30}),B('led_off_2',{fieldMenu_1:5}),label(word))
 run(9,'Timed pixels',num,B('play_led_animation_until'),B('led_show_single_with_color_and_time_2',{fieldMenu_1:1,color_1:'#ef1625',number_3:.05}),B('led_show_single_with_rgb_and_time',{fieldMenu_1:2,r:30,g:255,b:20,number_5:.04}),label(num))
 run(10,'External strip',40+z,B('led_show'),B('led_on_with_color'),B('led_on_with_rgb',{fieldMenu_1:'S2',fieldMenu_2:2}),B('led_move_with_cycle'),B('led_off',{fieldMenu_1:'S3',fieldMenu_2:3}),B('led_set_brightness',{number_1:30+z}),B('led_add_brightness'),label(B('led_get_brightness')))
 run(11,'Nested arithmetic',num*3+1,set(num),inc(op('multiply',2,v())),label(op('add',v(),1)))
 run(12,'List edits',word,list('deletealloflist'),list('addtolist',{ITEM:'b'}),list('insertatlist',{INDEX:1,ITEM:'a'}),list('replaceitemoflist',{INDEX:2,ITEM:word}),list('deleteoflist',{INDEX:1}),label(list('itemoflist',{INDEX:1})))
 run(13,'List positions',2,list('deletealloflist'),list('addtolist',{ITEM:'a'}),list('addtolist',{ITEM:word}),list('showlist'),branch(list('listcontainsitem',{ITEM:word}),xy(list('lengthoflist'))),list('hidelist'),xy(list('itemnumoflist',{ITEM:word}),5,60,1))
 run(14,'Text operators','B'+(4+z),set('mBot'+'2'.repeat(z)),branch(B('operator_contains',{STRING1:v(),STRING2:'Bot'}),label(join(B('operator_letter_of',{LETTER:2,STRING:v()}),B('operator_length',{STRING:v()}))),label('bad')))
 run(15,'Math and bounds',num,set(B('operator_random',{FROM:num+1,TO:num})),B('data_showvariable',{},{VARIABLE:'n'}),B('data_hidevariable',{},{VARIABLE:'n'}),branch(cond('and',cond('gt',v(),num-1),cond('lt',v(),num+2)),label(B('operator_round',{NUM:op('divide',B('operator_mathop',{NUM:-(num*2),},{OPERATOR:'abs'}),2)}))))
 run(16,'List contents','AB'+z,list('deletealloflist'),list('addtolist',{ITEM:'A'}),list('addtolist',{ITEM:'B'}),list('addtolist',{ITEM:String(z)}),label({list:'points'}))
 run(17,'Repeat until',num,set(0),B('control_repeat_until',{CONDITION:cond('gt',v(),num-1),SUBSTACK:inc()}),label(v()))
 run(18,'While and wait',0,set(num),B('control_if_repeat_new',{CONDITION:cond('gt',v(),0),SUBSTACK:inc(-1)}),B('control_wait_until',{CONDITION:cond('equals',v(),0)}),label(v()))
 run(19,'Continue and break',num-1,set(0),B('control_for_new',{start:1,end:num,step:1,SUBSTACK:chain(branch(cond('equals',v('i'),2),B('control_continue_new')),inc())},{VARIABLE:'i'}),B('control_forever',{SUBSTACK:chain(label(v()),B('control_break_new'))}))
 run(20,'Nested loops',num*2,set(0),loop(2,loop(num,inc()),wait()),label(v()))
 run(21,'Else only',word,set(num),B('control_if_else',{CONDITION:cond('lt',v(),0),SUBSTACK2:label(word)}))
 run(22,'Parity',1,set(num),branch(cond('or',cond('equals',v(),0),B('operator_not',{OPERAND:cond('equals',op('mod',v(),2),0)})),label(op('mod',v(),2)),label('bad')))
 run(23,'Broadcast and wait',num+1,set(num),send('point'),label(v()))
 start(hat('point'),wait(),inc())
 run(24,'Unanswered broadcast',word,send('sprite',true),label(word))
 run(25,'Parallel receivers',num+3,set(num),send('score'),label(v()))
 start(hat('score'),wait(.04),inc(2));start(hat('score'),inc())
 run(26,'Asynchronous delivery',num+2,set(num),send('later',true),inc(),wait(.12),label(v()))
 start(hat('later'),wait(.02),inc())
 run(27,'Nested messages',num*2,set(num),send('double'),label(v()))
 start(hat('double'),send('multiply'));start(hat('multiply'),set(op('multiply',v(),2)))
 run(28,'Two counters',4,set(1,'left'),set(5,'right'),send('meet'),xy(v('left'),40,35),xy(v('right'),75,35,1))
 start(hat('meet'),loop(2,wait(.02),inc(1,'left')));start(hat('meet'),wait(.07),inc(-1,'right'))
 run(29,'Drive and turn',word,B('set_para'),B('follow_mblock_sprite'),B('move_straight_with_cm_and_inch',{POWER:num}),B('cw_and_ccw_with_angle',{ANGLE:90}),label(word))
 run(30,'Timed motor drive',word,B('move_direction_with_time',{POWER:num,TIME:.1}),B('move_direction_with_rpm',{POWER:num}),wait(.1),B('encoder_motor_stop'),label(word))
 run(31,'Encoder readout',20+z,B('encoder_motor_lock_and_unlock'),B('encoder_motor_reset_angle'),B('encoder_motor_set_with_time',{LEFT_POWER:20,number_3:.1}),B('encoder_motor_set_with_time_angle_and_circle',{LEFT_POWER:30}),xy(B('encoder_motor_get_angle')),B('encoder_motor_set',{LEFT_POWER:20+z}),xy(B('encoder_motor_get_speed'),8,55,1),B('encoder_motor_stop'))
 run(32,'Differential motors',30+z,B('encoder_motor_drive_speed2',{LEFT_POWER:num,RIGHT_POWER:-num}),wait(.06),B('encoder_motor_drive_power',{LEFT_POWER:10,number_2:-10}),wait(.06),B('encoder_motor_stop'),B('motor_driver_power_cw'),B('motor_set_power_cw',{number_2:20+z}),B('motor_add_power_cw'),label(B('motor_get_power_cw')),B('motor_stop_power'))
 run(33,'Servo limit',100+z,B('servo_driver'),B('servo_set_angle',{angle:90+z}),B('servo_add_angle'),label(B('servo_get_angle')),B('servo_release_angle'),B('servo_reset_angle_to_zero'))
 const us=(id,args)=>B('mbuild_ultrasonic2_'+id,args)
 run(34,'Distance and light',70+z,branch(us('out_of_range'),xy('far'),xy(us('get_distance'))),us('set_bri',{bv:50+z}),us('add_bri'),xy(us('get_bri'),10,50,1),us('show_emotion'),us('off_led'))
 run(35,'RGB masks',num+2,set(num),branch(B('get_sta_with_inputMenu'),inc()),branch(B('BLOCK_1618364921511'),inc()),xy(B('BLOCK_1618397596925')),xy(B('BLOCK_1618397679204'),10,40,1),xy(v(),10,70,2))
 run(36,'Line decisions',z,B('BLOCK_1618382823173'),B('BLOCK_1626250042594'),B('BLOCK_1663048571053'),B('BLOCK_1663048571165'),set(B('get_rgb_gray_light')),branch(B('is_line_and_background'),label('line'),label(op('add',B('get_off_track'),z))),B('BLOCK_1620904215289'))
 run(37,'Digital and analog',2.5+z/2,B('pin_write_digtial'),branch(B('pin_is_high'),xy(B('pin_read_digtial'))),B('pin_set_pwm_with_duty_and_frquency',{PWM_value:50+z*10}),xy(B('pin_use_5V_read_digtial'),10,50,1))
 run(38,'Ambient alarm',50+z,B('button_count_reset'),B('direction_key_count_reset'),set(op('add',B('button_count'),B('direction_key_count'))),branch(cond('or',B('button_press'),B('direction_key_press')),label('key'),label(op('add',op('subtract',B('brightness'),B('loudness')),z))))
 run(39,'Record and replay',30+z,B('set_volume',{number_1:25+z}),B('add_volume',{number_1:5}),B('start_record'),B('play_buzzer_tone',{number_2:440}),wait(.08),B('stop_audio'),B('play_buzzer_tone_with_time',{number_1:550,number_2:.1}),B('stop_record'),B('play_record_until'),B('play_record'),label(B('get_volume')))
 run(40,'Rhythm and speed',110+z,B('set_volume',{number_1:15}),B('set_audio_speed',{number_1:100+z}),B('add_audio_speed'),B('play_audio_3'),wait(.05),B('play_audio_until_3'),B('play_music_with_tone_and_note_2'),B('play_music_with_note'),label(B('get_audio_speed')))
 run(41,'Speech and translation',en?'hello':'hola',B('set_volume',{number_1:25}),B('speech_recognition_with_time_3',{number_2:.1}),set(B('speech_recognition_result'),'speech'),B('speak_with_some_language_3',{fieldMenu_1:en?'en':'es',string_2:en?'Hello':'Hola'}),label(B('translate_to_some_language_2',{string_1:en?'hola':'hello',fieldMenu_2:en?'en':'es'})))
 run(42,'LAN payload',61+z,B('set_wifi_channels'),B('set_wifi_broadcast_with_value',{message:topic(1),value:String(61+z)}),label(get(true,1)))
 run(43,'Cloud payload',83+z,B('set_cloud_broadcast',{message:'init'}),B('set_cloud_broadcast_with_value',{message:topic(2),value:String(83+z)}),label(get(false,2)))
 run(44,'LAN ping',word,B('set_wifi_broadcast',{message:topic(3)}),label(word))
 run(45,'Weather station',74+z,B('wifi_set',{ssid:'classroom',wifipassword:''}),B('wifi_disconnect'),B('wifi_reconnect'),branch(B('wifi_is_connect'),label(op('add',op('add',B('get_weather_from_internet'),B('get_air_quality_from_internet')),op('add',B('get_sun_time_from_internet'),z))),label('bad')))
 run(46,'Clock',new Date().getUTCFullYear()+z,B('timer_reset'),wait(.04),set(B('cloud_get_time_data'),'time'),branch(cond('gt',B('timer_get'),0),xy(B('BLOCK_1610527804319'))),xy(op('add',B('cloud_read_data'),z),10,60,1))
 run(47,'Orientation',num,set(op('add',B('axis_acceleration'),B('axis_angle_speed'))),B('reset_axis_rotation_angle'),B('reset_yaw'),inc(B('axis_rotation_angle')),label(op('add',v(),num)))
 run(48,'Gesture counter',num,branch(cond('or',B('detect_attitude'),B('detect_action')),label('move'),set(op('add',B('shaked_value'),B('wave_speed')))),inc(op('add',B('wave_angle'),B('tilt_degree'))),label(op('add',v(),num)))
 run(49,'Battery and conversion',100+z,set(B('name'),'device'),branch(B('makex_mode'),label('auto'),label(op('add',B('battery_macaddress_blename_and_so_on'),B('operator_casts',{string_2:String(z+.9)},{fieldMenu_1:'int'})))))
 run(50,'Restart and stop',word,set(num),B('restart'))
 start(B('when_launch'),label(word),B('control_stop',{},{STOP_OPTION:'all'}))
 }
 const dest=path.join(out,lang+(receiver?'-peer':'')+'.mblock')
 fs.writeFileSync(path.join(tmp,'project.json'),JSON.stringify(project))
 tar('-a','-cf',dest+'.zip','project.json','mscratch.json','mblock5',...assets)
 fs.renameSync(dest+'.zip',dest)
 return blocks
}
async function main(){
 for(const lang of ['ES','EN']){
  const blocks=build(lang)
  build(lang,true)
  const graph=api.compileGraph(blocks)
  for(const test of scenarios.filter(s=>s.lang===lang)){
   let state
   const frames=[]
   api.resetLab()
   api.labTrace.start(1)
   try{
    await api.interpret(graph.program(test.name),s=>{state=s;if(s.label&&frames.at(-1)!==s.label.text)frames.push(s.label.text)},async ms=>{api.labTrace.ms+=ms},()=>true,n=>graph.program(n))
    if(test.expected!==null&&String(state.label?.text)!==String(test.expected))throw Error('wanted '+test.expected+' got '+state.label?.text)
    test.labels=[...state.labels.values()].filter(l=>l.id!=='@voz').map(l=>[String(l.text),l.x,l.y,l.size,l.color])
    test.frames=frames.map(String)
    test.motion=[state.dx,state.dy,state.angle]
    test.led=state.led
    if(test.i===10)test.strips=state.hw.strips
    test.light=state.light
    const {cells,bars,line,rotation,interval,servo,ultrasonic,motors,lock,pins,brightness,monitors}=state.hw
    test.hw={cells,bars,line,rotation,interval,servo,ultrasonic,motors,lock,pins,brightness,monitors}
   }catch(e){console.error(lang,test.i,e.message);process.exitCode=1}
  }
 }
 const missing=Object.keys(layout).filter(k=>!types.has(k))
 if(missing.length||scenarios.length!==100||new Set(scenarios.map(t=>t.name)).size!==100)throw Error('Incomplete classroom set '+missing)
 console.log(scenarios.length+' scenarios, '+types.size+' types included in the projects')
 fs.writeFileSync(path.join(out,'plan.json'),JSON.stringify(scenarios))
 if(process.exitCode)return
 // A separate unpacked build keeps the diagnostic UI out of the release.
 const target=path.join(out,'lab-extension')
 const original=path.resolve(__dirname,'..','extension')
 fs.cpSync(original,target,{recursive:true})
 const simulator=path.join(target,'simulator.js')
 const panel=fs.readFileSync(path.join(__dirname,'classroom-panel.js'),'utf8').replace('__PLAN__',()=>JSON.stringify(scenarios))
 const src=fs.readFileSync(simulator,'utf8')
 const hook='capture();setInterval'
 if(!src.includes(hook)||src.includes('classroom100'))throw Error('Review simulator hooks before running')
 fs.writeFileSync(simulator,src.replace(hook,()=>panel+'\n'+hook))
 const manifest=path.join(target,'manifest.json')
 const data=JSON.parse(fs.readFileSync(manifest,'utf8'))
 data.name+=' (classroom QA)'
 fs.writeFileSync(manifest,JSON.stringify(data,null,2))
 console.log('Local QA copy ready in '+target)
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>fs.rmSync(tmp,{recursive:true}))
