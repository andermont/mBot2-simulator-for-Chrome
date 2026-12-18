// Services for the offline classroom. Never connect to a network from a project.
const serviceActions='play_audio_until_3 play_audio_3 start_record stop_record play_record_until play_record play_music_with_tone_and_note_2 play_music_with_note add_audio_speed set_audio_speed add_volume set_volume set_wifi_broadcast set_wifi_broadcast_with_value set_wifi_channels wifi_set wifi_reconnect wifi_disconnect speak_with_some_language_3 speech_recognition_with_time_3 set_cloud_broadcast set_cloud_broadcast_with_value'
const serviceReads='get_audio_speed get_volume wifi_broadcast_get_value wifi_is_connect speech_recognition_result translate_to_some_language_2 cloud_broadcast_get_value get_weather_from_internet get_air_quality_from_internet get_sun_time_from_internet cloud_get_time_data cloud_read_data'
registerSchool('cyberpi.cyberpi_',serviceActions,serviceReads)
registerSchool('cyberpi.','','BLOCK_1610527804319')
const serviceIds=new Set((serviceActions+' '+serviceReads+' BLOCK_1610527804319').split(' '))
const serviceKey=v=>String(v??'').trim().replace(/^['"]|['"]$/g,'').toLowerCase().replace(/\s+/g,' ')
function serviceEvent(bus,message,channel){
 const name=serviceKey(message)
 if(!name||name.length>256)throw Error('El mensaje necesita un nombre de 1 a 256 caracteres')
 return '@'+bus+' '+name
}
function serviceTime(zone,now){
 const str=serviceKey(zone||'UTC+0').replace(/^(utc|gmt)/,'').replace(/^\(([+-]?\d+)\).*$/,'$1')
 const m=str.match(/^([+-]?)(\d{1,2})(?::([0-5]\d)|(\.\d+))?$/)
 if(!m&&str)throw Error('Zona horaria desconocida')
 const h=m?(Number(m[2])+Number(m[3]||0)/60+Number(m[4]||0))*(m[1]==='-'?-1:1):0
 if(h< -12||h>14)throw Error('Desplazamiento UTC fuera de rango')
 const d=new Date(now+Math.round(h*3600000))
 return {year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate(),weekday:d.getUTCDay()||7,hour:d.getUTCHours(),minute:d.getUTCMinutes(),second:d.getUTCSeconds()}
}
function servicePart(clock,key){
 const k=serviceKey(key)
 const part=({'año':'year',mes:'month','día':'day','día de la semana':'weekday',week:'weekday',hora:'hour',minuto:'minute',segundo:'second',date:'day'})[k]||k
 if(!Object.hasOwn(clock,part))throw Error('Campo de fecha desconocido')
 return clock[part]
}
function serviceLanguage(value){
 const k=serviceKey(value).replace(/^\(\d+\)\s*/,'').split(/[-_]/)[0]
 return ({chinese:'zh',chino:'zh',mandarin:'zh',english:'en','inglés':'en',spanish:'es','español':'es',french:'fr','francés':'fr','automático':'auto'})[k]||k
}
function localTranslation(text,language,s){
 const key=serviceKey(text),lang=serviceLanguage(language)
 if(!key)return ''
 if(s.translationSource&&key===serviceKey(s.translationSource)&&lang===serviceLanguage(s.translationLang)&&s.translationText)return s.translationText
 const terms=[
  ['hello','hola','你好','bonjour'],['hello world','hola mundo','你好世界','bonjour le monde'],
  ['yes','sí','是','oui'],['no','no','不','non'],['thank you','gracias','谢谢','merci'],
  ['goodbye','adiós','再见','au revoir'],['red','rojo','红色','rouge'],['blue','azul','蓝色','bleu'],
  ['green','verde','绿色','vert'],['left','izquierda','左','gauche'],['right','derecha','右','droite'],
  ['forward','adelante','前进','avant'],['back','atrás','后退','arrière'],['stop','para','停止','arrêt']
 ]
 const hit=terms.find(row=>row.includes(key)),i=['en','es','zh','fr'].indexOf(lang)
 if(hit&&i!==-1)return hit[i]
 throw Error('Traducción sin configurar. Añade la frase y el idioma en el panel de simulación.')
}
function serviceClimate(id,p,s){
 const type=serviceKey(p.type??p.WEATHER_TYPE??p.sun_move_type??p.weather??p.fieldMenu_1??Object.values(p)[0])
 let place=p.location??p.LOCATION??p.METEOROLOGICAL??p.city??p.fieldMenu_2
 if(typeof place==='string'&&place.startsWith('[')){
  try{const parsed=JSON.parse(place);if(Array.isArray(parsed))place=parsed[0]}catch{}
 }
 const city=serviceKey(place)
 if(city&&!['ubicación','location','local'].includes(city)&&city!==serviceKey(s.city))throw Error('Selecciona la misma ubicación en los datos simulados')
 if(id==='get_sun_time_from_internet'){
  const sunset=/sunset|puesta|ocaso/.test(type)
  const time=String(s[sunset?'sunset':'sunrise']??(sunset?'18:00':'07:00'))
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error('Hora solar inválida')
  return Number(time.split(':')[/min/.test(serviceKey(p.unit??p.time_type??p.fieldMenu_3))?1:0])
 }
 if(id==='get_air_quality_from_internet'){
  const k=serviceKey(p.metric??p.aq_type??p.fieldMenu_3??type).normalize('NFKC')
  if(['co','so2','no2'].includes(k))return s[k]??0
  if(/pm2[._]?5/.test(k))return s.pm25??10
  if(k.includes('pm10'))return s.pm10??15
  if(/aqi|calidad|quality/.test(k)||!k)return s.aqi??45
  throw Error('Indicador de aire sin configurar')
 }
 // Exported WEATHER_TYPE uses numeric strings. The editor shows localized menu text.
 const low=type==='1'||type==='3'||/min|low|baja/.test(type)
 const high=type==='0'||type==='2'||/max|high|alta/.test(type)||!type
 if(low||high){
  const c=low?(s.low??10):(s.high??22)
  return type==='2'||type==='3'||/°\s*f|fahrenheit/.test(type)?Math.round((c*1.8+32)*1e8)/1e8:c
 }
 if(type==='4')return s.weather??'soleado'
 if(type==='5'||/humid|humedad/.test(type))return s.humidity??50
 if(/temp/.test(type))return s.temp??18
 if(/weather|tiempo|clima/.test(type))return s.weather??'soleado'
 throw Error('Dato meteorológico sin configurar')
}
function serviceNumber(v,min,max){
 const n=Number(String(v).replace(',','.'))
 if(!Number.isFinite(n))throw Error('Se esperaba un número')
 return Math.max(min,Math.min(max,n))
}
// Short local synthesizer patches, intentionally independent of Makeblock audio assets.
function serviceScore(id,p,rate){
 const beat=beats=>Math.round(serviceNumber(beats,0,60)*500/rate)
 if(id==='play_music_with_tone_and_note_2'){
  const midi=serviceNumber(p.number_1,0,127)
  return [[0,440*2**((midi-69)/12),beat(p.number_2),'sine']]
 }
 if(id==='play_music_with_note'){
  return drumScore(serviceKey(p.fieldMenu_1),beat(p.number_3))
 }
 return effectScore(serviceKey(p.file_name),rate)
}

// Audio resources stay outside the serializable VM and are released on cancellation.
function serviceMedia(contextFactory){
 let ac,voice,rec,armed,armTimer,recorded,playback
 const playing=new Set()
 let master
 const disarm=()=>{if(armTimer)clearTimeout(armTimer);armed?.getTracks().forEach(t=>t.stop());armed=null}
 function stopSound(){
  for(const node of playing){try{node.stop();node.disconnect()}catch{}}
  playing.clear()
  master?.disconnect?.();master=null
  if(voice){speechSynthesis.cancel();voice=null}
  if(playback){playback.pause();URL.revokeObjectURL(playback.src);playback=null}
 }
 function stopCapture(){
  if(!rec)return
  const old=rec;rec=null
  if(old.state!=='inactive')old.stop()
  old.stream.getTracks().forEach(t=>t.stop())
 }
 function play(score,volume){
  stopSound()
  if(!volume||!score.length||(!contextFactory&&typeof AudioContext==='undefined'))return
  ac??=contextFactory?contextFactory():new AudioContext()
  if(!ac.startRendering)ac.resume()
  master=ac.createGain()
  master.gain.value=volume/100
  master.connect(ac.destination)
  const start=ac.currentTime||0
  for(const [offset,hz,duration,type] of score){
   if(duration<=0)continue
   const osc=ac.createOscillator(),gain=ac.createGain()
   const from=start+offset/1000,to=from+duration/1000
   osc.type=type;osc.frequency.value=hz
   gain.gain.value=.0001
   const v=.055
   if(gain.gain.linearRampToValueAtTime){
    gain.gain.setValueAtTime(.0001,from)
    gain.gain.linearRampToValueAtTime(v,Math.min(to,from+.005))
    gain.gain.linearRampToValueAtTime(.0001,to)
   }else gain.gain.value=v
   osc.connect(gain);gain.connect(master)
   playing.add(osc)
   osc.onended=()=>{playing.delete(osc);osc.disconnect();gain.disconnect?.()}
   osc.start(from);osc.stop(to)
  }
 }
 function speak(text,lang,volume,rate){
  stopSound()
  if(typeof speechSynthesis==='undefined'||typeof SpeechSynthesisUtterance==='undefined')return false
  const local=speechSynthesis.getVoices().filter(v=>v.localService)
  const match=local.find(v=>serviceLanguage(v.lang)===lang)||(lang==='auto'?local[0]:null)
  if(!match)return false
  const line=voice=new SpeechSynthesisUtterance(text)
  line.voice=match;line.lang=match.lang;line.volume=volume/100;line.rate=rate
  line.onend=line.onerror=()=>{if(voice===line)voice=null}
  speechSynthesis.speak(line)
  return true
 }
 async function arm(){
  disarm()
  if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined')throw Error('Micrófono no disponible')
  armed=await navigator.mediaDevices.getUserMedia({audio:true})
  armTimer=setTimeout(disarm,30000)
 }
 function begin(){
  stopCapture();recorded=null
  if(!armed)return false
  const stream=armed;armed=null;if(armTimer)clearTimeout(armTimer)
  try{
   const capture=rec=new MediaRecorder(stream),chunks=[]
   recorded=new Promise(resolve=>{
    capture.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
    capture.onerror=()=>{stream.getTracks().forEach(t=>t.stop());resolve(null)}
    capture.onstop=()=>resolve(chunks.length?new Blob(chunks,{type:capture.mimeType}):null)
   })
   capture.start()
   setTimeout(()=>{if(rec===capture)stopCapture()},30000)
   return true
  }catch(e){stream.getTracks().forEach(t=>t.stop());throw e}
 }
 async function replay(rate,volume,active){
  const blob=await recorded
  if(!active())return
  if(!blob)throw Error('No se pudo leer la grabación')
  stopSound()
  const obj=playback=new Audio(URL.createObjectURL(blob))
  obj.volume=volume/100;obj.playbackRate=rate
  obj.onended=obj.onerror=()=>{URL.revokeObjectURL(obj.src);if(playback===obj)playback=null}
  try{await obj.play()}catch(e){obj.onerror();throw e}
 }
 function adjust(value){
  if(master)master.gain.value=value/100
  if(playback)playback.volume=value/100
 }
 return {arm,begin,replay,stopCapture,play,speak,stopSound,adjust,disarm,playing:()=>!!playback,clear:()=>{stopSound();stopCapture();recorded=null;disarm()}}
}

function serviceRuntime(state,screen,s,media){
 const io=state.io=screen.io??={volume:50,speed:100,channel:6,configured:false,connected:false,
  messages:new Map(),speech:'',time:null,clip:null,recording:null,sound:null,lastMessage:null}
 const message=p=>p.message??p.string_1??Object.values(p)[0]
 const topic=(bus,name)=>bus+'|'+(bus==='lan'?io.channel:0)+'|'+serviceKey(name)
 const now=()=>s.clockMs??Date.now()
 const receive=(bus,name,value)=>{
  const k=topic(bus,name)
  if(io.messages.size>=256&&!io.messages.has(k))io.messages.delete(io.messages.keys().next().value)
  io.messages.set(k,value)
  io.lastMessage={bus,name,value}
 }
 function read(id,p){
  switch(id){
   case 'get_audio_speed':return io.speed
   case 'get_volume':return io.volume
   case 'wifi_is_connect':return io.connected
   case 'wifi_broadcast_get_value':case 'cloud_broadcast_get_value':
    return io.messages.get(topic(id.startsWith('wifi')?'lan':'nube',message(p)))??''
   case 'speech_recognition_result':return io.speech
   case 'translate_to_some_language_2':return localTranslation(p.string_1??p.text??Object.values(p)[0],p.language??p.fieldMenu_2??Object.values(p)[1],s)
   case 'get_weather_from_internet':case 'get_air_quality_from_internet':case 'get_sun_time_from_internet':
    return serviceClimate(id,p,s)
   case 'BLOCK_1610527804319':return servicePart(serviceTime(p.fieldMenu_1,now()),p.fieldMenu_2)
   case 'cloud_get_time_data':{
    const c=io.time=serviceTime(p.fieldMenu_1,now())
    const pad=n=>String(n).padStart(2,'0')
    return c.year+'-'+pad(c.month)+'-'+pad(c.day)+' '+pad(c.hour)+':'+pad(c.minute)+':'+pad(c.second)
   }
   case 'cloud_read_data':return servicePart(io.time??serviceTime('UTC+0',now()),p.fieldMenu_1)
   default:throw Error('Entrada de servicio desconocida')
  }
 }
 function track(score){
  const r=io.recording
  if(!r||r.live)return
  for(const [offset,hz,ms,type] of score){
   if(r.score.length>=256)break
   const start=r.ms+offset
   if(start<30000)r.score.push([start,hz,Math.min(ms,30000-start),type])
  }
 }
 function cut(){
  const r=io.recording
  if(r&&!r.live)r.score=r.score.filter(([t])=>t<r.ms).map(([t,hz,ms,w])=>[t,hz,Math.min(ms,r.ms-t),w])
 }
 function elapsed(ms){
  if(io.recording)io.recording.ms=Math.min(30000,io.recording.ms+ms)
 }
 function stopRecording(){
  const r=io.recording
  if(!r)return
  if(r.live)media.stopCapture()
  r.score=r.score.filter(([t])=>t<r.ms).map(([t,hz,ms,w])=>[t,hz,Math.min(ms,r.ms-t),w])
  io.clip=r;io.recording=null
 }
 async function act(id,p,{wait,active,render,send}){
  const rate=io.speed/100
  switch(id){
   case 'add_volume':case 'set_volume':
    io.volume=serviceNumber((id.startsWith('add')?io.volume:0)+Number(p.number_1),0,100);media.adjust(io.volume);break
   case 'add_audio_speed':case 'set_audio_speed':
    io.speed=serviceNumber((id.startsWith('add')?io.speed:0)+Number(p.number_1),25,200);break
   case 'play_audio_3':case 'play_audio_until_3':case 'play_music_with_tone_and_note_2':case 'play_music_with_note':{
    const score=serviceScore(id,p,rate),ms=Math.max(...score.map(([t,,n])=>t+n))
    io.sound={id,score,ms};cut();track(score);media.play(score,io.volume)
    if(id!=='play_audio_3'){render();await wait(ms)}
    break
   }
   case 'start_record':
    stopRecording();io.clip=null;io.recording={ms:0,score:[],live:media.begin()};break
   case 'stop_record':stopRecording();break
   case 'play_record':case 'play_record_until':{
    const clip=io.clip
    if(!clip)throw Error('Primero inicia y detén una grabación')
    const score=clip.score.map(([t,hz,ms,w])=>[t/rate,hz,ms/rate,w])
    io.sound={id,score,ms:clip.ms/rate}
    if(clip.live)await media.replay(rate,io.volume,active)
    else media.play(score,io.volume)
    if(id==='play_record_until'){
     render()
     if(clip.live){for(let i=0;i<5000&&active()&&media.playing();i++)await wait(25)}
     else await wait(clip.ms/rate)
    }
    break
   }
   case 'wifi_set':
    io.configured=Boolean(String(p.ssid??'').trim());io.connected=io.configured&&s.wifiAvailable!==false;break
   case 'wifi_reconnect':io.connected=io.configured&&s.wifiAvailable!==false;break
   case 'wifi_disconnect':io.connected=false;break
   case 'set_wifi_channels':{
    const ch=Number(p.channel)
    if(!Number.isInteger(ch)||ch<1||ch>14)throw Error('Canal LAN inválido')
    io.channel=ch;break
   }
   case 'set_wifi_broadcast':case 'set_wifi_broadcast_with_value':
   case 'set_cloud_broadcast':case 'set_cloud_broadcast_with_value':{
    const bus=id.includes('wifi')?'lan':'nube',name=serviceKey(message(p))
    const value=id.endsWith('_with_value')?(p.value??p.string_2??Object.values(p)[1]??''):''
    const event=serviceEvent(bus,name)
    receive(bus,name,value)
    send(event,{bus,name,value,channel:io.channel});break
   }
   case 'speak_with_some_language_3':{
    const text=String(p.string_2??p.string_1??p.text??Object.values(p)[0]??'').slice(0,512)
    const lang=serviceLanguage(p.language??p.fieldMenu_1??p.fieldMenu_2??Object.values(p)[1]??'auto')
    const spoken=media.speak(text,lang,io.volume,rate)
    io.utterance={text,lang,spoken}
    if(!spoken){
     const key='@voz'
     state.labels.set(key,{id:key,text:text.slice(0,22),color:'#ffffff',x:2,y:109,size:12})
    }
    render();break
   }
   case 'speech_recognition_with_time_3':
    io.speech=''
    await wait(serviceNumber(p.number_2??p.time??p.number_1??Object.values(p).at(-1),0,60)*1000)
    if(active())io.speech=String(s.transcript??'')
    break
   default:throw Error('Servicio sin implementar '+id)
  }
 }
 return {io,read,act,elapsed,track,cut,receive,stopRecording}
}

function servicePanel(box,s,media){
 const more=document.createElement('details'),title=document.createElement('summary')
 title.textContent='Audio, red y datos simulados';title.style.cursor='pointer'
 const status=document.createElement('pre');status.dataset.services=''
 status.style.cssText='white-space:pre-wrap;max-width:320px;overflow-wrap:anywhere'
 more.append(title,status);box.append(more)
 const note=document.createElement('p')
 note.style.cssText='max-width:300px;line-height:1.4'
 note.textContent='Wi-Fi, nube, voz de entrada y clima se simulan aquí. No introduzcas contraseñas reales. La grabación usa los sonidos del programa salvo que actives el micrófono.'
 more.append(note)
 const mic=document.createElement('button')
 mic.textContent='Activar micro una vez (máx. 30 s)'
 mic.style.cssText='background:#215079;border-radius:6px;padding:8px;color:white;height:auto;cursor:pointer'
 mic.onclick=async e=>{
  if(!e.isTrusted)return
  mic.disabled=true
  try{
   await media.arm()
   mic.textContent='Micro disponible para la siguiente grabación'
   setTimeout(()=>{mic.disabled=false;mic.textContent='Activar micro una vez (máx. 30 s)'},30000)
  }catch{mic.disabled=false;mic.textContent='Sin acceso al micro · reintentar'}
 }
 more.append(mic)
 const cancel=document.createElement('button')
 cancel.textContent='Apagar micro'
 cancel.style.cssText='height:auto;padding:6px;color:white;cursor:pointer'
 cancel.onclick=()=>{media.disarm();media.stopCapture();mic.disabled=false;mic.textContent='Activar micro una vez (máx. 30 s)'}
 more.append(cancel)
 function input(k,label,defaultValue,type='number'){
  const l=document.createElement('label'),el=document.createElement('input')
  l.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:8px;margin:6px 0'
  el.type=type;el.style.width='116px';el.dataset.service=k
  if(type==='checkbox')el.checked=s[k]??defaultValue
  else el.value=s[k]??defaultValue
  el.oninput=()=>{s[k]=type==='checkbox'?el.checked:type==='number'?Number(el.value):el.value}
  l.append(label,el);more.append(l)
 }
 input('wifiAvailable','Wi-Fi disponible',true,'checkbox')
 input('transcript','Frase que oye el robot','','text')
 input('translationSource','Frase para traducir','','text')
 input('translationLang','Idioma de destino','es','text')
 input('translationText','Traducción de ejemplo','','text')
 input('city','Ubicación','local','text')
 input('high','Máxima °C',22);input('low','Mínima °C',10);input('temp','Temperatura °C',18)
 input('humidity','Humedad %',50);input('weather','Tiempo','soleado','text')
 input('aqi','Calidad del aire',45);input('pm25','PM2.5',10);input('pm10','PM10',15)
 input('co','CO',0);input('so2','SO₂',0);input('no2','NO₂',0)
 input('sunrise','Amanecer','07:00','time');input('sunset','Puesta de sol','18:00','time')
}
function serviceStatus(root,io){
 const out=root.querySelector('[data-services]')
 if(!out?.isConnected)return
 out.textContent=io?['Volumen '+io.volume+' % · Velocidad '+io.speed+' %','Wi-Fi virtual '+(io.connected?'conectado':'desconectado')+' · LAN '+io.channel,
 io.lastMessage?'Último mensaje · '+io.lastMessage.name+' '+io.lastMessage.value:'',
 io.speech?'Entrada · '+io.speech:'',io.utterance?'Voz · '+io.utterance.text:'',
 io.recording?'Grabando':io.clip?'Grabación disponible':''].filter(Boolean).join('\n'):'Ejecuta un bloque para ver las lecturas.'
}

function serviceVisual(own,values,reporter){
 const t=serviceKey(own.join(' ')),[a,b]=values
 const row=(device,params={})=>({fields:[],device,params})
 const msg={message:a,value:b}
 if(reporter){
  if(t==='velocidad de audio')return row('get_audio_speed')
  if(t==='volumen (%)')return row('get_volume')
  if(t==='¿red conectada?')return row('wifi_is_connect')
  if(t.startsWith('valor recibido del mensaje de red'))return row('wifi_broadcast_get_value',msg)
  if(t.includes('valor del mensaje')&&t.includes('nube'))return row('cloud_broadcast_get_value',msg)
  if(t.startsWith('resultado del reconocimiento'))return row('speech_recognition_result')
  if(t==='traducir a')return row('translate_to_some_language_2',{string_1:a,language:b})
  if(t.startsWith('obtener ')&&t.includes('utc'))return row('BLOCK_1610527804319',{fieldMenu_1:own.at(-1),fieldMenu_2:own[1]})
  if(t.startsWith('fecha y hora del'))return row('cloud_get_time_data',{fieldMenu_1:own.at(-1)})
  if(t.endsWith('de fecha y hora'))return row('cloud_read_data',{fieldMenu_1:own[0]})
  if(t.includes('del sol'))return row('get_sun_time_from_internet',{type:own[0],location:own[2],unit:own[3]})
  if(t.includes('calidad del aire'))return row('get_air_quality_from_internet',{location:own[1],metric:own.at(-1)})
  if(/temperatura|humedad|tiempo atmosférico|clima/.test(t))return row('get_weather_from_internet',{type:own[0],location:own[1]})
  return
 }
 if(t==='toca hasta que termine'||t==='toca')return row(t==='toca'?'play_audio_3':'play_audio_until_3',{file_name:a})
 if(t==='iniciar grabación')return row('start_record')
 if(t==='detener grabación')return row('stop_record')
 if(t.startsWith('reproducir grabación'))return row(t.includes('hasta')?'play_record_until':'play_record')
 if(t==='toca nota durante tiempos')return row('play_music_with_tone_and_note_2',{number_1:a,number_2:b})
 if(t==='toca durante tiempos')return row('play_music_with_note',{fieldMenu_1:a,number_3:b})
 if(/^(pon|aumenta) (el volumen|la velocidad de audio)/.test(t))return row((t.startsWith('pon')?'set_':'add_')+(t.includes('volumen')?'volume':'audio_speed'),{number_1:a})
 if(t.startsWith('emitir mensaje en red'))return row('set_wifi_broadcast'+(t.includes('con valor')?'_with_value':''),msg)
 if(t.startsWith('envía mensaje a la nube'))return row('set_cloud_broadcast'+(t.includes('con valor')?'_with_value':''),msg)
 if(t.startsWith('pon el canal de lan'))return row('set_wifi_channels',{channel:own.at(-1).match(/\d+/)?.[0]})
 if(t.startsWith('conecta al wifi'))return row('wifi_set',{ssid:a})
 if(t.startsWith('desconectar del wi-fi'))return row('wifi_disconnect')
 if(t.startsWith('conectar de nuevo a wi-fi'))return row('wifi_reconnect')
 if(t==='di en')return row('speak_with_some_language_3',{string_1:a,language:b})
 if(t==='reconoce seg')return row('speech_recognition_with_time_3',{language:a,number_2:b})
}
function serviceHat(words){
 const lan=words.includes('en LAN'),cloud=words.includes('de la nube de usuario')
 if(!lan&&!cloud)return
 const name=words.find(w=>!['al recibir','al recibir mensaje','de la nube de usuario','en LAN'].includes(w))
 if(name)return serviceEvent(lan?'lan':'nube',name)
}
