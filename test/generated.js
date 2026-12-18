// Seed + case number are sufficient to recreate a failure without saving projects.
function generateProgram(seed,index,examples){
 const family=index%40
 const sensors={clockMs:Date.UTC(2026,11,18,14)}
 let event='@inicio'
 let bits=(seed+Math.imul(index+1,0x9e3779b9))>>>0
 const rand=n=>{
  bits^=bits<<13;bits^=bits>>>17;bits^=bits<<5
  return (bits>>>0)%n
 }
 const pick=a=>a[rand(a.length)]
 const names=['n','x','grande','1','5','brillo','espera','cambia','repite','a','y','avanza','envia','parar todo','__proto__','constructor','set','answer','show label','mientras se repite','color de pincel']
 const name=pick(names),list='puntos',a=1+rand(75),n=1+rand(6),delta=1+rand(6)
 const x=rand(110),y=rand(95),size=pick([12,16,24,32]),id=String(1+rand(4))
 const blocks={}
 let next=0
 function B(op,args={},fields={}){
  const key='b'+next++
  const base=examples[op]
  const opcode=base?.opcode??(/^(data_|event_|operator_|control_)/.test(op)&&op!=='operator_casts'?op:
   /^(servo_|encoder_|move_straight|cw_and|led_on_|led_move_|led_off$|led_set_|led_get_)/.test(op)?'mbot2.mbot2_'+op :op==='operator_casts'?'cyberpi.cyberpi_operator_casts':'cyberpi.cyberpi_'+op)
  const inputs={...base?.inputs}
  for(const [k,v] of Object.entries(args))inputs[k]=typeof v==='object'?[2,v.key]:[1,[typeof v==='number'?4:10,String(v)]]
  blocks[key]={opcode,inputs,fields:{...base?.fields,...Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,[v,null]]))}}
  return {key}
 }
 function chain(...seq){
  for(let i=1;i<seq.length;i++)blocks[seq[i-1].key].next=seq[i].key
  return seq[0]
 }
 function start(hat,...seq){blocks[hat.key].topLevel=true;chain(hat,...seq)}
 const flag=family===26?null:B('event_whenflagclicked')
 const v=()=>B('data_variable',{},{VARIABLE:name})
 const set=VALUE=>B('data_setvariableto',{VALUE},{VARIABLE:name})
 const inc=()=>B('data_changevariableby',{VALUE:delta},{VARIABLE:name})
 const calc=(op,NUM1,NUM2)=>B('operator_'+op,{NUM1,NUM2})
 const cond=(op,OPERAND1,OPERAND2)=>B('operator_'+op,{OPERAND1,OPERAND2})
 const loop=(TIMES,...seq)=>B('control_repeat',{TIMES,SUBSTACK:chain(...seq)})
 const label=(string_2,labelId=id)=>B('display_label_show_label_xy_with_size',
  {string_2,number_2:x,number_3:y,inputMenu_4:size},{fieldMenu_1:labelId})
 const L=(op,args)=>B('data_'+op,args,{LIST:list})
 const check=(got,want)=>{if(JSON.stringify(got)!==JSON.stringify(want))throw Error('expected '+JSON.stringify(want)+' got '+JSON.stringify(got))}
 let verify
 const otherId=String(+id+1)
 const near=(got,want)=>{if(!Number.isFinite(got)||Math.abs(got-want)>1e-6)throw Error('expected '+want+' got '+got)}
 const wait=ms=>B('control_wait',{DURATION:ms/1000})
 const clamp=(t,min,max)=>Math.min(max,Math.max(min,t))
 const join=(STRING1,STRING2)=>B('operator_join',{STRING1,STRING2})
 switch(family){
  case 0:{
   const times=1+rand(3)
   const paint=B('display_set_brush_with_r_g_b',{number_1:x,number_2:y,number_3:a})
   start(flag,set(a),loop(times,loop(n,B('display_clear'),paint,label(v()),inc())))
   verify=(s,frames)=>{
    check(s.vars[name],a+times*n*delta)
    check(frames.map(f=>f[0]),Array.from({length:times*n},(_,i)=>a+i*delta))
    check([s.label.x,s.label.y,s.label.size],[x,y,size])
   }
   break
  }
  case 1:{
   const useWhile=rand(2),limit=a+n*delta
   const c=cond(useWhile?'lt':'equals',v(),limit)
   const guard=B('operator_and',{OPERAND1:cond('gt',v(),a),OPERAND2:B('operator_not',{OPERAND:cond('lt',v(),limit)})})
   const result=calc('mod',calc('multiply',v(),x),y+1)
   start(flag,set(a),B(useWhile?'control_if_repeat_new':'control_repeat_until',{CONDITION:c,SUBSTACK:inc()}),
    B('control_if_else',{CONDITION:guard,SUBSTACK:label(result),SUBSTACK2:label('wrong')}))
   verify=s=>check(s.label.text,(limit*x)%(y+1))
   break
  }
  case 2:{
   const literal=pick(names),k=1+rand(2)
   const first=L('addtolist',{ITEM:literal}),second=L('addtolist',{ITEM:'b'+x})
   const pos=rand(2)?k:v()
   const item=L('itemoflist',{INDEX:pos})
   start(flag,set(k),first,second,L('insertatlist',{INDEX:k,ITEM:'insert '+y}),label(item),
    L('deleteoflist',{INDEX:k}),label(L('listcontents'),String(+id+1)))
   verify=s=>{
    check(s.labels.get(id)?.text,'insert '+y)
    check(s.label.text,literal+' b'+x)
   }
   break
  }
  case 3:{
   const rgb=[rand(256),rand(256),rand(256)]
   const color='#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join(''),led=1+rand(5)
   const on=rand(2)?B('led_show_single_with_color_2',{fieldMenu_1:led,color_1:color}):
    B('led_show_single_with_rgb_2',{fieldMenu_1:led,r:rgb[0],g:rgb[1],b:rgb[2]})
   start(flag,set(a),on,B('set_led_brightness',{number_1:v()}),B('add_led_brightness',{number_1:x}),
    B('display_set_brush_with_color',{color_1:color}),label(B('get_led_brightness')))
   verify=s=>{check(s.led[led-1],rgb);check([s.label.text,s.label.color],[Math.min(100,a+x),color])}
   break
  }
  case 4:{
   const k=rand(4),p='S'+(k+1),angle=rand(181),pixel=1+rand(15)
   const port={fieldMenu_1:p}
   start(flag,set(angle),B('servo_set_angle',{...port,angle:v()}),B('servo_add_angle',{...port,angle:delta}),
    B('led_on_with_rgb',{...port,fieldMenu_2:pixel,r:x,g:y,b:a}),
    B('led_move_with_cycle',{...port,number_2:-n,number_3:15}),label(B('servo_get_angle',port)))
   verify=s=>{check(s.label.text,Math.min(180,angle+delta));check(s.hw.strips[k][(pixel-1-n+15)%15],[x,y,a])}
   break
  }
  case 5:{
   const msg=rand(2)?pick(names)+' '+a:pick(names)
   const send=B('event_broadcastandwait',{BROADCAST_INPUT:msg})
   start(flag,set(a),B('event_broadcast',{BROADCAST_INPUT:'unhandled '+x}),loop(n,send),label(v()))
   start(B('event_whenbroadcastreceived',{},{BROADCAST_OPTION:msg}),inc(),
    label(B('operator_join',{STRING1:'n=',STRING2:v()}),String(+id+1)))
   verify=s=>{check(s.label.text,a+n*delta);check(s.labels.get(String(+id+1))?.text,'n='+(a+n*delta))}
   break
  }
  case 6:{
   const left=x-55,right=y-47
   start(flag,set(left),B('encoder_motor_drive_speed2',{LEFT_POWER:v(),RIGHT_POWER:right}),
    B('control_wait',{DURATION:n/100}),B('encoder_motor_stop',{},{fieldMenu_1:'ALL'}),
    label(B('encoder_motor_get_angle',{inputMenu_1:pick(['EM1','EM2'])})))
   verify=s=>{
    check(s.hw.rpm,[0,0])
    for(const [i,power] of [left,right].entries())if(Math.abs(s.hw.angle[i]-power*n*.06)>1e-6)throw Error('encoder '+i)
   }
   break
  }
  case 7:{
   const literal=pick(names),pass=rand(2),cmp=cond('gt',v(),pass?a-1:a)
   const other=label(literal)
   const yes=label('ok '+x)
   const branch=rand(2)?{SUBSTACK:yes}:{}
   start(flag,set(a),label('before'),B('control_if_else',{CONDITION:cmp,...branch,SUBSTACK2:other}),
    B('display_label_show_at_somewhere_with_size',{string_2:B('operator_join',{STRING1:'!',STRING2:v()}),inputMenu_4:size},
     {fieldMenu_1:String(+id+1),fieldMenu_2:'center'}))
   verify=s=>{check(s.labels.get(id)?.text,pass?(branch.SUBSTACK?'ok '+x:'before'):literal);check(s.label.text,'!'+a)}
   break
  }
  case 8:{
   const volume=rand(101),speed=25+rand(176)
   start(flag,B('set_audio_speed',{number_1:speed}),B('add_audio_speed',{number_1:x-55}),
    B('set_volume',{number_1:volume}),B('add_volume',{number_1:y-50}),
    label(B('get_audio_speed')),label(B('get_volume'),otherId))
   verify=s=>check([s.labels.get(id).text,s.label.text],[clamp(speed+x-55,25,200),clamp(volume+y-50,0,100)])
   break
  }
  case 9:{
   const hz=100+rand(1800),ms=10*n
   start(flag,B('start_record'),B('play_buzzer_tone',{number_2:hz}),wait(ms),
    B('stop_audio'),B('play_buzzer_tone_with_time',{number_1:hz+a,number_2:delta/100}),
    B('stop_record'),B(pick(['play_record','play_record_until'])),label(x+' Hz'))
   verify=s=>check(s.io.clip.score.map(row=>row.slice(0,3)),[[0,hz,ms],[ms,hz+a,delta*10]])
   break
  }
  case 10:{
   const midi=30+rand(55),beats=pick([.25,.5,1,2]),speed=25+rand(176)
   start(flag,B('set_audio_speed',{number_1:speed}),B('start_record'),
    B('play_music_with_tone_and_note_2',{number_1:midi,number_2:beats}),
    B('play_music_with_note',{number_3:n/4}),B('stop_record'),label(a+' beats'))
   verify=s=>{
    check(s.io.clip.ms,Math.round(beats*500/(speed/100))+Math.round(n*125/(speed/100)))
    near(s.io.clip.score[0][1],440*2**((midi-69)/12))
   }
   break
  }
  case 11:{
   const vol=1+rand(100),ms=10*n
   start(flag,B('set_volume',{number_1:vol}),B('start_record'),B('play_audio_3'),wait(ms),
    B('play_audio_until_3'),B('stop_record'),label('clip '+x+'-'+a))
   verify=s=>check([s.io.clip.ms,s.io.clip.score.length,s.io.volume],[ms+330,4,vol])
   break
  }
  case 12:{
   const pixel=1+rand(5),rgb=[rand(256),rand(256),rand(256)]
   const code='#'+rgb.map(t=>t.toString(16).padStart(2,'0')).join('')
   start(flag,B('play_led_animation_until'),B('show_led'),B('move_led',{led_number:delta}),
    B('led_show_single_with_color_and_time_2',{fieldMenu_1:pixel,color_1:code,number_3:n/100}),
    B('led_show_single_with_rgb_and_time',{fieldMenu_1:'all',r:x,g:y,b:a,number_5:delta/100}),
    B('led_off_2',{fieldMenu_1:pixel}))
   verify=(s,frames,run)=>{
    check(run.leds.at(-3)[pixel-1],rgb)
    check(run.leds.at(-2)[0],[x,y,a])
    check(s.led,Array(5).fill(null))
   }
   break
  }
  case 13:{
   const text=pick(['7','a','B','ñ','5','+','0'])
   start(flag,B('console_set_font',{inputMenu_1:size}),B('display_print',{string_2:text}),
    B('display_println',{string_2:String(a)}),B('python_insert',{string_1:'cyberpi.console.print("'+x+'-'+y+'")'}))
   verify=s=>check([...s.labels.values()].map(l=>[l.text,l.size]),[[text+a,size],[x+'-'+y,size]])
   break
  }
  case 14:{
   const row=1+rand(6),col=1+rand(6)
   start(flag,B('display_rotate_to_2'),B('display_bar_chart_set_interval',{number_3:delta}),
    loop(n,B('display_line_chart_add_data',{number_1:x}),B('display_bar_chart_add_data',{number_1:y})),
    B('display_table_add_data_at_row_column_2',{string_3:'x'+a,fieldMenu_1:row,fieldMenu_2:col}))
   verify=s=>check([s.hw.rotation,s.hw.interval,s.hw.line,s.hw.bars,s.hw.cells[(row-1)+','+(col-1)]],
    [-90,delta,Array(n).fill(x),Array(n).fill(y),'x'+a])
   break
  }
  case 15:{
   const axis=pick(['x','y','z']),acc=x-50,rate=y-50
   Object.assign(sensors,{['axis_acceleration_'+axis]:acc,['axis_angle_speed_'+axis]:rate,['axis_rotation_angle_'+axis]:a})
   const read=op=>B(op,{},{axis})
   start(flag,label(calc('multiply',calc('add',read('axis_acceleration'),read('axis_angle_speed')),a)),B('reset_axis_rotation_angle'),
    label(read('axis_rotation_angle'),otherId),B('reset_yaw'))
   verify=s=>check([s.labels.get(id).text,s.label.text,s.hw.zero[axis]],[(acc+rate)*a,0,a])
   break
  }
  case 16:{
   const tilted=!!rand(2),wave=!!rand(2)
   Object.assign(sensors,{attitude:tilted?'tiltforward':'tiltleft',action:wave?'waveup':'wavedown',shaked_value:x,wave_speed:y,wave_angle:a,tilt_up:delta})
   const sum=calc('add',B('shaked_value'),B('wave_speed'))
   start(flag,set(a),B('control_if_else',{CONDITION:cond('or',B('detect_attitude'),B('detect_action')),
    SUBSTACK:label(sum),SUBSTACK2:label(calc('subtract',B('wave_angle'),B('tilt_degree')))}),wait(n*10))
   verify=s=>check(s.label.text,tilted||wave?x+y:a-delta)
   break
  }
  case 17:{
   const active=!!rand(2),pressed=!!rand(2)
   Object.assign(sensors,{A:active,direction:pressed?'middle':'right',count_a:x,count_middle:y})
   start(flag,set(a),B('control_if',{CONDITION:cond('and',B('button_press'),B('direction_key_press')),SUBSTACK:inc()}),
    label(calc('add',B('button_count'),B('direction_key_count'))),
    B('button_count_reset'),B('direction_key_count_reset'),label(calc('add',B('button_count'),B('direction_key_count')),otherId))
   verify=s=>check([s.vars[name],s.labels.get(id).text,s.label.text],[a+(active&&pressed?delta:0),x+y,0])
   break
  }
  case 18:{
   const auto=!!rand(2)
   Object.assign(sensors,{battery:a,luz:x,sonido:y,makex:auto?'auto':'manual'})
   start(flag,set(delta),B('control_if_else',{CONDITION:B('makex_mode'),
    SUBSTACK:label(B('name')),SUBSTACK2:label(B('battery_macaddress_blename_and_so_on'))}),
    label(calc('subtract',B('brightness'),B('loudness')),otherId))
   verify=s=>check([s.labels.get(id).text,s.label.text],[auto?'mBot2 Simulator':a,x-y])
   break
  }
  case 19:{
   const ms=1+rand(60000)
   start(flag,wait(x*10+a),B('timer_reset'),wait(ms),label(B('timer_get')))
   verify=s=>near(s.label.text,ms/1000)
   break
  }
  case 20:case 21:{
   const lan=family===20,message='m'+x+'-'+y,channel=1+rand(14)
   const send=lan?'set_wifi_broadcast':'set_cloud_broadcast'
   const get=lan?'wifi_broadcast_get_value':'cloud_broadcast_get_value'
   start(flag,set(a),B('set_wifi_channels',{},{channel:String(channel)}),B(send,{message:'other'}),
    B(send+'_with_value',{message,value:calc('multiply',v(),delta)}))
   start(B(lan?'wifi_broadcast_when_received_message':'when_cloud_broadcast',{message}),
    label(B(get,{message})))
   verify=s=>check([s.io.channel,s.io.lastMessage.bus,s.label.text],[channel,lan?'lan':'nube',a*delta])
   break
  }
  case 22:{
   const available=!!rand(2)
   sensors.wifiAvailable=available
   start(flag,set(a),B('wifi_set',{ssid:'class'+x+'-'+y}),B('wifi_disconnect'),
    B('control_if',{CONDITION:B('wifi_is_connect'),SUBSTACK:set(-1)}),B('wifi_reconnect'),
    B('control_if_else',{CONDITION:B('wifi_is_connect'),SUBSTACK:label('on'),SUBSTACK2:label('off')}))
   verify=s=>check([s.vars[name],s.io.connected,s.label.text],[a,available,available?'on':'off'])
   break
  }
  case 23:{
   const phrase=pick(['hello','right','red','stop','green']),lang=pick(['es','en'])
   sensors.transcript='voz '+x+'-'+a
   start(flag,B('speech_recognition_with_time_3',{number_2:n,fieldMenu_1:'spanish'}),label(B('speech_recognition_result')),
    B('speak_with_some_language_3',{fieldMenu_1:lang,string_2:join('test '+y+' ',B('speech_recognition_result'))}),
    label(B('translate_to_some_language_2',{string_1:phrase,fieldMenu_2:'es'}),otherId))
   verify=s=>check([s.io.utterance.text,s.io.utterance.lang,s.label.text],
    ['test '+y+' '+sensors.transcript,lang,({hello:'hola',right:'derecha',red:'rojo',stop:'para',green:'verde'})[phrase]])
   break
  }
  case 24:{
   const metric=pick(['aqi','pm25','pm10','so2','no2','co']),w=rand(6),high=rand(50),low=rand(25)-20
   Object.assign(sensors,{high,low,humidity:x,weather:'cloudy',[metric]:y})
   start(flag,set(a),label(B('get_weather_from_internet',{},{WEATHER_TYPE:String(w)})),
    label(B('get_air_quality_from_internet',{},{aq_type:metric}),otherId),wait(10*delta))
   verify=s=>check([s.labels.get(id).text,s.label.text],[[high,low,(high*9+160)/5,(low*9+160)/5,'cloudy',x][w],y])
   break
  }
  case 25:{
   const offset=rand(25)-12,zone='UTC'+(offset>=0?'+':'')+offset,minute=rand(60),sun=pick(['sunrise','sunset'])
   sensors.clockMs=Date.UTC(2026,11,31,rand(24),minute)
   sensors[sun]='07:'+String(minute).padStart(2,'0')
   start(flag,set(a),label(B('cloud_get_time_data',{},{fieldMenu_1:zone})),
    label(B('cloud_read_data'),otherId),label(calc('add',
     B('BLOCK_1610527804319',{},{fieldMenu_1:zone,fieldMenu_2:'minute'}),
     B('get_sun_time_from_internet',{},{sun_move_type:sun,time_type:'minute'})),'6'),wait(x+y))
   verify=s=>check([s.labels.get(otherId).text,s.label.text],[new Date(sensors.clockMs+offset*3600000).getUTCFullYear(),minute*2])
   break
  }
  case 26:{
   const [op,nameOfEvent]=pick([['when_launch','@inicio'],['when_direction_key_press','@mando up'],
    ['when_button_press','@botón b'],['when_detect_attitude','@postura tiltleft'],['when_detect_action','@acción waveleft'],
    ['when_sensor_value_bigger_or_smaller_than','@sensor light_sensor greater '+a],['event_whenkeypressed','@tecla space']])
   event=nameOfEvent
   start(B(op,op.startsWith('when_sensor')?{number_3:a}:{},op==='when_button_press'?{fieldMenu_2:'b'}:{}),
    set(x),B('event_broadcast',{BROADCAST_INPUT:'go '+y}))
   start(B('event_whenbroadcastreceived',{},{BROADCAST_OPTION:'go '+y}),wait(n*10),inc(),label(v()))
   verify=s=>check(s.label.text,x+delta)
   break
  }
  case 27:{
   event='boot '+a
   start(B('event_whenbroadcastreceived',{},{BROADCAST_OPTION:event}),set(x),label('before'),B('restart'))
   start(flag,label('after '+y+'-'+delta),B('control_stop',{},{STOP_OPTION:'all'}))
   verify=s=>check([s.label.text,Object.keys(s.vars),s.labels.size],['after '+y+'-'+delta,[],1])
   break
  }
  case 28:{
   const skip=rand(n)
   const flow=B('control_if',{CONDITION:cond('equals',B('data_variable',{},{VARIABLE:'i'}),skip),SUBSTACK:B('control_continue_new')})
   start(flag,set(a),B('control_for_new',{start:0,end:n-1,step:1,SUBSTACK:chain(flow,inc())},{VARIABLE:'i'}),
    B('control_wait_until',{CONDITION:cond('gt',v(),a-1)}),
    B('control_forever',{SUBSTACK:chain(label(v()),B('control_break_new'))}))
   verify=s=>check(s.label.text,a+(n-1)*delta)
   break
  }
  case 29:{
   const value=x-y,frac=value/n
   const reversed=rand(2),fraction=rand(2)?.25:0,lo=a+fraction,hi=lo+delta
   const left=B('operator_round',{NUM:calc('divide',calc('subtract',v(),y),n)})
   const right=B('operator_mathop',{NUM:B('operator_casts',{string_2:String(value+'.8')},{fieldMenu_1:'int'})},{OPERATOR:'abs'})
   start(flag,set(x),label(calc('add',left,right)),label(B('operator_random',{FROM:reversed?hi:lo,TO:reversed?lo:hi}),otherId))
   verify=s=>{
    check(s.labels.get(id).text,Math.round(frac)+Math.abs(value))
    const u=((Math.imul(seed^index,1664525)+1013904223)>>>0)/4294967296
    near(s.label.text,lo+(fraction?u*delta:Math.floor(u*(delta+1))))
   }
   break
  }
  case 30:{
   const phrase=pick(names)+' café '+x+'-'+y,pos=rand(phrase.length)+1
   const key=pick(['café','ñ','a','C','z','5'])
   start(flag,B('control_if_else',{CONDITION:B('operator_contains',{STRING1:phrase,STRING2:key}),
    SUBSTACK:label(B('operator_letter_of',{LETTER:pos,STRING:phrase})),SUBSTACK2:label(B('operator_length',{STRING:phrase}))}))
   verify=s=>check(s.label.text,phrase.toLowerCase().includes(key.toLowerCase())?phrase[pos-1]:phrase.length)
   break
  }
  case 31:{
   const text=pick(names)+' '+a
   start(flag,set(x),B('data_showvariable',{},{VARIABLE:name}),L('showlist'),L('addtolist',{ITEM:'first'}),
    L('replaceitemoflist',{INDEX:1,ITEM:text}),L('addtolist',{ITEM:'last '+y}),
    B('control_if',{CONDITION:L('listcontainsitem',{ITEM:text}),SUBSTACK:label(L('itemnumoflist',{ITEM:text}))}),
    L('deletealloflist'),label(L('lengthoflist'),otherId),L('hidelist'),B('data_hidevariable',{},{VARIABLE:name}))
   verify=s=>check([s.labels.get(id).text,s.label.text,s.hw.monitors],[1,0,[]])
   break
  }
  case 32:{
   const power=x-55,t=n/100,turn=pick(['cw','ccw'])
   start(flag,B('set_para'),B('follow_mblock_sprite'),B('move_direction_with_time',{POWER:power,TIME:t}),
    B('move_direction_with_rpm',{POWER:y}),wait(10*delta),B('encoder_motor_stop'),
    B('move_straight_with_cm_and_inch',{POWER:a/10}),B('cw_and_ccw_with_angle',{ANGLE:a},{fieldMenu_1:turn}))
   verify=s=>{
    near(s.dy,-(power*t+y*delta/100)*6.5*Math.PI/60-a/10)
    near(s.hw.sprite.y,-s.dy*.2);near(s.angle,turn==='cw'?-a:a);check(s.hw.para,'set_auto')
   }
   break
  }
  case 33:{
   const speed=x-55,t=n/100,motor=pick(['EM1','EM2']),k=motor==='EM1'?0:1
   start(flag,B('encoder_motor_lock_and_unlock',{inputMenu_1:motor}),
    B('encoder_motor_set_with_time',{fieldMenu_1:motor,LEFT_POWER:speed,number_3:t}),
    B('encoder_motor_set_with_time_angle_and_circle',{fieldMenu_1:motor,LEFT_POWER:y-47}),
    label(B('encoder_motor_get_angle',{inputMenu_1:motor})),B('encoder_motor_reset_angle',{inputMenu_1:motor}),
    B('encoder_motor_set',{inputMenu_1:motor,LEFT_POWER:a}),label(B('encoder_motor_get_speed',{inputMenu_2:motor}),otherId),B('encoder_motor_stop'))
   verify=s=>{near(s.labels.get(id).text,speed*t*6+y-47);check([s.hw.lock[k],s.hw.angle[k],s.label.text],[true,0,a])}
   break
  }
  case 34:{
   const l=x-55,r=y-47
   start(flag,B('encoder_motor_drive_power',{LEFT_POWER:l,number_2:r}),wait(n*10),B('encoder_motor_stop'),
    B('motor_driver_power_cw',{number_1:l,number_2:r}),B('motor_set_power_cw',{fieldMenu_1:'M1',number_2:a}),
    B('motor_add_power_cw',{fieldMenu_1:'M1',power:delta}),label(B('motor_get_power_cw')),B('motor_stop_power'))
   verify=s=>{near(s.hw.angle[0],l*n*.12);near(s.hw.angle[1],r*n*.12);check([s.hw.motors,s.label.text],[[0,0],a+delta])}
   break
  }
  case 35:{
   const p=1+rand(4),port={fieldMenu_1:'S'+p},pixel=1+rand(15)
   start(flag,B('servo_driver',{number_1:x,number_2:y,number_3:a,number_4:delta}),
    label(B('servo_get_angle',port)),B('servo_release_angle',port),B('servo_reset_angle_to_zero',{fieldMenu_1:'S'+(p%4+1)}),
    B('led_show',port),B('led_on_with_color',{...port,fieldMenu_2:pixel,color_1:'#ef1625'}),
    B('led_off',{...port,fieldMenu_2:pixel}),B('led_set_brightness',{...port,number_1:a}),
    B('led_add_brightness',{...port,number_1:delta}),label(B('led_get_brightness',port),otherId))
   verify=s=>check([s.labels.get(id).text,s.hw.servo[p-1],s.hw.servo[p%4],s.hw.strips[p-1][pixel-1],s.label.text],
    [[x,y,a,delta][p-1],null,0,null,a+delta])
   break
  }
  case 36:{
   const pin='S'+(1+rand(4)),bit=rand(2),duty=rand(101)
   start(flag,set(x),B('pin_write_digtial',{Digtial_value:bit,fieldMenu_1:pin}),
    B('control_if',{CONDITION:B('pin_is_high',{pin_number:pin}),SUBSTACK:inc()}),
    label(B('pin_read_digtial',{pin_number:pin})),B('pin_set_pwm_with_duty_and_frquency',{pin_number:pin,PWM_value:duty}),
    label(B('pin_use_5V_read_digtial',{inputMenu_1:pin}),otherId))
   verify=s=>{near(s.label.text,duty/20);check([s.labels.get(id).text,s.vars[name]],[bit,x+bit*delta])}
   break
  }
  case 37:{
   const distance=rand(400),order=1+rand(8)
   sensors.distancia=distance
   const us=(op,params)=>B('mbuild_ultrasonic2_'+op,params)
   start(flag,B('control_if_else',{CONDITION:us('out_of_range'),SUBSTACK:label('far'),SUBSTACK2:label(us('get_distance'))}),
    us('set_bri',{bv:a}),us('add_bri',{bv:y,order}),label(us('get_bri',{order}),otherId),
    us('show_emotion'),us('off_led',{inputMenu_3:order}),wait(x+1))
   verify=s=>check([s.labels.get(id).text,s.label.text,s.hw.ultrasonic[order-1]],[distance>300?'far':distance,Math.min(100,a+y),0])
   break
  }
  case 38:{
   const mask=rand(16),pair=rand(4),four=rand(16)
   sensors.mask=mask
   start(flag,set(x),B('control_if',{CONDITION:B('get_sta_with_inputMenu',{inputMenu_2:pair}),SUBSTACK:inc()}),
    B('control_if',{CONDITION:B('BLOCK_1618364921511',{inputMenu_2:four}),SUBSTACK:inc()}),
    label(B('BLOCK_1618397596925')),label(B('BLOCK_1618397679204'),otherId),wait(y+1))
   verify=s=>check([s.label.text,s.labels.get(id).text,s.vars[name]],[mask,mask>>1&3,x+delta*(Number((mask>>1&3)===pair)+Number(mask===four))])
   break
  }
  case 39:{
   const mask=rand(16),k=rand(4),probe=['R2','R1','L1','L2'][k],kind=pick(['line','background'])
   Object.assign(sensors,{mask,linea:x-55,[probe+'_red']:a,gray:y})
   start(flag,B('BLOCK_1618382823173'),B('BLOCK_1626250042594',{r:x,g:y,b:a,tolerance:delta}),
    B('BLOCK_1663048571053'),B('BLOCK_1663048571165'),
    B('control_if_else',{CONDITION:B('is_line_and_background',{inputMenu_2:probe,inputMenu_3:kind}),
     SUBSTACK:label(B('get_rgb_gray_light',{inputMenu_2:probe})),SUBSTACK2:label(B('get_off_track'))}),B('BLOCK_1620904215289'))
   verify=s=>check([s.label.text,s.hw.target.rgb,s.hw.reference,s.hw.mode,s.hw.fill],
    [Boolean(mask&(1<<k))===(kind==='line')?a:x-55,[x,y,a],[y,y,y,y],'standard',null])
   break
  }
 }
 return {blocks,verify,event,sensors,family}
}

async function generatedCases(api,fixture,doc,options){
 const {seed=20261218,count=4096,first=0,examples,cat,onBatch}=options
 const start=performance.now(),errors=new Map(),seen=new Set(),coverage={}
 const {labTrace:trace,audioProbe:audio}=api
 const ids=[...new Set(Object.values(cat).join(' ').split(/\s+/).filter(Boolean))]
 const initial={...api.sensors}
 let failed=0
 const languages=['graph','ES','EN']
 const json=v=>JSON.stringify(v,(_,val)=>Object.prototype.toString.call(val)==='[object Map]'?[...val]:val)
 async function execute(lang,test,index){
  const {blocks,verify,event,family}=test
  const frames=[],wait=[],leds=[]
  let last,steps=0
  api.resetLab()
  audio.trace.length=0;audio.clock.ms=0
  trace.start(seed^index)
  const source=lang==='graph'?api.compileGraph(blocks):fixture((Math.floor(index/40)%2)?{...api,importOrder:true}:api,blocks,lang,doc)
  await api.interpret(source.program(event),s=>{
   last=s
   if(family===12)leds.push(s.led.slice())
   if(s.label){
    const frame=[s.label.text,s.label.id,s.label.x,s.label.y,s.label.size,s.label.color]
    if(JSON.stringify(frame)!==JSON.stringify(frames.at(-1)))frames.push(frame)
   }
  },async ms=>{wait.push(ms);trace.ms+=ms;audio.clock.ms+=ms},()=>{if(++steps>2500)throw Error('execution limit');return true},k=>source.program(k))
  if(!last)throw Error('missing output')
  verify(last,frames,{leds,wait})
  const {vars,lists,led,light,dx,dy,angle,hw,labels,io}=last
  return {ids:trace.ids,state:json({frames,wait,vars,lists,led,leds,light,dx,dy,angle,hw,labels,io,audio:audio.trace})}
 }
 try{
  for(let i=first;i<first+count;i++){
   const test=generateProgram(seed,i,examples)
   const signature=JSON.stringify(test.blocks)
   if(seen.has(signature))throw Error('duplicate program '+i)
   seen.add(signature)
   Object.assign(api.sensors,test.sensors)
   let reference,passed=true
   for(const lang of languages){
    try{
     const run=await execute(lang,test,i)
     if(lang==='graph')reference=run
     else{
      if(run.state!==reference.state){
       const a=JSON.parse(reference.state),b=JSON.parse(run.state)
       const key=Object.keys(a).find(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]))
       throw Error('different '+key+' '+JSON.stringify(a[key])?.slice(0,100)+' vs '+JSON.stringify(b[key])?.slice(0,100))
      }
      if(run.ids.join()!==reference.ids.join())throw Error('different execution path '+run.ids.join(','))
     }
    }catch(e){
     passed=false
     const key=lang+' family '+test.family+' '+e.message.split(/expected|different | got /)[0].slice(0,70)
     if(!errors.has(key))errors.set(key,{i,n:0,detail:e.message.slice(0,180)})
     errors.get(key).n++
     if(lang==='graph')break
    }
   }
   if(passed){
    for(const id of new Set(reference.ids)){
     if(!ids.includes(id))throw Error('Outside catalogue '+id)
     coverage[id]=(coverage[id]??0)+1
    }
   }else failed++
   for(const k of Object.keys(test.sensors)){
    if(Object.hasOwn(initial,k))api.sensors[k]=initial[k]
    else delete api.sensors[k]
   }
   if(doc&&(i-first)%100===99)await new Promise(resolve=>setTimeout(resolve,0))
  }
 }finally{
  trace.active=false
  api.resetLab()
  for(const k of Object.keys(api.sensors))if(!Object.hasOwn(initial,k))delete api.sensors[k]
  Object.assign(api.sensors,initial)
 }
 const missing=ids.filter(k=>!coverage[k])
 const summary=(count-failed)+'/'+count+' programs · '+Object.keys(coverage).length+'/'+ids.length+' executed types · seed '+seed+' · '+Math.round(performance.now()-start)+' ms'
 if(failed)throw Error(summary+' · '+failed+' failed programs\n'+[...errors].slice(0,22).map(([k,v])=>v.n+' × '+k+' #'+v.i+' '+v.detail).join('\n'))
 if(count>=4096&&missing.length)throw Error(summary+' missing '+missing.join(','))
 if(onBatch)onBatch(coverage)
 return summary+' · graph + ES + EN passed'
}
if(typeof module!=='undefined')module.exports={generateProgram,generatedCases}
