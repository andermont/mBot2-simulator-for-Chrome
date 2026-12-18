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
function speechLanguage(text,lang){
 if(lang!=='auto')return lang
 if(/[áéíóúñü¿¡]|\b(hola|mundo|uno|dos|tres|soy|estoy|voz|gracias|buenos|días|prueba|derecha|izquierda)\b/i.test(text))return 'es'
 if(/\b(hello|hi|world|one|two|three|good|morning|thanks|test|voice|right|left|the)\b/i.test(text))return 'en'
 if(typeof document!=='undefined'){
  const mode=[...document.querySelectorAll('button')].map(b=>b.textContent).find(t=>/En vivo|\bLive\b|UploadLive/i.test(t))
  if(mode)return /En vivo/i.test(mode)?'es':'en'
 }
 return typeof navigator!=='undefined'&&/^en/i.test(navigator.language)?'en':'es'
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
function serviceMedia(contextFactory,observer=()=>{}){
 let requestId=0,notifyMic=()=>{},refreshMic=()=>{}
 function micStatus(label,disabled=false){
  refreshMic=()=>notifyMic(label,disabled)
  refreshMic()
 }
 const ready='Activar micro una vez (máx. 30 s)'
 if(typeof speechSynthesis!=='undefined')speechSynthesis.getVoices()
 let ac,voice,rec,armed,armTimer,recorded,playback,captureTimer
 let startedAt=0,captured=0,updateProgress=()=>{}
 const now=()=>typeof performance==='undefined'?Date.now():performance.now()
 function progress(){
  if(rec)return {phase:'recording',seconds:(now()-startedAt)/1000}
  if(playback)return {phase:'playing',seconds:playback.currentTime}
  return captured?{phase:'stopped',seconds:captured}:null
 }
 const playing=new Set()
 let master,speechJob
 const disarm=()=>{
  requestId++
  if(armTimer)clearTimeout(armTimer)
  armed?.getTracks().forEach(t=>t.stop())
  armed=null
  micStatus(ready)
 }
 function stopSound(){
  speechJob?.finish()
  for(const node of playing){try{node.stop();node.disconnect()}catch{}}
  playing.clear()
  master?.disconnect?.();master=null
  if(voice){speechSynthesis.cancel();voice=null}
  if(playback){playback.pause();URL.revokeObjectURL(playback.src);playback=null;updateProgress()}
 }
 function stopCapture(){
  if(!rec)return
  const old=rec;rec=null
  clearTimeout(captureTimer)
  captured=(now()-startedAt)/1000
  updateProgress()
  if(old.state!=='inactive')old.stop()
  old.stream.getTracks().forEach(t=>t.stop())
  micStatus(ready)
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
 function speak(text,lang,volume,rate,onFailure){
  stopSound()
  lang=speechLanguage(text,lang)
  if(!['es','en'].includes(lang)||typeof chrome==='undefined'||!chrome.runtime?.sendMessage||
     (!contextFactory&&typeof AudioContext==='undefined'))return nativeSpeech(text,lang,volume,rate,onFailure)
  if(!text.trim()||!volume)return true
  let resolve
  const done=new Promise(r=>resolve=r)
  const job=speechJob={done,finish(){
   if(speechJob!==job)return
   speechJob=null
   clearTimeout(job.timer)
   if(job.source){
    job.source.onended=null
    try{job.source.stop()}catch{}
    job.source.disconnect()
    job.gain?.disconnect()
    if(master===job.gain)master=null
   }
   resolve()
  }}
  function fail(){
   if(speechJob!==job)return
   job.finish()
   observer('bundled speech unavailable',lang)
   if(!nativeSpeech(text,lang,volume,rate,onFailure))onFailure?.()
  }
  job.timer=setTimeout(fail,6000)
  async function start(){
   ac??=contextFactory?contextFactory():new AudioContext()
   const [result]=await Promise.all([
    chrome.runtime.sendMessage({type:'mbot2-speech',lang,text}),
    ac.resume()
   ])
   if(speechJob!==job)return
   if(!result?.pcm)throw Error('Missing local speech')
   const raw=atob(result.pcm),bytes=new Uint8Array(raw.length)
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
   const samples=new Int16Array(bytes.buffer)
   const buffer=ac.createBuffer(1,samples.length,16000),data=buffer.getChannelData(0)
   for(let i=0;i<samples.length;i++)data[i]=samples[i]/32768
   const source=job.source=ac.createBufferSource()
   const gain=master=job.gain=ac.createGain()
   source.buffer=buffer
   source.playbackRate.value=rate
   gain.gain.value=volume/100
   source.connect(gain);gain.connect(ac.destination)
   source.onended=()=>{
    if(speechJob!==job)return
    observer('bundled speech ended',lang)
    job.finish()
   }
   clearTimeout(job.timer)
   job.timer=setTimeout(fail,buffer.duration*1000/rate+3000)
   source.start()
   observer('bundled speech started',lang,buffer.duration)
  }
  start().catch(fail)
  return true
 }
 function nativeSpeech(text,lang,volume,rate,onFailure){
  if(typeof speechSynthesis==='undefined'||typeof SpeechSynthesisUtterance==='undefined')return false
  const local=speechSynthesis.getVoices().filter(v=>v.localService)
  const match=local.find(v=>serviceLanguage(v.lang)===lang)
  if(!match)return false
  const line=voice=new SpeechSynthesisUtterance(text)
  line.voice=match;line.lang=match.lang;line.volume=volume/100;line.rate=rate
  let started=false
  line.onstart=()=>{started=true;observer('speech started',match.lang)}
  line.onend=line.onerror=e=>{
   if(voice!==line)return
   voice=null
   if(!started||e.type==='error')onFailure?.()
   observer(e.type==='error'?'speech error':started?'speech ended':'speech ended without start',e.error||match.lang)
  }
  speechSynthesis.speak(line)
  return true
 }
 async function arm(source=()=>navigator.mediaDevices.getUserMedia({audio:true})){
  disarm()
  const id=requestId
  micStatus('Esperando permiso de Chrome…',true)
  try{
   if(typeof MediaRecorder==='undefined')throw Error('Micrófono no disponible')
   const stream=await source()
   if(id!==requestId){stream.getTracks().forEach(t=>t.stop());return false}
   armed=stream
   micStatus('Micro disponible para la siguiente grabación',true)
   armTimer=setTimeout(disarm,30000)
   return true
  }catch(err){
   if(id===requestId)micStatus('Sin acceso al micro · reintentar')
   throw err
  }
 }
 function begin(){
  stopCapture();recorded=null;captured=0;updateProgress()
  if(!armed)return false
  const stream=armed;armed=null;if(armTimer)clearTimeout(armTimer)
  try{
   const capture=rec=new MediaRecorder(stream),chunks=[]
   recorded=new Promise(resolve=>{
    capture.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
    capture.onerror=()=>{
     if(rec===capture){rec=null;clearTimeout(captureTimer);micStatus(ready);updateProgress()}
     stream.getTracks().forEach(t=>t.stop());resolve(null)
    }
    capture.onstop=()=>resolve(chunks.length?new Blob(chunks,{type:capture.mimeType}):null)
   })
   capture.start()
   startedAt=now();updateProgress()
   micStatus('Grabando con el micrófono…',true)
   captureTimer=setTimeout(()=>{if(rec===capture)stopCapture()},30000)
   return true
  }catch(e){rec=null;micStatus(ready);stream.getTracks().forEach(t=>t.stop());throw e}
 }
 async function replay(rate,volume,active){
  const blob=await recorded
  if(!active())return
  if(!blob)throw Error('No se pudo leer la grabación')
  stopSound()
  const obj=playback=new Audio(URL.createObjectURL(blob))
  obj.volume=volume/100;obj.playbackRate=rate
  obj.onended=obj.onerror=e=>{
   observer(e?.type==='ended'?'playback ended':'playback error',blob.size)
   URL.revokeObjectURL(obj.src);if(playback===obj){playback=null;updateProgress()}
  }
  try{await obj.play();if(playback===obj)updateProgress()}catch(e){obj.onerror();throw e}
 }
 function adjust(value){
  if(master)master.gain.value=value/100
  if(playback)playback.volume=value/100
 }
 return {speechDone:()=>speechJob?.done,progress,onProgress:fn=>{updateProgress=fn},onMicChange:fn=>{notifyMic=fn;refreshMic()},arm,begin,replay,stopCapture,play,speak,stopSound,adjust,disarm,playing:()=>!!playback,clear:()=>{stopSound();stopCapture();recorded=null;captured=0;updateProgress();disarm()}}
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
    const key='@voz',line=io.utterance={text,lang,spoken:false}
    state.labels.delete(key)
    const fallback=()=>{
     if(!active()||io.utterance!==line)return
     line.spoken=false
     state.labels.set(key,{id:key,text:text.slice(0,22),color:'#ffffff',x:2,y:109,size:12})
     render()
    }
    line.spoken=media.speak(text,lang,io.volume,rate,fallback)
    if(!line.spoken)fallback()
    else{render();await media.speechDone?.()}
    break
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
 const {t,bind,label:uiLabel,message}=robotUI
 // The settings dialog can cover the robot, so keep the live timer by the controls.
 const clock=document.createElement('div')
 clock.dataset.micClock=''
 clock.style.cssText='position:sticky;top:0;padding:7px 10px;border-radius:6px;color:white;font-variant-numeric:tabular-nums;z-index:1'
 box.prepend(clock)
 let tick
 function refresh(){
  clearTimeout(tick)
  const p=media.progress()
  clock.hidden=!p
  if(!p)return
  bind(clock,()=>{
   const label={recording:t('● Grabando con el micro','● Recording with mic'),playing:t('▶ Reproduciendo','▶ Playing'),stopped:t('Micro apagado · Captura','Mic off · Recorded')}
   return label[p.phase]+' · '+p.seconds.toFixed(1).replace('.',t(',','.'))+' s'
  })
  clock.style.background=p.phase==='recording'?'#a82f42':'#215079'
  if(p.phase!=='stopped')tick=setTimeout(()=>{if(clock.isConnected)refresh()},100)
 }
 media.onProgress(refresh)
 refresh()
 const more=document.createElement('details'),title=document.createElement('summary')
 bind(title,()=>t('Audio, red y datos simulados','Audio, network and simulated data'));title.style.cursor='pointer'
 const status=document.createElement('pre');status.dataset.services=''
 status.style.cssText='white-space:pre-wrap;max-width:320px;overflow-wrap:anywhere'
 more.append(title,status);box.append(more)
 const note=document.createElement('p')
 note.style.cssText='max-width:300px;line-height:1.4'
 bind(note,()=>t('Wi-Fi, nube, voz de entrada y clima se simulan aquí. No introduzcas contraseñas reales. La grabación usa los sonidos del programa salvo que actives el micrófono.',
  'Wi-Fi, cloud, speech input and weather are simulated here. Do not enter real passwords. Recording captures program sounds unless you enable the microphone.'))
 more.append(note)
 const mic=document.createElement('button')
 bind(mic,()=>message('Activar micro una vez (máx. 30 s)'))
 mic.style.cssText='background:#215079;border-radius:6px;padding:8px;color:white;height:auto;cursor:pointer'
 media.onMicChange((label,disabled)=>{mic.disabled=disabled;bind(mic,()=>message(label))})
 mic.onclick=async e=>{
  if(!e.isTrusted)return
  try{await media.arm()}catch{/* The button shows the current permission state. */}
 }
 more.append(mic)
 const cancel=document.createElement('button')
 bind(cancel,()=>t('Apagar micro','Turn off mic'))
 cancel.style.cssText='height:auto;padding:6px;color:white;cursor:pointer'
 cancel.onclick=()=>{media.disarm();media.stopCapture()}
 more.append(cancel)
 function input(k,es,en,defaultValue,type='number'){
  const l=document.createElement('label'),el=document.createElement('input')
  l.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:8px;margin:6px 0'
  el.type=type;el.style.width='116px';el.dataset.service=k
  if(type==='checkbox')el.checked=s[k]??defaultValue
  else el.value=s[k]??defaultValue
  el.oninput=()=>{s[k]=type==='checkbox'?el.checked:type==='number'?Number(el.value):el.value}
  l.append(uiLabel(()=>t(es,en)),el);more.append(l)
 }
 input('wifiAvailable','Wi-Fi disponible','Wi-Fi available',true,'checkbox')
 input('transcript','Frase que oye el robot','What the robot hears','','text')
 input('translationSource','Frase para traducir','Phrase to translate','','text')
 input('translationLang','Idioma de destino','Target language','es','text')
 input('translationText','Traducción de ejemplo','Sample translation','','text')
 input('city','Ubicación','Location','local','text')
 input('high','Máxima °C','High °C',22);input('low','Mínima °C','Low °C',10);input('temp','Temperatura °C','Temperature °C',18)
 input('humidity','Humedad %','Humidity %',50);input('weather','Tiempo','Weather','soleado','text')
 input('aqi','Calidad del aire','Air quality',45);input('pm25','PM2.5','PM2.5',10);input('pm10','PM10','PM10',15)
 input('co','CO','CO',0);input('so2','SO₂','SO₂',0);input('no2','NO₂','NO₂',0)
 input('sunrise','Amanecer','Sunrise','07:00','time');input('sunset','Puesta de sol','Sunset','18:00','time')
}
function serviceStatus(root,io){
 const out=root.querySelector('[data-services]')
 if(!out?.isConnected)return
 const {t}=robotUI
 out.textContent=io?[
  t('Volumen ','Volume ')+io.volume+t(' % · Velocidad ',' % · Speed ')+io.speed+' %',
  t('Wi-Fi virtual ','Virtual Wi-Fi ')+(io.connected?t('conectado','connected'):t('desconectado','disconnected'))+' · LAN '+io.channel,
  io.lastMessage?t('Último mensaje · ','Last message · ')+io.lastMessage.name+' '+io.lastMessage.value:'',
  io.speech?t('Entrada · ','Input · ')+io.speech:'',
  io.utterance?(io.utterance.spoken?t('Voz · ','Voice · '):t('Voz local no disponible · Texto · ','Local voice unavailable · Text · '))+io.utterance.text:'',
  io.recording?(io.recording.live?'':t('Grabando sonidos del programa','Recording program sounds')):
   io.clip?(io.clip.live?t('Grabación del micro disponible','Mic recording available'):t('Grabación simulada disponible','Simulated recording available')):''
 ].filter(Boolean).join('\n'):t('Ejecuta un bloque para ver las lecturas.','Run a block to see the readings.')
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
  if(/temperatura|humedad|tiempo atmosférico|clima|temperature|humidity|weather/.test(t))return row('get_weather_from_internet',{type:own[0],location:own[1]})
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
