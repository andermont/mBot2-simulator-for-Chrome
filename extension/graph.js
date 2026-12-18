function rgbPicker(value){
 const hex=String(value).trim().replace(/^["']|["']$/g,'')
 if(/^#[0-9a-f]{6}$/i.test(hex))return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
 const rgb=hex.match(/^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i)
 if(rgb)return rgb.slice(1).map(Number)
 throw Error('Color LED no reconocido: '+hex)
}
// Convert Scratch 3 JSON or a live Blockly graph into mBot2 Simulator instructions.
function compileGraph(blocks){
 const norm=x=>String(x??'').trim().toLowerCase().replace(/\s+/g,' ')
 const get=id=>typeof id==='string'&&Object.hasOwn(blocks,id)?blocks[id]:null
 const field=(b,k)=>b.fields?.[k]?.[0]
 const first=b=>Object.values(b.fields||{})[0]?.[0]
 const ref=(b,k)=>b.inputs?.[k]?.[1]
 const clean=x=>String(x??'').replace(/^"|"$/g,'')
 const ops={add:'+',subtract:'-',multiply:'*',divide:'/',equals:'=',lt:'<',gt:'>',and:'y',or:'o',not:'no',mod:'mod',round:'redondear',join:'unir',random:'aleatorio'}
 const extra=(b,reporter,depth=0)=>{
   if(typeof schoolBlock!=='function')return null
   const op=schoolBlock(b.opcode,reporter)
   if(!op)return null
   const params=Object.create(null)
   for(const k of Object.keys(b.fields||{}))params[k]=field(b,k)
   for(const k of Object.keys(b.inputs||{}))if(!k.startsWith('SUBSTACK')&&!(op==='wifi_set'&&k!=='ssid'))params[k]=input(b,k,depth+1)
   return {device:op,params,fields:[]}
 }
 let budget=10000
 function input(b,k,depth=0){
   if(depth>50||--budget<0)throw Error('Expresión demasiado larga')
   const v=ref(b,k)
   if(Array.isArray(v))return v[0]===12?{variable:v[1]}:v[0]===13?{list:v[1],action:'listcontents',values:[]}:v[1]
   const r=get(v)
   if(!r)return ''
   const reading=extra(r,true,depth)
   if(reading)return reading
   if(r.opcode==='cyberpi.cyberpi_get_led_brightness')return {sensor:'led'}
   if(r.opcode==='cyberpi.cyberpi_loudness')return {sensor:'sonido'}
   if(r.opcode==='cyberpi.cyberpi_brightness')return {sensor:'luz'}
   if(r.opcode==='cyberpi.cyberpi_button_press'){
     const key=clean(first(r)).toUpperCase()
     if(!['A','B'].includes(key))throw Error('Botón no reconocido')
     return {sensor:key}
   }
   if(r.opcode==='cyberpi_mbuild_ultrasonic2.mbuild_ultrasonic2_get_distance')return {sensor:'distancia'}
   if(/^data_(itemoflist|itemnumoflist|lengthoflist|listcontainsitem|listcontents)$/.test(r.opcode)){
     return {list:field(r,'LIST'),action:r.opcode.slice(5),values:['INDEX','ITEM'].filter(k=>Object.hasOwn(r.inputs,k)).map(k=>input(r,k,depth+1))}
   }
   if(r.opcode==='cyberpi.cyberpi_operator_casts')return {op:'cast',kind:clean(field(r,'fieldMenu_1')),values:[input(r,'string_2',depth+1)]}
   if(r.opcode==='cyberpi.cyberpi_timer_get')return {sensor:'tiempo'}
   if(/^argument_reporter_/.test(r.opcode))return {parameter:field(r,'VALUE')}
   if(r.opcode==='data_variable')return {variable:field(r,'VARIABLE')}
   if(r.opcode==='sensing_answer')return {answer:true}
   if(r.opcode==='sensing_timer')return {sensor:'tiempo'}
   if(r.opcode.startsWith('operator_')){
     const specifics={letter_of:['letra','LETTER','STRING'],length:['longitud','STRING'],contains:['contiene','STRING1','STRING2'],mathop:['math','NUM']}
     const key=r.opcode.slice(9)
     if(Object.hasOwn(specifics,key)){
       const [op,...keys]=specifics[key]
       return {op,kind:field(r,'OPERATOR'),values:keys.map(k=>input(r,k,depth+1))}
     }
     const op=ops[key]
     if(!op)throw Error(r.opcode)
     const keys=['NUM1','NUM2','OPERAND1','OPERAND2','OPERAND','STRING1','STRING2','FROM','TO','NUM'].filter(x=>Object.hasOwn(r.inputs,x))
     return {op,values:keys.map(key=>input(r,key,depth+1))}
   }
   if(r.shadow||/^(math_|text$|event_broadcast_menu)/.test(r.opcode))return clean(first(r))
   throw Error('Entrada sin traducir: '+r.opcode)
 }
 function sequence(id,depth=0,one=false){
   const list=[]
   while(id){
     if(depth>50||--budget<0)throw Error('Grafo inválido')
     const b=get(id)
     if(!b)throw Error('Falta un bloque')
     id=one?null:b.next
     if(b.disabled)continue
     const v=k=>input(b,k),sub=k=>sequence(ref(b,k),depth+1)
     const row=(fields,...inputs)=>list.push({fields,inputs,native:true,
       ...(b.opcode.includes('display_label_show_')?{labelId:String(field(b,'fieldMenu_1')??0),fontSize:Number(v('inputMenu_4'))||12}:{})})
     const command=extra(b,false)
     if(command){
       if(command.device==='control_for_new')command.body=sub('SUBSTACK')
       list.push(command);continue
     }
     const name=field(b,'VARIABLE')
     const op=b.opcode.replace(/^cyberpi\.cyberpi_/,'').replace(/^mbot2\.mbot2_/,'')
     switch(op){
       case 'procedures_call':{
         const signature=b.mutation?.proccode
         const def=definitions.get(signature)
         if(!def)throw Error('Bloque personalizado sin definición: '+(signature||'desconocido'))
         const names=JSON.parse(def.proto.argumentnames||'[]')
         const ids=JSON.parse(b.mutation.argumentids||def.proto.argumentids||'[]')
         if(!Array.isArray(names)||!Array.isArray(ids)||ids.length!==names.length)throw Error('Parámetros incorrectos: '+signature)
         list.push({fields:[],parameters:names,inputs:ids.map(v),body:sequence(def.next,depth+1)})
         break
       }
       case 'timer_reset':row(['reiniciar cronómetro']);break
       case 'console_set_font':row(['console_set_font'],v(Object.keys(b.inputs||{})[0])||clean(first(b)));break
       case 'play_buzzer_tone_with_time':case 'play_buzzer_tone':{
         const keys=Object.keys(b.inputs||{})
         const freq=keys.find(k=>/hz|freq|tone/i.test(k))||keys[0]
         const time=keys.find(k=>k!==freq)
         if(!freq||(!time&&op.endsWith('time')))throw Error('Faltan datos de sonido')
         row([time?'toca sonido a Hz durante':'reproducir sonido a Hz'],v(freq),time?v(time):0);break
       }
       case 'stop_audio':row(['detener todos los sonidos']);break
       case 'display_print':case 'display_println':row([op],v('string_2'));break
       case 'move_straight_with_cm_and_inch':case 'move_direction_with_rpm':case 'move_direction_with_time':{
         const dir=clean(field(b,'DIRECTION'))
         if(!['forward','backward'].includes(dir))throw Error('Dirección desconocida')
         const distance=op==='move_straight_with_cm_and_inch',timed=op==='move_direction_with_time'
         let amount=v('POWER')
         if(distance&&clean(field(b,'fieldMenu_3'))==='inch')amount={op:'*',values:[amount,2.54]}
         row([dir==='forward'?'avanza':'retrocede',distance?'cm':'rpm',timed?'durante':''],amount,...(timed?[v('TIME')]:[]))
         break
       }
       case 'encoder_motor_stop':{
         const which=clean(v('fieldMenu_1')||first(b)||'all').toLowerCase()
         if(!['all','todos'].includes(which))throw Error('Parada de motor individual no admitida')
         row(['para motor con encoder']);break
       }
       case 'encoder_motor_drive_speed2':row(['motor con encoder em1 em2 rpm'],v('LEFT_POWER'),v('RIGHT_POWER'));break
       case 'control_repeat':list.push({fields:['','repite'],inputs:[v('TIMES')],body:sub('SUBSTACK')});break
       case 'control_break_new':row(['romper']);break
       case 'control_continue_new':row(['continuar']);break
       case 'control_stop':{
         const which=field(b,'STOP_OPTION')
         if(which!=='all')throw Error('Parada no admitida: '+which)
         row(['parar todo']);break
       }
       case 'control_if_repeat_new':list.push({fields:['mientras se repite'],inputs:[v('CONDITION')],body:sub('SUBSTACK')});break
       case 'control_forever':case 'control_repeat_until':list.push({fields:[op==='control_forever'?'por siempre':'repite hasta que'],inputs:[v('CONDITION')],body:sub('SUBSTACK')});break
       case 'control_if':case 'control_if_else':list.push({fields:['si','entonces'],inputs:[v('CONDITION')],body:sub('SUBSTACK'),otherwise:sub('SUBSTACK2')});break
       case 'control_wait_until':row(['espera hasta que'],v('CONDITION'));break
       case 'control_wait':row(['','espera','segundos'],v('DURATION'));break
       case 'data_addtolist':case 'data_deleteoflist':case 'data_deletealloflist':
       case 'data_insertatlist':case 'data_replaceitemoflist':
         list.push({fields:[op],list:field(b,'LIST'),inputs:[v('INDEX'),v('ITEM')]});break
       case 'data_setvariableto':row(['','fija',name,'a'],v('VALUE'));break
       case 'data_changevariableby':row(['','cambia',name,'unidades'],v('VALUE'));break
       case 'event_broadcast':case 'event_broadcastandwait':{
         const msg=v('BROADCAST_INPUT')
         row([typeof msg==='object'?'':String(msg),'envia'],msg)
         list.at(-1).asyncSend=op==='event_broadcast'
         break
       }
       case 'display_set_brush_with_color':{
         const key=Object.keys(b.inputs||{}).find(k=>/colou?r/i.test(k))||Object.keys(b.inputs||{})[0]
         row(['pon color de pincel'],...rgbPicker(key?v(key):first(b)));break
       }
       case 'display_set_brush_with_r_g_b':row(['pon color de pincel'],v('number_1'),v('number_2'),v('number_3'));break
       case 'display_clear':row(['borra la pantalla']);break
       case 'display_label_show_at_somewhere_with_size':
         if(field(b,'fieldMenu_2')!=='center')throw Error('Posición no admitida')
         row(['','pequeño','centrado en la pantalla'],v('string_2'));break
       case 'display_label_show_label_xy_with_size':row(['','','','pequeño','muestra etiqueta','en X:'],v('string_2'),v('number_2'),v('number_3'));break
       case 'led_off_2':row(['','apaga LED'],v('fieldMenu_1'));break
       case 'led_show_single_with_color_2':case 'led_show_single_with_color_and_time_2':
       case 'led_show_single_with_rgb_and_time':{
         const keys=Object.keys(b.inputs||{})
         const pick=re=>keys.find(k=>re.test(k))
         const led=pick(/^fieldMenu_1$/i)
         const ck=pick(/colou?r/i)||keys.find(k=>k!==led&&/^["']?#/.test(String(v(k))))
         const rgb=op.includes('_rgb_')?['r','g','b'].map(v):rgbPicker(ck?v(ck):field(b,'color'))
         row(['','','','','encendido en Ro:'],led?v(led):clean(field(b,'fieldMenu_1')),...rgb)
         if(op.includes('_and_time')){
           const duration=keys.find(k=>k!==led&&k!==ck&&!['r','g','b'].includes(k))
           if(!duration)throw Error('Falta la duración del LED')
           list.at(-1).duration=v(duration)
         }
         break
       }
       case 'led_show_single_with_rgb_2':row(['','','','','encendido en Ro:'],v('fieldMenu_1'),v('r'),v('g'),v('b'));break
       case 'set_led_brightness':case 'add_led_brightness':row(['',op.startsWith('set')?'fijar brillo a':'aumenta brillo de LED un'],v('number_1'));break
       case 'cw_and_ccw_with_angle':row(['','girar a la',clean(field(b,'fieldMenu_1'))==='cw'?'izquierda':'derecha'],v('ANGLE'));break
       default:throw Error('Instrucción sin traducir: '+b.opcode)
     }
   }
   return list
 }
 const roots=Object.values(blocks).filter(b=>b.topLevel&&!b.disabled)
 const definitions=new Map()
 for(const d of roots.filter(b=>b.opcode==='procedures_definition')){
   const proto=get(ref(d,'custom_block'))?.mutation
   if(proto?.proccode)definitions.set(proto.proccode,{proto,next:d.next})
 }
 function eventName(h){
   if(['cyberpi.cyberpi_wifi_broadcast_when_received_message','cyberpi.cyberpi_when_cloud_broadcast'].includes(h.opcode)&&typeof serviceEvent==='function'){
    const k=Object.hasOwn(h.inputs||{},'message')?'message':Object.keys(h.inputs||{})[0]
    const name=k?input(h,k):first(h)
    if(!name||typeof name==='object')return null
    return serviceEvent(h.opcode.includes('_wifi_')?'lan':'nube',name)
   }
   if(['event_whenflagclicked','cyberpi.cyberpi_when_launch'].includes(h.opcode))return '@inicio'
   if(h.opcode==='event_whenbroadcastreceived')return norm(field(h,'BROADCAST_OPTION'))
   if(h.opcode==='event_whenkeypressed')return '@tecla '+norm(field(h,'KEY_OPTION'))
   if(h.opcode==='cyberpi.cyberpi_when_direction_key_press')return '@mando '+norm(field(h,'fieldMenu_2'))
   if(h.opcode==='cyberpi.cyberpi_when_detect_attitude')return '@postura '+norm(field(h,'tilt')).replace(/^is_/,'')
   if(h.opcode==='cyberpi.cyberpi_when_detect_action')return '@acción '+norm(field(h,'tilt')).replace(/^is_/,'')
   if(h.opcode==='cyberpi.cyberpi_when_sensor_value_bigger_or_smaller_than'){
     const v=input(h,'number_3')
     if(typeof v==='object')return null
     return '@sensor '+[field(h,'fieldMenu_2'),field(h,'fieldMenu_3'),v].map(norm).join(' ')
   }
   if(h.opcode==='cyberpi.cyberpi_when_button_press')return '@botón '+norm(clean(field(h,'fieldMenu_2')))
   return null
 }
 return {
   isRobot(){return Object.values(blocks).some(b=>/^(cyberpi|mbot2|cyberpi_mbuild_ultrasonic2|mbuild_quad_color_sensor)\./.test(b.opcode))},
   unsupportedEvents(){
     return [...new Set(roots.filter(h=>/^(event_when|.*[._]when_)/.test(h.opcode)&&!eventName(h)).map(h=>h.opcode))]
   },
   events(){
     budget=10000
     return [...new Set(roots.map(eventName).filter(Boolean))]
   },
   displayBlock(id){
     budget=10000
     const b=get(id)
     if(b&&!b.disabled&&typeof schoolBlock==='function'&&schoolBlock(b.opcode,false))return sequence(id,0,true)
     if(b&&!b.disabled&&/^(control_(repeat|forever|if)|data_(setvariableto|changevariableby|addtolist|deleteoflist|deletealloflist|insertatlist|replaceitemoflist))/.test(b.opcode))return sequence(id,0,true)
     if(!b||b.disabled||!/^cyberpi\.cyberpi_led_(show_single_with_|off_)/.test(b.opcode)&&!/^cyberpi\.cyberpi_display_(label_show_|print|clear$|set_brush_with_)/.test(b.opcode))return null
     return sequence(id,0,true)
   },
   eventFor(id){
     const h=get(id)
     if(!h?.topLevel||h.disabled)return null
     return eventName(h)
   },
   program(n){
     budget=10000
     const hits=roots.filter(b=>eventName(b)===norm(n))
     if(!hits.length)throw Error('Evento ausente')
     const parallel=hits.map(h=>sequence(h.next));return parallel.length===1?parallel[0]:[{parallel}]
   },
   routes(){
     const map=new Map()
     for(const h of roots.filter(b=>b.opcode==='event_whenflagclicked')){
       for(let id=h.next;id;){
         if(--budget<0)throw Error('Grafo inválido')
         const b=get(id);if(!b)break
         if(!b.disabled&&['control_if','control_if_else'].includes(b.opcode)){
           const exp=input(b,'CONDITION'),send=get(ref(b,'SUBSTACK'))
           if(exp?.op==='='&&exp.values.some(x=>x?.answer)&&send?.opcode.startsWith('event_broadcast')){
             map.set(String(exp.values.find(x=>!x?.answer)).trim().toUpperCase(),norm(input(send,'BROADCAST_INPUT')))
           }
         }
         id=b.next
       }
     }
     return map
   }
 }
}
