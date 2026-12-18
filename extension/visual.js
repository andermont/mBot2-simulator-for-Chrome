// SVG fallback for workspaces without a public Blockly API.
// Match the block's own caption only. Child text can be arbitrary user data.
function schoolDirection(t){
 for(const [re,d] of [[/izquierda|left|←/,'left'],[/derecha|right|→/,'right'],[/centro|middle/,'middle'],[/arriba|\bup\b|↑/,'up'],[/abajo|\bdown\b|↓/,'down'],[/adelante|forward/,'forward'],[/atrás|backward/,'backward']])if(re.test(t))return d
 return ''
}
function schoolHat(words){
 if(typeof serviceHat==='function'){
  const name=serviceHat(words)
  if(name)return name
 }
 const t=words.join(' ').toLowerCase(),dir=schoolDirection(t)
 if(t.startsWith('cuando el mando')&&dir)return '@mando '+dir
 if(t.startsWith('cuando cyberpi inclin')&&dir)return '@postura tilt'+dir
 if(t.startsWith('cuando movimiento')&&dir)return '@acción wave'+dir
 if(t.includes('cuando valor')){
  const n=words.find(x=>/^-?\d+([.,]\d+)?$/.test(x))
  if(n&&/luz|sonido/.test(t))return '@sensor '+(t.includes('luz')?'light_sensor':'sound_sensor')+' '+(t.includes('>')?'greater':'smaller')+' '+n.replace(',','.')
 }
 if(t.startsWith('cuando tecla ')){
  const k=words[1].toLowerCase()
  return '@tecla '+(({espacio:'space',cualquiera:'any'})[k]||(dir?dir+' arrow':k))
 }
}
function schoolVisual(g,own,values,reporter){
 if(typeof serviceVisual==='function'){
  const parsed=serviceVisual(own,values,reporter)
  if(parsed)return parsed
 }
 const t=own.join(' ').toLowerCase(),dir=schoolDirection(t)
 const port=v=>typeof v==='string'?(v.match(/\b(?:em|m|s|r|l)[1-4]\b/i)?.[0].toUpperCase()||v.replace(/^\(\d+\)\s*/,'')):v
 const [a,b,c,d,e]=values.map(port)
 const dev=(device,params={})=>({fields:[],device,params})
 const key=fieldMenu_1=>({fieldMenu_1})
 const servo=()=>({fieldMenu_1:a,angle:b})
 const motor=()=>({inputMenu_1:a,LEFT_POWER:b,fieldMenu_4:t.includes('potencia')?'power':'speed',number_3:c})
 const us=(id,p={})=>dev('mbuild_ultrasonic2_'+id,{index:a,...p})
 const kind=t.includes('línea')?'line':t.includes('fondo')?'background':'target'
 const side=own.at(-1)?.toLowerCase()
 const axis=own.find(w=>/^[xyz]$/i.test(w))?.toLowerCase()
 if(reporter){
  if(t.startsWith('competición en'))return dev('makex_mode',key(side==='automática'?'auto':side))
  if(t.includes('fuera de rango')&&t.includes('ultrasonido'))return us('out_of_range')
  if(t.includes('ultrasonido')&&t.includes('brillo'))return us('get_bri',{order:b})
  if(t.includes('del motor con encoder'))return t.includes('ángulo')?dev('encoder_motor_get_angle',{inputMenu_1:a}):dev('encoder_motor_get_speed',{inputMenu_2:a,fieldMenu_3:t.includes('potencia')?'power':'speed'})
  if(t.startsWith('potencia de giro del motor'))return dev('motor_get_power_cw',key(a))
  if(t.startsWith('ángulo del servo'))return dev('servo_get_angle',key(a))
  if(t.startsWith('brillo de la tira'))return dev('led_get_brightness',key(a))
  if(t.startsWith('¿pin'))return dev('pin_is_high',{pin_number:a})
  if(t.startsWith('valor del pin'))return dev('pin_read_digtial',{pin_number:a})
  if(t.startsWith('voltaje del pin'))return dev('pin_use_5V_read_digtial',{inputMenu_1:a})
  if(t.includes('sensor cuádruple rgb')){
   if(t.includes('desviación'))return dev('get_off_track',{index:a})
   if(t.includes('detector')){
    const name=String(c).toLowerCase()
    const value=[/rojo|red|\br value/,/verde|green|\bg value/,/azul|blue|\bb value/,/gris|gr[ea]y/,/luz|light/].findIndex(re=>re.test(name))
    return dev(t.includes('?')?'is_line_and_background':'get_rgb_gray_light',{inputMenu_2:a,index:b,inputMenu_3:value>=0?['red','green','blue','gray','light'][value]:/línea|^line$/.test(name)?'line':/fondo|background/.test(name)?'background':'target'})
   }
   const inputMenu_2=typeof values[1]==='string'?(values[1].match(/^\((\d+)\)/)?.[1]??b):b
   const cmd=t.includes('en estado')?(t.includes('l1')?'get_sta_with_inputMenu':'BLOCK_1618364921511'):(t.includes('0...3')?'BLOCK_1618397596925':'BLOCK_1618397679204')
   return dev(cmd,{index:a,inputMenu_1:kind,inputMenu_2})
  }
  if(t.includes('mando de juego'))return dev(t.includes('contador')?'direction_key_count':'direction_key_press',key(dir))
  if(t.startsWith('número de pulsaciones'))return dev('button_count',key(side))
  if(t==='nombre del equipo')return dev('name')
  if(t.startsWith('nivel de batería'))return dev('battery_macaddress_blename_and_so_on',key('battery'))
  if(t.startsWith('inclinado'))return dev('detect_attitude',{tilt:'tilt'+dir})
  if(t.startsWith('¿detectado'))return dev('detect_action',{tilt:dir?'wave'+dir:'shake'})
  if(t==='fuerza de sacudida')return dev('shaked_value')
  if(t.startsWith('dirección de movimiento'))return dev('wave_angle')
  if(t==='velocidad de movimiento')return dev('wave_speed')
  if(t.startsWith('ángulo de inclinación'))return dev('tilt_degree',{rotation:({forward:'up',backward:'down'})[dir]||dir})
  if(axis&&t.includes('eje'))return dev(t.includes('aceleración')?'axis_acceleration':t.includes('velocidad')?'axis_angle_speed':'axis_rotation_angle',{axis})
  return
 }
 if(t.startsWith('motor con encoder em1'))return dev(t.includes('potencia')?'encoder_motor_drive_power':'encoder_motor_drive_speed2',{LEFT_POWER:a,RIGHT_POWER:b})
 if(t.startsWith('motor con encoder'))return dev(t.includes('°')?'encoder_motor_set_with_time_angle_and_circle':t.includes('durante')?'encoder_motor_set_with_time':'encoder_motor_set',motor())
 if(t.startsWith('para motor con encoder'))return dev('encoder_motor_stop',key(port(side)))
 if(t.startsWith('reinicia el ángulo de giro'))return dev('encoder_motor_reset_angle',{inputMenu_1:a})
 if(t.includes('autobloqueo del motor'))return dev('encoder_motor_lock_and_unlock',{inputMenu_1:a,fieldMenu_2:t.startsWith('activado')?1:0})
 if(t.startsWith('parámetros del chasis'))return dev('set_para',{PARA:side==='calibrar'?'set_auto':side})
 if(t.startsWith('motor gira a potencia'))return dev('motor_set_power_cw',{...key(a),number_2:b})
 if(t.startsWith('motor aumenta'))return dev('motor_add_power_cw',{...key(a),power:b})
 if(t.startsWith('pon la potencia del motor'))return dev('motor_driver_power_cw',{number_1:a,number_2:b})
 if(t==='parar motor')return dev('motor_stop_power',key(a))
 if(t.startsWith('pon el servo'))return dev('servo_set_angle',servo())
 if(t.includes('al ángulo del servo'))return dev('servo_add_angle',{...key(b),angle:a})
 if(t.startsWith('pon ángulo de servo'))return dev('servo_driver',{number_1:a,number_2:b,number_3:c,number_4:d})
 if(t.startsWith('liberar ángulo del servo'))return dev('servo_release_angle',key(a))
 if(t.startsWith('poner servo'))return dev('servo_reset_angle_to_zero',key(a))
 if(t.startsWith('escribe valor digital'))return dev('pin_write_digtial',{Digtial_value:a,...key(b)})
 if(t.startsWith('escribe valor analógico'))return dev('pin_set_pwm_with_duty_and_frquency',{pin_number:a,PWM_value:b,fieldMenu_3:c})
 if(t.includes('de la tira')&&t.includes('led')&&/^(apaga led|led )/.test(t)){
  return dev(t.includes('apaga')?'led_off':t.includes('ro:')?'led_on_with_rgb':'led_on_with_color',{fieldMenu_2:a,fieldMenu_1:b,r:c,g:d,b:e,color_1:c})
 }
 if(t.includes('brillo')&&t.includes('tira'))return dev(t.includes('aumenta')?'led_add_brightness':'led_set_brightness',{...key(a),number_1:b})
 if(t.includes('desplazar leds'))return dev('led_move_with_cycle',{...key(a),number_2:b,number_3:c})
 if(t==='muestra'||t==='tira de led encendida'){
  const fills=[...g.querySelectorAll('rect[dataindex]')].filter(el=>el.closest('g[data-shapes]')===g).map(el=>el.getAttribute('fill').toLowerCase())
  const code=fills.map(v=>v==='transparent'||v==='none'?0:schoolColors.indexOf(v)).join('')
  return dev(t==='muestra'?'show_led':'led_show',{...key(a),ledRing:code,facePanel:code})
 }
 if(t.startsWith('mueve leds'))return dev('move_led',{led_number:dir==='left'?{op:'-',values:[0,a]}:a})
 if(t.startsWith('reproduce animación led'))return dev('play_led_animation_until',{LED_animation:t.includes('arco iris')?'rainbow':own[1]})
 if(t.startsWith('gráfico de líneas, añadir'))return dev('display_line_chart_add_data',{number_1:a})
 if(t.startsWith('gráfico de líneas, fijar'))return dev('display_bar_chart_set_interval',{number_3:a})
 if(t.startsWith('gráfico de barras'))return dev('display_bar_chart_add_data',{number_1:a})
 if(t.startsWith('tabla, escribir'))return dev('display_table_add_data_at_row_column_2',{string_3:values[0],...key(b),fieldMenu_2:c})
 if(t==='pantalla')return dev('display_rotate_to_2',key(typeof a==='string'?a.match(/-?\d+/)?.[0]:a))
 if(t.startsWith('sensor de ultrasonido')){
  if(t.includes('emoción'))return us('show_emotion',{emotion:['esperando','standby'].includes(b)?'sleepy':b})
  if(t.includes('apagada'))return us('off_led',{inputMenu_3:b})
  return us(t.includes('aumentar')?'add_bri':'set_bri',{order:b,bv:c})
 }
 if(t.includes('sensor cuádruple rgb')){
  if(t.startsWith('pon el color'))return dev('BLOCK_1618382823173',{index:a,fieldMenu_3:({verde:'green',rojo:'red',azul:'blue'})[side]||side})
  if(t.startsWith('apaga'))return dev('BLOCK_1620904215289',{index:a})
  if(t.startsWith('calibra'))return dev('BLOCK_1663048571053',{index:side})
  if(t.includes('ajusta color'))return dev('BLOCK_1626250042594',{index:a,r:b,g:c,b:d,tolerance:e})
 }
 if(t.startsWith('establece el modo de detección de color'))return dev('BLOCK_1663048571165',{mode:side==='estándar'?'standard':side})
 if(t.startsWith('reiniciar ángulo de rotación'))return dev('reset_axis_rotation_angle',{axis:axis||'all'})
 if(t.startsWith('reiniciar ángulo de dirección'))return dev('reset_yaw')
 if(t.startsWith('reiniciar contador de pulsaciones'))return dev('button_count_reset',key(side))
 if(t.startsWith('reiniciar contadores de palanca'))return dev('direction_key_count_reset',key(dir))
 if(t.startsWith('competición en'))return dev('makex_mode',key(side==='automática'?'auto':side))
 if(t.startsWith('controla para seguir'))return dev('follow_mblock_sprite',{spriteMenu_1:values[0],GRADE:String(b).match(/\d+(\.\d+)?/)?.[0]})
 if(t==='reiniciar cyberpi')return dev('restart')
 if(t==='insertar código')return dev('python_insert',{string_1:values[0]})
 if(t.startsWith('contar con'))return dev('control_for_new',{VARIABLE:own[1],start:a,end:b,step:c})
 if(/^(mostrar?|ocultar?|muestra) (?:la )?(variable|lista)/.test(t)){
  const list=t.includes('lista')
  return dev('data_'+(t.startsWith('ocult')?'hide':'show')+(list?'list':'variable'),{[list?'LIST':'VARIABLE']:own.at(-1)})
 }
}
