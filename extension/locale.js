// Read mBlock's own controls. Its document language may be "zh" in either editor.
const robotUI=(()=>{
 let lang
 function detect(doc){
  for(const [selector,es,en] of [
   ['[data-menu-id="leftMenu-FILE"]','archivo','file'],
   ['.target-device button','dispositivos','devices'],
   ['.target-sprite button','objetos','sprites'],
   ['[data-menu-id="leftMenu-SAVE"]','guardar','save']
  ]){
   const text=doc.querySelector(selector)?.textContent?.trim().toLowerCase()
   if(text===es)return 'es'
   if(text===en)return 'en'
  }
  // Retain the last known language while the editor is re-rendering.
  if(lang)return lang
  for(const code of [doc.documentElement.lang,globalThis.navigator?.language]){
   const match=/^(es|en)\b/i.exec(code)
   if(match)return match[1].toLowerCase()
  }
  return 'es'
 }
 const t=(es,en)=>lang==='en'?en:es
 // Only bind UI text nodes. Never translate values, file contents or names.
 const bindings=new WeakMap()
 function bind(node,render){
  bindings.set(node,render)
  node.dataset.i18n=''
  node.textContent=render()
  return node
 }
 function label(render){return bind(document.createElement('span'),render)}
 function sync(doc,host,root){
  const next=detect(doc)
  if(next===lang)return false
  lang=next
  host.lang=lang
  for(const node of root.querySelectorAll('[data-i18n]')){
   const render=bindings.get(node)
   if(render)node.textContent=render()
  }
  return true
 }
 const options={
  middle:['Centro','Center'],up:['Arriba','Up'],down:['Abajo','Down'],left:['Izquierda','Left'],right:['Derecha','Right'],
  tiltforward:['Hacia delante','Tilt forward'],tiltbackward:['Hacia atrás','Tilt backward'],
  tiltleft:['Hacia la izquierda','Tilt left'],tiltright:['Hacia la derecha','Tilt right'],
  faceup:['Boca arriba','Face up'],facedown:['Boca abajo','Face down'],
  waveup:['Mover hacia arriba','Wave up'],wavedown:['Mover hacia abajo','Wave down'],
  waveleft:['Mover a la izquierda','Wave left'],waveright:['Mover a la derecha','Wave right'],
  shake:['Sacudir','Shake'],freefall:['Caída libre','Free fall'],auto:['Automático','Automatic'],manual:['Manual','Manual'],
  red:['Rojo','Red'],green:['Verde','Green'],blue:['Azul','Blue'],gray:['Gris','Gray'],light:['Luz','Light'],
  white:['Blanco','White'],black:['Negro','Black'],yellow:['Amarillo','Yellow'],cyan:['Cian','Cyan'],purple:['Morado','Purple'],
  sleepy:['Somnoliento','Sleepy'],any:['Cualquiera','Any'],space:['Espacio','Space']
 }
 const option=v=>Object.hasOwn(options,v)?t(...options[v]):v
 const events={
  '@botón':['Botón','Button'],'@mando':['Mando','Joystick'],'@tecla':['Tecla','Key'],
  '@postura':['Postura','Orientation'],'@acción':['Acción','Action'],'@sensor':['Sensor','Sensor'],
  '@nube':['Nube','Cloud'],'@lan':['LAN','LAN']
 }
 function eventName(name){
  if(name==='@inicio')return t('Inicio','Start')
  const cut=name.indexOf(' '),key=name.slice(0,cut),arg=name.slice(cut+1)
  if(cut<0||!Object.hasOwn(events,key))return name
  return t(...events[key])+' · '+(key==='@nube'||key==='@lan'?arg:option(arg))
 }
 // The interpreter also uses these diagnostics for control flow. Translate at the UI boundary.
 const messages={
  'Esperando permiso de Chrome…':'Waiting for Chrome permission…',
  'Activar micro una vez (máx. 30 s)':'Enable mic once (max. 30 s)',
  'Micro disponible para la siguiente grabación':'Mic ready for the next recording',
  'Sin acceso al micro · reintentar':'Mic access denied · retry',
  'Grabando con el micrófono…':'Recording with the mic…',
  'Proyecto demasiado grande':'Project too large',
  'Valor no numérico en el dispositivo':'Non-numeric device value',
  'Patrón LED sin simular':'Unsupported LED pattern',
  'Configura primero el color objetivo':'Set the target color first',
  'Detector RGB desconocido':'Unknown RGB sensor',
  'Expresión de ultrasonidos sin simular':'Unsupported ultrasonic sensor expression',
  'Expresión demasiado larga':'Expression too long',
  'Botón no reconocido':'Unknown button',
  'Grafo inválido':'Invalid block graph',
  'Falta un bloque':'Missing block',
  'Faltan datos de sonido':'Missing sound data',
  'Dirección desconocida':'Unknown direction',
  'Parada de motor individual no admitida':'Stopping a single motor is unsupported',
  'Posición no admitida':'Unsupported position',
  'Falta la duración del LED':'Missing LED duration',
  'Evento ausente':'Missing event',
  'Selecciona un .mblock de hasta 100 MB':'Choose a .mblock file up to 100 MB',
  'Archivo mBlock no válido':'Invalid mBlock file',
  'Compresión no compatible':'Unsupported compression',
  'Demasiados bloques':'Too many blocks',
  'No hay instrucciones de mBot2 o CyberPi en este archivo':'This file has no mBot2 or CyberPi instructions',
  'Falta project.json':'Missing project.json',
  'El mensaje necesita un nombre de 1 a 256 caracteres':'Message names must have 1 to 256 characters',
  'Zona horaria desconocida':'Unknown time zone',
  'Desplazamiento UTC fuera de rango':'UTC offset out of range',
  'Campo de fecha desconocido':'Unknown date field',
  'Traducción sin configurar. Añade la frase y el idioma en el panel de simulación.':'Set the phrase and language in the simulator panel to translate.',
  'Selecciona la misma ubicación en los datos simulados':'Select the same location in the simulated data',
  'Hora solar inválida':'Invalid solar time',
  'Indicador de aire sin configurar':'Air quality indicator not set',
  'Dato meteorológico sin configurar':'Weather data not set',
  'Se esperaba un número':'Expected a number',
  'Micrófono no disponible':'Microphone unavailable',
  'No se pudo leer la grabación':'Could not read the recording',
  'Entrada de servicio desconocida':'Unknown service input',
  'Primero inicia y detén una grabación':'Start and stop a recording first',
  'Canal LAN inválido':'Invalid LAN channel',
  'Entrada de lista ambigua. Prueba el archivo .mblock.':'Ambiguous list input. Try opening the .mblock file.',
  'Faltan datos de la etiqueta':'Missing label data',
  'Romper fuera de un bucle':'Break outside a loop',
  'Continuar fuera de un bucle':'Continue outside a loop',
  'Demasiados mensajes simultáneos':'Too many simultaneous messages',
  'Demasiados mensajes anidados':'Too many nested messages',
  'El paso del bucle no puede ser cero':'Loop step cannot be zero',
  'Máximo de 100000 vueltas':'Loop limit reached (100,000 iterations)',
  'Python parcial. Solo se simula cyberpi.console.print o println con texto literal.':'Limited Python support. Only cyberpi.console.print or println with literal text is simulated.',
  'Animación LED sin simular':'Unsupported LED animation',
  'Lista demasiado grande':'List too large',
  'Tamaño de impresión no admitido':'Unsupported print size',
  'Se necesitan dos velocidades':'Two speeds are required',
  'LED fuera de rango':'LED out of range',
  'No se pudieron leer los mensajes. Clic derecho para probar el archivo.':'Could not read messages. Right-click to try the file.',
  'Sonido desconocido en este proyecto':'Unknown sound in this project'
 }
 const prefixes={
  'Puerto fuera de rango ':'Port out of range ', 'Dato del sistema sin simular ':'Unsupported system data ',
  'Entrada sin simular ':'Unsupported input ', 'Acción sin simular ':'Unsupported action ',
  'Color LED no reconocido: ':'Unknown LED color: ', 'Entrada sin traducir: ':'Unrecognized input: ',
  'Bloque personalizado sin definición: ':'Undefined custom block: ', 'Parámetros incorrectos: ':'Invalid parameters: ',
  'Parada no admitida: ':'Unsupported stop: ', 'Instrucción sin traducir: ':'Unrecognized instruction: ',
  'Servicio sin implementar ':'Unsupported service ', 'Entrada no admitida: ':'Unsupported input: ',
  'Valor no reconocido: ':'Unknown value: ', 'Conversión no admitida: ':'Unsupported conversion: ',
  'Función no admitida: ':'Unsupported function: ', 'Operación no admitida: ':'Unsupported operation: ',
  'Bloque no admitido: ':'Unsupported block: ', 'Evento no admitido: ':'Unsupported event: '
 }
 function message(raw){
  if(raw.startsWith('Fin de '))return t('Fin de ','Finished ')+eventName(raw.slice(7))
  if(lang!=='en')return raw==='Missing local speech'?'Voz local no disponible':raw
  if(Object.hasOwn(messages,raw))return messages[raw]
  for(const [es,en] of Object.entries(prefixes))if(raw.startsWith(es))return en+raw.slice(es.length)
  return raw.replace(/^No se encuentra el evento (.*) en Dispositivos\.$/s,'Event $1 not found in Devices.')
   .replace(/^No se encontró (.*)\. Clic derecho para abrir el archivo\.$/s,'Could not find $1. Right-click to open the file.')
   .replace(/^Sin secuencia para (.*)\. Clic derecho para probar el archivo\.$/s,'No sequence for $1. Right-click to try the file.')
 }
 return {sync,t,bind,label,option,eventName,message}
})()
