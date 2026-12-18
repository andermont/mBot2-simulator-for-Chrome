const schoolColors=['#000000','#d0021b','#f5a623','#f8e71c','#7ed321','#50e3c2','#4a90e2','#bd10e0','#f9f9f9']
const schoolPalette=schoolColors.map((hex,i)=>i?[1,3,5].map(j=>parseInt(hex.slice(j,j+2),16)):null)
// Opcodes and input keys from exported Scratch 3 projects. Keep namespaces separate.
const schoolTypes=new Map()
function registerSchool(prefix,actions,readings=''){
 for(const [keys,reporter] of [[actions,false],[readings,true]])
   for(const id of keys.split(/\s+/).filter(Boolean))schoolTypes.set(prefix+id,{id,reporter})
}
registerSchool('','control_for_new data_showvariable data_hidevariable data_showlist data_hidelist')
registerSchool('cyberpi.cyberpi_', 
 'show_led move_led play_led_animation_until display_line_chart_add_data display_bar_chart_set_interval display_bar_chart_add_data display_table_add_data_at_row_column_2 display_rotate_to_2 restart python_insert follow_mblock_sprite reset_axis_rotation_angle reset_yaw direction_key_count_reset button_count_reset makex_mode',
 'detect_attitude detect_action shaked_value wave_angle wave_speed tilt_degree axis_acceleration axis_angle_speed axis_rotation_angle direction_key_press direction_key_count button_count name battery_macaddress_blename_and_so_on')
registerSchool('mbot2.mbot2_',
 'motor_set_power_cw motor_add_power_cw motor_driver_power_cw motor_stop_power servo_set_angle servo_add_angle servo_driver servo_release_angle servo_reset_angle_to_zero led_show led_on_with_color led_on_with_rgb led_move_with_cycle led_off led_add_brightness led_set_brightness pin_write_digtial pin_set_pwm_with_duty_and_frquency encoder_motor_set_with_time encoder_motor_set encoder_motor_set_with_time_angle_and_circle encoder_motor_drive_power encoder_motor_drive_speed2 encoder_motor_stop encoder_motor_reset_angle encoder_motor_lock_and_unlock set_para',
 'motor_get_power_cw servo_get_angle led_get_brightness pin_is_high pin_read_digtial pin_use_5V_read_digtial encoder_motor_get_speed encoder_motor_get_angle')
registerSchool('cyberpi_mbuild_ultrasonic2.',
 'mbuild_ultrasonic2_set_bri mbuild_ultrasonic2_add_bri mbuild_ultrasonic2_off_led mbuild_ultrasonic2_show_emotion',
 'mbuild_ultrasonic2_get_bri mbuild_ultrasonic2_out_of_range')
registerSchool('mbuild_quad_color_sensor.mbuild_quad_color_sensor_','',
 'get_sta_with_inputMenu is_line_and_background get_rgb_gray_light get_off_track')
registerSchool('mbuild_quad_color_sensor.',
 'BLOCK_1618382823173 BLOCK_1620904215289 BLOCK_1626250042594 BLOCK_1663048571053 BLOCK_1663048571165',
 'BLOCK_1618397596925 BLOCK_1618364921511 BLOCK_1618397679204')
function schoolBlock(opcode,reporter){
 if(reporter&&opcode==='cyberpi.cyberpi_makex_mode')return 'makex_mode'
 const type=schoolTypes.get(opcode)
 return type?.reporter===reporter?type.id:null
}
function schoolDevice(state,s,screen){
 const arr=(n,v=0)=>Array.from({length:n},()=>v)
 const hw=state.hw=screen.hw??={
  motors:[0,0],servo:arr(4),pins:arr(4),pwm:arr(4,null),strips:Array.from({length:4},()=>arr(15,null)),brightness:arr(4,100),
  ultrasonic:arr(8),fill:null,angle:[0,0],rpm:[0,0],lock:[false,false],zero:{x:0,y:0,z:0},
  line:[],bars:[],interval:5,cells:{},rotation:0,monitors:[],offset:Object.create(null)
 }
 const clean=v=>String(v??'').replace(/["']/g,'').trim().toLowerCase()
 function number(v){
  const n=Number(String(v).replace(',','.'))
  if(!Number.isFinite(n))throw Error('Valor no numérico en el dispositivo')
  return n
 }
 const limit=(v,min=0,max=100)=>Math.min(max,Math.max(min,number(v)))
 function port(v,max){
  const i=number(clean(v).replace(/^(em|s|m)/,''))
  if(!Number.isInteger(i)||i<1||i>max)throw Error('Puerto fuera de rango '+v)
  return i-1
 }
 function apply(a,k,fn){
  if(['all','todos','todas'].includes(clean(k)))a.forEach((v,i)=>a[i]=fn(v,i))
  else{const i=port(k,a.length);a[i]=fn(a[i],i)}
 }
 const palette=schoolPalette
 function pattern(code,n){
  const str=String(code)
  if(str.length!==n||/[^0-8]/.test(str))throw Error('Patrón LED sin simular')
  return Array.from(str,c=>palette[c])
 }
 function shift(a,n,len=a.length){
  const l=Math.trunc(limit(len,1,a.length)),delta=Math.trunc(number(n))%l
  a.unshift(...a.splice((l-delta)%l,l-(l-delta)%l))
  return a
 }
 const axes=['x','y','z']
 const reading=k=>s[k]??0
 const keyCount=k=>reading('count_'+k)
 const detectors=['R2','R1','L1','L2']
 function mask(kind){
  const bits=reading('mask')&15
  if(kind==='line')return bits
  if(kind==='background')return bits^15
  if(!hw.target)throw Error('Configura primero el color objetivo')
  return detectors.reduce((m,d,i)=>m+(hw.target.rgb.every((v,j)=>Math.abs(v-channel(d,['red','green','blue'][j]))<=hw.target.tolerance)?1<<i:0),0)
 }
 const channel=(d,k)=>s[d+'_'+k]??reading(k)
 function read(id,p){
  const k=clean(p.fieldMenu_1),axis=clean(p.axis),kind=clean(p.inputMenu_1)
  const pin=()=>hw.pins[port(p.pin_number??p.inputMenu_1,4)]
  switch(id){
   case 'motor_get_power_cw':return hw.motors[port(k,2)]
   case 'servo_get_angle':return hw.servo[port(k,4)]??0
   case 'led_get_brightness':return hw.brightness[port(k,4)]
   case 'pin_is_high':return !!pin()
   case 'pin_read_digtial':return pin()
   case 'pin_use_5V_read_digtial':return 5*(hw.pwm[port(p.inputMenu_1,4)]?.duty/100||pin())
   case 'encoder_motor_get_angle':return hw.angle[port(p.inputMenu_1,2)]
   case 'encoder_motor_get_speed':return hw.rpm[port(p.inputMenu_2,2)]*(clean(p.fieldMenu_3)==='power'?100/200:1)
   case 'mbuild_ultrasonic2_get_bri':return hw.ultrasonic[port(p.order,8)]
   case 'mbuild_ultrasonic2_out_of_range':return s.distancia>300
   case 'BLOCK_1618397596925':return mask(kind)>>1&3
   case 'get_sta_with_inputMenu':return (mask(kind)>>1&3)===number(p.inputMenu_2)
   case 'BLOCK_1618397679204':return mask(kind)
   case 'BLOCK_1618364921511':return mask(kind)===number(p.inputMenu_2)
   case 'is_line_and_background':{
    const i=detectors.indexOf(clean(p.inputMenu_2).toUpperCase())
    if(i<0)throw Error('Detector RGB desconocido')
    return !!(mask(clean(p.inputMenu_3))&(1<<i))
   }
   case 'get_rgb_gray_light':return channel(clean(p.inputMenu_2).toUpperCase(),clean(p.inputMenu_3))
   case 'get_off_track':return s.linea
   case 'detect_attitude':return s.attitude===clean(p.tilt)
   case 'detect_action':return s.action===clean(p.tilt)
   case 'shaked_value':case 'wave_angle':case 'wave_speed':return reading(id)
   case 'tilt_degree':return reading('tilt_'+clean(p.rotation))
   case 'axis_acceleration':case 'axis_angle_speed':return reading(id+'_'+axis)
   case 'axis_rotation_angle':return reading(id+'_'+axis)-hw.zero[axis]
   case 'direction_key_press':return s.direction===k
   case 'direction_key_count':case 'button_count':return keyCount(k)-(hw.offset[k]??0)
   case 'makex_mode':return (s.makex??hw.makex??'')===k
   case 'name':return 'mBot2 Simulator'
   case 'battery_macaddress_blename_and_so_on':{
    const info={battery:s.battery??100,mac:'02:00:00:00:00:01',mac_address:'02:00:00:00:00:01',ble_name:'mBot2 Simulator',blename:'mBot2 Simulator'}
    if(Object.hasOwn(info,k))return info[k]
    throw Error('Dato del sistema sin simular '+k)
   }
  }
  throw Error('Entrada sin simular '+id)
 }
 function clear(){hw.line=[];hw.bars=[];hw.cells={}}
 function write(id,p){
  const k=p.fieldMenu_1,sel=p.inputMenu_1??k
  const plot=(a,v)=>{a.push(number(v));if(a.length>160)a.shift()}
  switch(id){
   case 'data_showvariable':case 'data_hidevariable':case 'data_showlist':case 'data_hidelist':{
    const tag=(id.endsWith('list')?'l':'v')+(p.LIST??p.VARIABLE)
    hw.monitors=hw.monitors.filter(t=>t!==tag)
    if(id.startsWith('data_show'))hw.monitors.push(tag)
    break
   }
   case 'display_rotate_to_2':hw.rotation=number(k)%360;break
   case 'display_line_chart_add_data':plot(hw.line,p.number_1);break
   case 'display_bar_chart_add_data':plot(hw.bars,p.number_1);break
   case 'display_bar_chart_set_interval':hw.interval=limit(p.number_3,1,160);break
   case 'display_table_add_data_at_row_column_2':hw.cells[port(k,8)+','+port(p.fieldMenu_2,8)]=String(p.string_3);break
   case 'show_led':state.led=pattern(p.ledRing,5);break
   case 'move_led':shift(state.led,p.led_number);break
   case 'motor_driver_power_cw':hw.motors=[p.number_1,p.number_2].map(n=>limit(n,-100));break
   case 'motor_set_power_cw':apply(hw.motors,k,()=>limit(p.number_2,-100));break
   case 'motor_add_power_cw':apply(hw.motors,k,v=>limit(v+number(p.power),-100));break
   case 'motor_stop_power':apply(hw.motors,k,()=>0);break
   case 'servo_driver':hw.servo=hw.servo.map((_,i)=>limit(p['number_'+(i+1)],0,180));break
   case 'servo_set_angle':apply(hw.servo,k,()=>limit(p.angle,0,180));break
   case 'servo_add_angle':apply(hw.servo,k,v=>limit((v??0)+number(p.angle),0,180));break
   case 'servo_release_angle':apply(hw.servo,k,()=>null);break
   case 'servo_reset_angle_to_zero':apply(hw.servo,k,()=>0);break
   case 'led_show':apply(hw.strips,k,()=>pattern(p.facePanel,15));break
   case 'led_move_with_cycle':apply(hw.strips,k,a=>shift(a,p.number_2,p.number_3));break
   case 'led_on_with_color':case 'led_on_with_rgb':case 'led_off':{
    const rgb=id==='led_off'?null:id==='led_on_with_color'?rgbPicker(p.color_1):[p.r,p.g,p.b].map(n=>limit(n,0,255))
    apply(hw.strips,k,a=>{apply(a,p.fieldMenu_2,()=>rgb);return a})
    break
   }
   case 'led_add_brightness':case 'led_set_brightness':apply(hw.brightness,k,v=>limit((id==='led_add_brightness'?v:0)+number(p.number_1)));break
   case 'pin_write_digtial':case 'pin_set_pwm_with_duty_and_frquency':{
    const pwm=p.PWM_value!=null?{duty:limit(p.PWM_value),hz:limit(p.fieldMenu_3,1,100000)}:null
    apply(hw.pins,p.pin_number??k,(_,i)=>{hw.pwm[i]=pwm;return +(pwm?pwm.duty>0:number(p.Digtial_value)!==0)})
    break
   }
   case 'mbuild_ultrasonic2_set_bri':case 'mbuild_ultrasonic2_add_bri':case 'mbuild_ultrasonic2_off_led':
    hw.emotion=null
    apply(hw.ultrasonic,p.order??p.inputMenu_3,v=>p.bv==null?0:limit((id.endsWith('add_bri')?v:0)+number(p.bv)));break
   case 'mbuild_ultrasonic2_show_emotion':
    hw.emotion=clean(p.emotion)
    if(hw.emotion!=='sleepy')throw Error('Expresión de ultrasonidos sin simular')
    hw.ultrasonic=[0,0,80,80,80,80,0,0];break
   case 'BLOCK_1618382823173':hw.fill=clean(p.fieldMenu_3);break
   case 'BLOCK_1620904215289':hw.fill=null;break
   case 'BLOCK_1626250042594':hw.target={rgb:[p.r,p.g,p.b].map(v=>limit(v,0,255)),tolerance:limit(p.tolerance,0,255)};break
   case 'BLOCK_1663048571053':hw.reference=detectors.map(d=>channel(d,'gray'));break
   case 'BLOCK_1663048571165':hw.mode=clean(p.mode);break
   case 'reset_axis_rotation_angle':case 'reset_yaw':
    for(const a of axes)if(id==='reset_yaw'?a==='z':['all',a].includes(clean(p.axis)))hw.zero[a]=reading('axis_rotation_angle_'+a)
    break
   case 'direction_key_count_reset':case 'button_count_reset':hw.offset[clean(k)]=keyCount(clean(k));break
   case 'makex_mode':hw.makex=clean(k);break
   case 'follow_mblock_sprite':hw.sprite={name:String(p.spriteMenu_1),scale:number(p.GRADE),x:state.dx,y:state.dy};break
   case 'encoder_motor_reset_angle':apply(hw.angle,sel,()=>0);break
   case 'encoder_motor_lock_and_unlock':apply(hw.lock,sel,()=>clean(p.fieldMenu_2)==='1');break
   case 'set_para':hw.para=clean(p.PARA);break
   default:throw Error('Acción sin simular '+id)
  }
 }
 function drive(id,p){
  const sel=p.inputMenu_1??p.fieldMenu_1??'all'
  const power=id==='encoder_motor_drive_power'||clean(p.fieldMenu_4)==='power'
  const rpm=v=>limit(number(v)*(power?2:1),-200,200)
  let ms
  if(id.startsWith('encoder_motor_drive_'))hw.rpm=[rpm(p.LEFT_POWER),rpm(p.RIGHT_POWER??p.number_2)]
  else if(id==='encoder_motor_stop')apply(hw.rpm,sel,()=>0)
  else if(id==='encoder_motor_set_with_time_angle_and_circle'){
   const angle=limit(p.LEFT_POWER,-36000,36000)
   apply(hw.rpm,sel,()=>Math.sign(angle)*100)
   ms=Math.abs(angle)/.6
  }else{
   apply(hw.rpm,sel,()=>rpm(p.LEFT_POWER))
   if(id==='encoder_motor_set_with_time')ms=limit(p.number_3,0,60)*1000
  }
  return {ms,stop:()=>apply(hw.rpm,sel,()=>0)}
 }
 function integrate(cm,deg){
  const f=cm*360/(6.5*Math.PI),t=deg*12/6.5
  hw.angle[0]+=f+t;hw.angle[1]+=-f+t
  if(hw.sprite){hw.sprite.x=state.dx*hw.sprite.scale;hw.sprite.y=-state.dy*hw.sprite.scale}
 }
 return {hw,read,write,drive,integrate,clear,pattern,shift}
}

// Canvas coordinates use the 160 by 128 logical display.
function schoolPaint(ctx,hw){
 if(hw.rotation){
  ctx.save()
  ctx.translate(80,64);ctx.rotate(hw.rotation*Math.PI/180)
  if(Math.abs(hw.rotation)%180===90)ctx.scale(.8,.8)
  ctx.translate(-80,-64)
 }
 if(!hw.bars.length&&!hw.line.length&&!Object.keys(hw.cells).length)return
 const y=n=>126-Math.round(Math.max(0,Math.min(100,n))*1.24)
 const bars=hw.bars.slice(-32)
 ctx.fillStyle='#459dff'
 bars.forEach((v,i)=>ctx.fillRect(i*5,y(v),4,127-y(v)))
 ctx.strokeStyle=ctx.fillStyle='#86fabe'
 ctx.beginPath()
 hw.line.slice(-Math.max(1,Math.floor(160/hw.interval))).forEach((v,i)=>{
  const x=1+i*hw.interval
  if(!i)ctx.moveTo(x,y(v));else ctx.lineTo(x,y(v))
  ctx.fillRect(x-1,y(v)-1,3,3)
 })
 ctx.stroke()
 ctx.font='11px system-ui';ctx.textBaseline='top';ctx.textAlign='left';ctx.fillStyle='#fff'
 const cols=Math.max(1,...Object.keys(hw.cells).map(k=>+k.split(',')[1]+1)),w=160/cols
 for(const [key,text] of Object.entries(hw.cells)){
  const [r,c]=key.split(',').map(Number)
  ctx.fillText(text,c*w+2,r*16+1,w-4)
 }
}
function schoolInfo(root,state){
 const h=state.hw,mon=root.querySelector('aside'),out=root.querySelector('[data-ports]')
 if(mon){
  const summary=(h?.monitors||[]).map(t=>{
   const name=t.slice(1)
   const v=t[0]==='l'?(state.lists[name]||[]).slice(0,20).join(', '):state.vars[name]??0
   return name+' = '+String(v).slice(0,100)
  })
  if(h?.sprite)summary.push(h.sprite.name+' · x '+Math.round(h.sprite.x)+'  y '+Math.round(h.sprite.y))
  mon.textContent=summary.join('\n')
 }
 if(!out||!h||!out.isConnected)return
 const {t,option}=robotUI
 out.textContent=[
  'EM1 / EM2   '+h.rpm.map(Math.round).join(' / ')+' rpm   '+h.angle.map(Math.round).join(' / ')+'°',
  'M1 / M2   '+h.motors.join(' / ')+' %',
  'Servos   '+h.servo.map(n=>n==null?t('libre','free'):n+'°').join('   '),
  t('Pines   ','Pins   ')+h.pins.map((n,i)=>h.pwm[i]?h.pwm[i].duty+'% '+h.pwm[i].hz+' Hz':n).join('   '),
  t('Ultrasonidos   ','Ultrasonic   ')+option(h.emotion||'')+' '+h.ultrasonic.join(' '),
  'RGB   '+(option(h.fill)||t('apagado','off'))+' · '+(h.mode||'')+(h.reference?t(' · calibrado',' · calibrated'):''),
  t('Freno   ','Brake   ')+h.lock.map(v=>v?t('sí','yes'):'no').join(' / ')+'   '+(h.para||'')+' '+option(h.makex||'')
 ].join('\n')
 h.strips.forEach((row,i)=>{
  const line=document.createElement('div')
  line.append('S'+(i+1)+' ')
  for(const rgb of row){
   const pixel=document.createElement('b')
   pixel.style.cssText='display:inline-block;width:10px;height:10px;border-radius:50%;margin:1px;background:#425469'
   if(rgb)pixel.style.background='rgb('+rgb.map(v=>v*h.brightness[i]/100).join(',')+')'
   line.append(pixel)
  }
  out.append(line)
 })
}
function schoolPanel(box,s,change){
 const {t,bind,label,option}=robotUI
 const more=document.createElement('details'),title=document.createElement('summary')
 bind(title,()=>t('Sensores virtuales y puertos','Virtual sensors and ports'))
 title.style.cursor='pointer';more.append(title);box.append(more)
 const ports=document.createElement('pre');ports.dataset.ports=''
 ports.style.cssText='font:12px/1.65 monospace;white-space:pre-wrap';more.append(ports)
 function input(k,render,values,min=-360,max=360){
  const l=document.createElement('label'),el=document.createElement(values?'select':'input')
  l.style.cssText='display:flex;justify-content:space-between;gap:8px;margin:6px 0'
  if(values){
   for(const v of values)el.add(bind(new Option('',v),()=>option(v)||'—'))
   el.value=s[k]||''
  }else{
   el.type='number';el.min=min;el.max=max;el.step='any';el.value=s[k]??0;el.style.width='82px'
  }
  el.dataset.sensor=k
  el.onchange=()=>{
   if(!el.reportValidity())return
   const old=s[k]
   s[k]=values?el.value:Number(el.value)
   change(k,old)
  }
  l.append(label(render),el);more.append(l)
 }
 input('direction',()=>t('Mando','Joystick'),['','middle','up','down','left','right'])
 input('attitude',()=>t('Postura','Orientation'),['','tiltforward','tiltbackward','tiltleft','tiltright','faceup','facedown'])
 input('action',()=>t('Acción','Action'),['','waveup','wavedown','waveleft','waveright','shake','freefall'])
 input('makex',()=>t('MakeX','MakeX'),['','auto','manual'])
 input('battery',()=>t('Batería (%)','Battery (%)'),null,0,100)
 input('mask',()=>t('L2 L1 R1 R2 · máscara de línea','L2 L1 R1 R2 · line mask'),null,0,15)
 for(const k of ['red','green','blue','gray','light'])input(k,()=>'RGB · '+option(k),null,0,255)
 for(const [k,es,en] of [['shaked_value','Sacudida','Shake intensity'],['wave_angle','Ángulo de giro','Turn angle'],['wave_speed','Velocidad de giro','Turn speed']])input(k,()=>t(es,en))
 for(const k of ['up','down','left','right'])input('tilt_'+k,()=>t('Inclinación · ','Tilt · ')+option(k))
 for(const a of ['x','y','z']){
  input('axis_acceleration_'+a,()=>t('Aceleración · ','Acceleration · ')+a,null,-16000,16000)
  input('axis_angle_speed_'+a,()=>t('Velocidad angular · ','Angular velocity · ')+a,null,-2000,2000)
  input('axis_rotation_angle_'+a,()=>t('Rotación · ','Rotation · ')+a,null,-36000,36000)
 }
}
