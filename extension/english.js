// Match only the caption owned by a block. Never translate user values or variable names.
// The existing visual interpreter uses Spanish tokens internally in both languages.
const englishCaptions=new Map(Object.entries({
 'play|until done':'toca|hasta que termine','play':'toca',
 'start recording':'iniciar grabación','stop recording':'detener grabación',
 'play recording until done':'reproducir grabación hasta el final','play recording':'reproducir grabación',
 'play note|for|beat':'toca nota|durante|tiempos','play|for|beat':'toca|durante|tiempos',
 'increase audio speed by|%':'aumenta la velocidad de audio un|%','set audio speed to|%':'pon la velocidad de audio a|%',
 'audio speed':'velocidad de audio','increase volume by|%':'aumenta el volumen un|%',
 'set volume to|%':'pon el volumen a|%','volume(%)':'volumen (%)',
 'play sound at|hz for|secs':'toca sonido a|Hz durante|segundos',
 'play sound at|hz':'reproducir sonido a|Hz','stop all sounds':'detener todos los sonidos',
 'play led animation|rainbow|until done':'reproduce animación LED|arco iris|hasta terminar',
 'display':'muestra','roll|leds rightwards':'mueve LEDs|hacia la derecha','roll|leds leftwards':'mueve LEDs|hacia la izquierda',
 'led|displays|for|secs':'LED|encendido en|durante|seg','led|displays':'LED|encendido en',
 'led|displays r|g|b|for|secs':'LED|encendido en Ro:|Ve:|Az:|durante|seg','led|displays r|g|b':'LED|encendido en Ro:|Ve:|Az:',
 'increase led brightness by|%':'aumenta brillo de LED un|%','set brightness to|%':'fijar brillo a|%',
 'led brightness(%)':'brillo del LED (%)','turn off led':'apaga LED',
 'print|and move to a newline':'escribe|y pasa a la línea siguiente','print':'escribe',
 'set print size to':'fija tamaño de impresión a','clear screen':'borra la pantalla',
 'line chart, add data':'gráfico de líneas, añadir datos','line chart, set spacing to|pixel':'gráfico de líneas, fijar espaciado a|píxeles',
 'bar chart, add data':'gráfico de barras, añadir datos','table, input|at row|, column':'tabla, escribir|en fila|, columna',
 'set brush color':'color de pincel','set brush color to r|g|b':'pon color de pincel a Ro:|, Ve:|, Az:',
 'screen towards':'pantalla','control|to follow cyberpi with sensitivity':'controla|para seguir a CyberPi con sensibilidad',
 'shaking strength':'fuerza de sacudida','waving direction (°)':'dirección de movimiento (°)','waving speed':'velocidad de movimiento',
 'reset yaw angle':'reiniciar ángulo de dirección','loudness':'intensidad del sonido','ambient light intensity':'intensidad de luz ambiente',
 'timer(s)':'temporizador(es)','reset timer':'reiniciar cronómetro','hostname':'nombre del equipo','battery level(%)':'nivel de batería (%)',
 'broadcast message|on lan':'emitir mensaje|en red','broadcast message|with value|on lan':'emitir mensaje|en red con valor',
 'when receiving|broadcast on lan':'al recibir|en LAN','lan broadcast|value received':'valor recibido del mensaje de red',
 'connect to wi-fi|password':'conecta al WiFi|con contraseña','network connected?':'¿red conectada?',
 'connect to wi-fi again':'conectar de nuevo a Wi-Fi','disconnect from wi-fi':'desconectar del Wi-Fi',
 'speak':'di|en','recognize|secs':'reconoce|seg','speech recognition result':'resultado del reconocimiento de voz',
 'translate|into':'traducir|a','send user cloud broadcast':'envía mensaje|a la nube de usuario',
 'send user cloud broadcast|with value':'envía mensaje|a la nube de usuario con valor',
 'when receiving user cloud broadcast':'al recibir mensaje|de la nube de usuario',
 'user cloud broadcast|value received':'valor del mensaje|recibido de la nube de usuario',
 'when cyberpi starts up':'cuando CyberPi se inicia','when|clicked':'cuando clic en',
 'broadcast':'envia','broadcast|and wait':'envia|y espera',
 'restart cyberpi':'reiniciar CyberPi','insert code':'insertar código','wait|seconds':'espera|segundos',
 'if|then':'si|entonces','if|then|else':'si|entonces|si no','while|repeat':'mientras se repite',
 'repeat until':'repite hasta que','forever':'para siempre','repeat':'repite','break':'romper','continue':'continuar',
 'wait until':'espera hasta que','stop|all':'parar todos','stop|this script':'detener este programa',
 'pick random|to':'número al azar entre|y','and':'y','or':'o','not':'no','join':'une|y',
 'letter|of':'letra|de','length of':'longitud de','contains|?':'¿|contiene|?','mod':'resto de|/','round':'redondear',
 'answer':'respuesta',
 'encoder motor|rotates by|°':'motor con encoder|gira|°',
 'encoder motor em1|rotates at|rpm, encoder motor em2|rotates at|rpm':'motor con encoder EM1|gira a|rpm, motor con encoder EM2|gira a|rpm',
 'encoder motor em1|rotates at|% power, encoder motor em2|rotates at|% power':'motor con encoder EM1|gira a potencia|%, motor con encoder EM2|gira a potencia|%',
 'encoder motor|rotated angle (°)':'ángulo de giro|del motor con encoder|(°)',
 'reset encoder motor|rotated angle':'reinicia el ángulo de giro|del motor con encoder',
 'motor|rotates at|% power':'motor|gira a potencia|%','motor|rotates with power up|%':'motor|aumenta la potencia un|%',
 'set motor m1 power to|% , motor m2 power to|%':'pon la potencia del motor M1 a|%, potencia del motor M2 a|%',
 'motor|rotation output power(%)':'potencia de giro del motor|(%)','stop motor':'parar motor',
 'set servo|angle to|°':'pon el servo|en ángulo|°','increase servo|angle by|°':'suma|° al ángulo del servo',
 'set servo angle s1|° , s2|° , s3|°, s4|°':'pon ángulo de servo: S1|° , S2|° , S3|°, S4|°',
 'servo|current angle (°)':'ángulo del servo|(°)','servo|release angle':'liberar ángulo del servo',
 'servo|back to zero position':'poner servo|en la posición cero','led strip|lights up':'Tira de LED|encendida',
 'led strip|led|displays color':'LED|de la tira de LED|en color','led strip|led|displays r:|g:|b:':'LED|de la tira de LED|en color Ro:|, Ve:|, Az:',
 'led strip|rolls|leds with cycle':'tira LED|desplazar LEDs|con ciclo','led strip|led|lights off':'apaga LED|de la tira LED',
 'increase led strip|brightness by|%':'aumenta el brillo de la tira LED|un|%','set led strip|brightness to|%':'pon brillo de la tira LED|al|%',
 'led strip|brightness(%)':'brillo de la tira LED|(%)','pin|on high level?':'¿pin|en nivel alto?',
 'digital read pin':'valor del pin digital','voltage read pin|(v)':'voltaje del pin|(V)',
 'digital write|to pin':'escribe valor digital|al pin','analog write to pin|, duty cycle|%, frequency|hz':'escribe valor analógico al pin|, ciclo de servicio|%, frecuencia|Hz',
 'ultrasonic 2|distance to an object (cm)':'distancia del sensor de ultrasonidos 2|a un objeto (cm)',
 'ultrasonic 2|out of range?':'¿sensor de ultrasonidos 2|fuera de rango?',
 'ultrasonic 2|sets ambient light|brightness to|%':'sensor de ultrasonidos 2|fijar brillo de luz ambiente|a|%',
 'ultrasonic 2|increases ambient light|brightness by|%':'sensor de ultrasonidos 2|aumentar brillo de luz ambiente|un|%',
 'ultrasonic 2|ambient light|brightness':'sensor de ultrasonidos 2|brillo de luz ambiente',
 'ultrasonic 2|turns off ambient light':'sensor de ultrasonidos 2|luz ambiente|apagada',
 'ultrasonic 2|displays emotion':'sensor de ultrasonido 2|muestra emoción',
 'quad rgb sensor|probe|detects|?':'¿detector|del sensor cuádruple RGB|detecta|?',
 'quad rgb sensor|probe|detects':'detector|del sensor cuádruple RGB|detecta',
 'quad rgb sensor|deviation (-100~100)':'desviación del sensor cuádruple RGB|(-100...100)',
 'quad rgb sensor|turns off fill light':'apaga la luz de relleno del sensor cuádruple RGB',
 'quad rgb sensor|define color to r|g|b|with tolerance':'sensor cuádruple RGB|ajusta color a R|V|A|con tolerancia'
}))

function editorCaption(own,category=''){
 const key=own.join('|').toLowerCase().replaceAll('？','?')
 const [a,b,c,d]=own, last=own.at(-1)
 if(category==='data'){
  if(own.length===1)return own
  if(a==='set'&&c==='to')return ['fija',b,'a']
  if(a==='change'&&c==='by')return ['cambia',b,'unidades']
  if(b==='contains')return ['¿',a,'contiene','?']
  if(a==='replace item')return ['sustituye elemento','de',c,'por']
  if(a==='item'||a==='item # of')return ['elemento','de',c]
  if(a==='insert')return ['inserta','en posición','de',last]
  const verb=new Map([['add','añade'],['delete','borra'],['delete all of','borra todo de'],['length of','longitud de'],
   ['show variable','muestra variable'],['hide variable','oculta variable'],['show list','muestra lista'],['hide list','oculta lista']]).get(a)
  if(verb)return [verb,last]
  return own
 }
 const fixed=englishCaptions.get(key)
 if(fixed)return fixed.split('|')
 if(a==='show label')return !own.some(token=>/^at x/i.test(token))?['muestra etiqueta',b,'centrado en la pantalla','a tamaño','píxeles']:['muestra etiqueta',b,'en X:',', Y:','a tamaño','píxeles']
 if(a==='when I receive')return own.length>1?['al recibir',b]:['al recibir']
 if(a==='when button')return ['al pulsar el botón',b]
 if(a==='when joystick')return ['cuando el mando de juego','pulsado',b]
 if(a==='when CyberPi')return ['cuando CyberPi','inclinación '+b]
 if(a==='when'&&c==='key pressed')return ['cuando tecla',b,'pulsada']
 if(a==='when'&&c==='detected')return ['cuando','movimiento '+b,'detectado']
 if(a==='when'&&c==='value')return ['cuando valor',b==='light'?'luz':'sonido',d]
 if(a==='count with')return ['contar con',b,'de','a','por paso','repetir']
 if(a==='read'&&b==='in')return ['lee','como un',({integer:'entero',string:'texto',text:'texto'})[c]||c]
 if(b==='of'&&own.length===2)return [a,'de']
 if(a==='set LAN channel to')return ['pon el canal de LAN a',b]
 if(a==='air quality')return ['calidad del aire',b,'en',c]
 if(/^(sunrise|sunset)$/.test(b))return [b,'del sol',a,c]
 if(/temperature|weather|humidity/.test(b)&&own.length===2)return [b.replace('℃','°C').replace('℉','°F'),a]
 if(b==="'s"&&/UTC/.test(a))return ['obtener',c,'de',a]
 if(b==="'s date and time")return ['fecha y hora del',a]
 if(b==='of date and time')return [a,'de fecha y hora']
 if(a==='motion sensor')return ['aceleración en eje',b]
 if(a==='angle speed around')return ['velocidad en eje',b]
 if(a==='rotated angle around')return ['ángulo de rotación en eje',b]
 if(a==='reset rotated angle around')return ['reiniciar ángulo de rotación en eje',b]
 if(/^tilted /.test(a))return [b==='?'?'inclinado':'ángulo de inclinación',a]
 if(b==='detected?')return ['¿detectado',a,'?']
 if(a==='joystick')return [c==='counts'?'contador de mando de juego':'mando de juego',b]
 if(a==='reset joystick')return ['reiniciar contadores de palanca',b]
 if(a==='button')return [c==='pressed?'?'¿pulsado botón':'número de pulsaciones del botón',b]
 if(a==='reset button')return ['reiniciar contador de pulsaciones del botón',b]
 if(a==='competition in')return ['competición en','etapa',b==='automatic'?'automática':b]
 if(/^moves (forward|backward)/.test(a))return [a.includes('back')?'retrocede':'avanza','a',/\bfor\b/.test(key)?'rpm durante':'rpm']
 if(a==='moves')return [c,b.includes('back')?'retrocede':'avanza']
 if(a==='turns')return ['girar a la',b==='right'?'derecha':'izquierda','°']
 if(a==='stop encoder motor')return ['para motor con encoder',b]
 if(a==='encoder motor'){
  if(c==='autolock')return [b==='enables'?'activado':'desactivado','autobloqueo del motor con encoder']
  const unit=key.includes('power')?'potencia':'velocidad'
  if(b==="'s")return [unit,'del motor con encoder']
  if(b==='rotates at')return ['motor con encoder','gira',unit,key.includes('for')?'durante':'']
 }
 if(b==='chassis parameters')return ['parámetros del chasis',a==='calibrate'?'calibrar':a]
 if(a==='quad rgb sensor'){
  if(c==='performs calibration')return ['calibra sensor cuádruple RGB',b]
  if(b?.startsWith('set fill light'))return ['pon el color del sensor cuádruple RGB',c]
  const pair=b==="L1, R1's"
  const k=pair?c:b,kind=k==='line'?'línea':k==='background'?'fondo':'objetivo'
  return [pair?'L1, R1':'estado',kind,'del sensor cuádruple RGB',key.includes('in status')?'en estado':pair?'(0...3)':'(0...15)']
 }
 if(a==='sets color detection mode to')return ['establece el modo de detección de color',b.toLowerCase()]
 return own
}
function editorInputs(own,inputs,args){
 if(inputs.length<2)return
 const [a,b]=own
 const probe=a?.toLowerCase()==='quad rgb sensor'&&b?.toLowerCase()==='probe'
 const reversed=probe||a==='increase servo'||(a==='LED strip'&&b==='LED')
 // In English the sensor index or port is drawn on the left. Imported
 // stacks may keep the opposite DOM order, even after changing languages.
 if(reversed){
  const [first,second]=args.map(node=>node.getBoundingClientRect().left)
  if(first>second)return
 }else if(a!=='speak'||args[0].getAttribute('data-argument-type')!=='dropdown')return
 ;[inputs[0],inputs[1]]=[inputs[1],inputs[0]]
}
