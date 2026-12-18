(()=>{
'use strict'
const selector='g[data-shapes^=stack],g[data-shapes^=c-block],g[data-shapes=hat]'
const ownText=g=>[...g.querySelectorAll('text')].filter(t=>t.closest('g[data-shapes]')===g).map(textOf)
const captions=(g,own)=>typeof editorCaption==='function'?editorCaption(own,norm(g.getAttribute('data-category'))):own
function words(g){
 const labels=[...g.querySelectorAll('text')].filter(t=>t.closest(selector)===g)
 const own=labels.filter(t=>t.closest('g[data-shapes]')===g).map(textOf)
 const fixed=captions(g,own)
 if(fixed===own)return labels.map(textOf)
 const extra=labels.filter(t=>t.closest('g[data-shapes]')!==g).map(t=>{
  const child=t.closest('g[data-shapes]')
  return own[0]==='if'&&textOf(t)==='answer'&&!child.hasAttribute('data-argument-type')?'respuesta':textOf(t)
 })
 return [...fixed,...extra]
}
const fontNames=new Map([['small','pequeño'],['medium','mediano'],['middle','mediano'],['en el centro','mediano'],['large','grande'],['big','grande'],['super big','muy grande']])
const fontName=v=>fontNames.get(norm(v))||norm(v)
const fontPixels=new Map([['pequeño',12],['mediano',16],['grande',24],['muy grande',32]])
const pixelSize=v=>fontPixels.get(fontName(v))||Number(v)
const sensors={distancia:100,luz:50,sonido:0,linea:0,battery:100,A:false,B:false}
const device=()=>[...document.querySelectorAll('button')].some(b=>/En vivo|\bLive\b|UploadLive/i.test(b.textContent))
const norm=x=>String(x).trim().toLowerCase().replace(/\s+/g,' ')
const textOf=e=>e.textContent.trim().replace(/\s+/g,' ')
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
// Both Spanish list reporters say "elemento de". Remember the original
// socket before a variable replaces it. Never guess on ambiguous imports.
const listSockets=new WeakMap()
function rememberListSocket(g){
 if(norm(g.getAttribute('data-category'))!=='data')return
 const type=[...g.children].find(c=>c.matches('g[data-shapes]'))?.getAttribute('data-argument-type')
 if(type!=='text'&&type!=='text number')return
 const own=ownText(g)
 if(own[0]==='elemento'&&own[1]==='de')listSockets.set(g,type==='text'?'itemnumoflist':'itemoflist')
}
function expression(g){
 if(g.getAttribute?.('data-argument-type')==='var')return {variable:textOf(g)}
 if(g.getAttribute?.('data-argument-type')==='colour')return g.querySelector('path[fill]')?.getAttribute('fill')
 const args=[...g.children].filter(c=>c.matches('g[data-shapes]'))
 if(!args.length&&g.hasAttribute('data-argument-type')){
   if(g.getAttribute?.('data-argument-type')==='text')return String(g.textContent).replaceAll('\u00a0',' ')
   return textOf(g)
 }
 const raw=ownText(g),own=captions(g,raw)
 const values=args.map(expression)
 if(typeof editorInputs==='function')editorInputs(raw,values,args)
 const op=own.join(' ')
 if(norm(g.getAttribute('data-category'))==='data'){
   const [first,second,third]=own
   if(first==='longitud de'&&second)return {action:'lengthoflist',list:second,values}
   if(first==='¿'&&third==='contiene')return {action:'listcontainsitem',list:second,values}
   if(first==='elemento'&&second==='de'){
     const type=args[0]?.getAttribute('data-argument-type')
     const action=raw[0]==='item # of'?'itemnumoflist':raw[0]==='item'?'itemoflist':
      type==='text'?'itemnumoflist':type==='text number'?'itemoflist':listSockets.get(g)
     if(!action)throw Error('Entrada de lista ambigua. Prueba el archivo .mblock.')
     return {action,list:third,values}
   }
   if(own.length===1&&g.querySelector?.('path[fill]')?.getAttribute('fill')?.toLowerCase()==='#ff661a')return {action:'listcontents',list:own[0],values:[]}
   return {variable:textOf(g)}
 }
 if(op==='une y')return {op:'unir',values}
 if(op==='resto de /')return {op:'mod',values}
 if(op==='letra de')return {op:'letra',values}
 if(op==='longitud de')return {op:'longitud',values}
 if(op==='¿ contiene ?')return {op:'contiene',values}
 if(op.startsWith('lee como un '))return {op:'cast',kind:own.at(-1),values}
 if(own.length===2&&own[1]==='de')return {op:'math',kind:own[0],values}
 if(/^(\+|-|−|×|\*|\/|÷|=|<|>|y|o|no|mod|módulo|redondear|unir)$/.test(op)||/aleatorio|al azar/.test(op))return {op,values}
 if(typeof schoolVisual==='function'){
   const parsed=schoolVisual(g,own,values,true)
   if(parsed)return parsed
 }
 const label=norm(own.join(' ')||g.textContent)
 if(/distancia/.test(label)&&!g.hasAttribute('data-argument-type'))return {sensor:'distancia'}
 if(/brillo del led/.test(label))return {sensor:'led'}
 if(/cronómetro|temporizador/.test(label))return {sensor:'tiempo'}
 if(/pulsado botón/.test(label))return {sensor:label.includes('b pulsado')||/botón\s*b/.test(label)?'B':'A'}
 if(/intensidad del sonido|volumen ambiental/.test(label))return {sensor:'sonido'}
 if(/luz ambiental|intensidad de luz|valor luz/.test(label))return {sensor:'luz'}
 if(/estado.*línea|desviación.*línea/.test(label))return {sensor:'linea'}
 if(g.matches('g[data-shapes^=reporter]')&&!g.hasAttribute('data-argument-type'))throw Error('Entrada no admitida: '+textOf(g).slice(0,100))
 return textOf(g)
}
function read(g,one=false){
 const rows=[]
 while(g){
 const fields=words(g), children=[...g.children].filter(c=>c.matches(selector))
 const args=[...g.children].filter(c=>c.matches('g[data-shapes]')&&!c.matches(selector))
 const inputs=args.map(expression)
 let body=null,otherwise=null
 if(g.getAttribute('data-shapes').startsWith('c-block')){
 const sub=children.filter(c=>{
   const matrix=c.transform?.baseVal?.[0]?.matrix
   const left=matrix?.e??Number(c.getAttribute('transform')?.match(/translate\(\s*([-\d.]+)/)?.[1])
   return Number.isFinite(left)?Math.abs(left)>2:c.getBoundingClientRect().left>g.getBoundingClientRect().left+2
 })
 // A lone substack can belong to either branch. Compare it to the actual
 // separator instead of assuming a fixed height or trusting insertion order.
 const divider=g.getAttribute('data-shapes').includes('c-2')&&[...g.querySelectorAll('text')].find(t=>t.closest('g[data-shapes]')===g&&['si no','else'].includes(textOf(t)))
 if(divider&&sub.length&&divider.getBoundingClientRect){
   const y=divider.getBoundingClientRect().top
   const first=sub.find(c=>c.getBoundingClientRect().top<y)
   const second=sub.find(c=>c.getBoundingClientRect().top>=y)
   body=first?read(first):[]
   otherwise=second?read(second):[]
 }else{
   body=sub[0]?read(sub[0]):[]
   otherwise=sub[1]?read(sub[1]):[]
 }
 for(const c of sub)children.splice(children.indexOf(c),1)
 }
 const raw=ownText(g),caption=captions(g,raw)
 if(norm(g.getAttribute('data-category'))==='data'&&['fija','cambia'].includes(caption[0])){
   rows.push({fields:caption,inputs})
   g=one?null:children[0];continue
 }
 if(typeof schoolVisual==='function'){
   if(typeof editorInputs==='function')editorInputs(raw,inputs,args)
   const parsed=schoolVisual(g,caption,inputs,false)
   if(parsed){
    if(body)parsed.body=body
    rows.push(parsed);g=one?null:children[0];continue
   }
 }
 const title=norm(caption.join(' ')||fields.join(' '))
 // Keep variable names, argument text and nested operators out of control flow.
 if(caption.length&&args.length)
  fields.splice(0,fields.length,...caption)
 if(norm(g.getAttribute('data-category'))==='data'){
   const dataFields=caption,[verb]=dataFields
   const cmd=({'añade':'data_addtolist','borra':'data_deleteoflist','borra todo de':'data_deletealloflist','inserta':'data_insertatlist','sustituye elemento':'data_replaceitemoflist'})[verb]
   if(typeof cmd==='string'){
     const list=verb==='sustituye elemento'?dataFields[2]:dataFields.at(-1)
     rows.push({fields:[cmd],list,inputs:verb==='añade'?['',inputs[0]]:inputs})
     g=one?null:children[0];continue
   }
 }
 if(title==='parar todos')fields.splice(0,fields.length,'parar todo')
 if(title==='romper'||title==='continuar')fields.splice(0,fields.length,title)
 if(title.startsWith('fija tamaño de impresión'))fields.splice(0,fields.length,'console_set_font')
 const sorted=args.slice().sort((a,b)=>a.getBoundingClientRect().left-b.getBoundingClientRect().left)
 const ordered=()=>sorted.map(expression)
 if(/encendido en/.test(title)&&args.some(c=>c.getAttribute?.('data-argument-type')==='colour')){
   const [pos,color,duration]=ordered()
   rows.push({fields:['','','','','encendido en Ro:'],inputs:[pos,...rgbPicker(color)],native:true,duration})
   g=one?null:children[0];continue
 }
 if(/encendido en ro:/.test(title)&&(args.length===4||args.length===5)){
   const all=ordered()
   rows.push({fields:['','','','','encendido en Ro:'],inputs:all.slice(0,4),native:true,duration:all[4]})
   g=one?null:children[0];continue
 }
 if(/apaga led/.test(title)&&args.length===1){
   rows.push({fields:['','apaga LED'],inputs:ordered(),native:true})
   g=one?null:children[0];continue
 }
 if(title.includes('color de pincel')&&args.length===1)inputs.splice(0,1,...rgbPicker(inputs[0]))
 if(/^escribe(?: |$)/.test(title))fields.splice(0,fields.length,title.includes('línea siguiente')?'display_println':'display_print')
 if(title.includes('color de pincel')&&args.length===3)inputs.splice(0,3,...ordered())
 const display=/muestra etiqueta|mostrar etiqueta|centrado en la pantalla/.test(title)
 if(display){
   const count=title.includes('en x:')?3:1
   const params=sorted.filter(c=>c.getAttribute?.('data-argument-type')!=='dropdown')
   const menu=sorted.find(c=>c.getAttribute?.('data-argument-type')==='dropdown')
   const size=fontName(menu?.textContent||fields.findLast(x=>fontPixels.has(fontName(x)))||'pequeño')
   if(params.length<count)throw Error('Faltan datos de la etiqueta')
   inputs.splice(0,inputs.length,...params.slice(0,count).map(expression))
   if(title.includes('en x:'))fields.splice(0,fields.length,'','','',size,'muestra etiqueta','en X:')
   else if(title.includes('centrado en la pantalla'))fields.splice(0,fields.length,'',size,'centrado en la pantalla')
 }
 if(/^env[ií]a(?: |$)/.test(title)){
   rows.push({fields:[inputs[0]??fields[0],'envia'],inputs,asyncSend:!title.includes('y espera')})
   g=one?null:children[0];continue
 }
 const id=display?[...g.querySelectorAll('text')].find(t=>t.closest('g[data-shapes]')===g&&/^\d+$/.test(t.textContent.trim())):null
 rows.push({fields,body,otherwise,inputs,...(display?{labelId:id?.textContent.trim()||'0'}:{})})
 g=one?null:children[0]
 }
 return rows
}
function visualEvent(g){
 const tokens=words(g)
 const name=typeof schoolHat==='function'&&schoolHat(tokens)
 if(name)return name
 const [event,value]=tokens
 if(event==='cuando clic en'||event==='cuando CyberPi se inicia')return '@inicio'
 if(event==='al pulsar el botón'&&value)return '@botón '+norm(value)
 if(event==='al recibir'&&value)return norm(value)
}
function hats(n){
 return [...document.querySelectorAll('.blocklyBlockCanvas > g[data-shapes=hat]')].filter(g=>
  !g.closest('.blocklyFlyout')&&visualEvent(g)===n&&g.getBoundingClientRect().width)
}
let snapshot=null,connected=false,lastEvent=0,source='—'
function capture(){
 snapshot=null
 if(typeof CustomEvent!=='undefined')document.dispatchEvent(new CustomEvent('mbot2-simulator:read'))
 return snapshot
}
if(typeof document!=='undefined')document.addEventListener('mbot2-simulator:reply',e=>{
 if(typeof e.detail!=='string'||e.detail.length>2000000)return
 try{
 const msg=JSON.parse(e.detail)
 if(typeof msg.event==='string'){
   if(!connected)return
   lastEvent=Date.now()
   const name=norm(msg.event)
   if(name)receive(name)
   return
 }
 connected=msg.listening===true
 if(msg.blocks)snapshot=compileGraph(msg.blocks)
 }catch{}
})
function program(n){
 const graph=capture()
 let issue
 if(graph)try{const rows=graph.program(n);source='Blockly';return rows}catch(err){issue=err}
 if(issue&&graph.events().includes(norm(n))&&!/sin traducir/.test(issue.message))throw issue
 source='Editor'

 const matches=hats(n)
 if(!matches.length&&issue)throw issue
 if(!matches.length)throw Error('No se encuentra el evento '+n+' en Dispositivos.')
 const parallel=matches.map(h=>read(h).slice(1));return parallel.length===1?parallel[0]:[{parallel}]
}
let audio,osc,oscGain,relay=null
const media=typeof serviceMedia==='function'?serviceMedia():null
function silence(){if(osc){osc.stop();osc.disconnect();osc=null}}
function tone(hz,volume=50){
 silence()
 if(typeof AudioContext==='undefined')return
 audio??=new AudioContext();audio.resume()
 osc=audio.createOscillator();osc.frequency.value=clamp(hz,20,16000)
 const gain=oscGain=audio.createGain();gain.gain.value=.035*volume/50;osc.connect(gain);gain.connect(audio.destination);osc.start();return osc
}
async function interpret(rows,draw,pause,active,resolve=program,screen={labels:new Map()}){
 const vars=screen.vars??=Object.create(null),state={vars,light:100,led:Array(5).fill(null),label:null,angle:0,dx:0,dy:0}
 state.labels=screen.labels
 state.lists=screen.lists??=Object.create(null)
 let school=typeof schoolDevice==='function'?schoolDevice(state,sensors,screen):null
 let services=media?serviceRuntime(state,screen,sensors,media):null
 const sleep=pause
 pause=async ms=>{await sleep(ms);if(active())services?.elapsed(ms)}
 const resolveParams=(p,scope)=>Object.fromEntries(Object.entries(p).map(([k,v])=>[k,v&&typeof v==='object'?value(v,scope):v]))
 const listFor=name=>state.lists[name]??=[]
 const indexOf=(v,l,insert=false)=>{
   const max=l.length+(insert?1:0)
   if(['last','último'].includes(norm(v)))return max-1
   if(['random','any','aleatorio'].includes(norm(v)))return Math.floor(Math.random()*max)
   const pos=Math.floor(Number(v))
   return pos>=1&&pos<=max?pos-1:-1
 }
 let brush=screen.brush||'#ffffff'
 let revisions=0,painted=0
 const render=()=>{if(active()){draw(state);painted=revisions}}
 const breakLoop=new Error('Romper fuera de un bucle'),continueLoop=new Error('Continuar fuera de un bucle')
 async function iteration(body,depth,scope){
   try{await play(body,depth+1,scope)}catch(e){
     if(e===breakLoop)return false
     if(e!==continueLoop)throw e
   }
   return true
 }
 let count=0,startTime=Date.now(),halt=false,speed=0,spin=0
 const num=x=>{let v=Number(String(x).replace(',','.'));if(!Number.isFinite(v)&&typeof x==='string'&&Object.hasOwn(vars,x))v=Number(vars[x]);if(!Number.isFinite(v))throw Error('Valor no reconocido: '+x);return v}
 function value(x,scope){
 if(x?.literal!=null)return x.literal
 if(x?.device&&services&&serviceIds.has(x.device))return services.read(x.device,resolveParams(x.params,scope))
 if(x?.device)return school.read(x.device,resolveParams(x.params,scope))
 if(x?.parameter!=null)return scope?.get(x.parameter)??0
 if(x==null||typeof x!=='object')return x
 if(x.variable)return vars[x.variable]??(Object.hasOwn(state.lists,x.variable)?value({list:x.variable,action:'listcontents',values:[]},scope):0)
 if(x.sensor==='led')return state.light
 if(x.list!=null){
   const l=listFor(x.list),item=value(x.values[0],scope)
   const pos=()=>l.findIndex(v=>norm(v)===norm(item))
   switch(x.action){
     case 'itemoflist':return l[indexOf(item,l)]??''
     case 'itemnumoflist':return pos()+1
     case 'lengthoflist':return l.length
     case 'listcontainsitem':return pos()>=0
     case 'listcontents':return l.join(l.every(v=>String(v).length===1)?'':' ')
   }
 }
 if(x.sensor)return x.sensor==='tiempo'?(Date.now()-startTime)/1000:sensors[x.sensor]
 const [a,b]=x.values.map(v=>value(v,scope))
 switch(x.op){
 case '+':return num(a)+num(b)
 case '−':case '-':return num(a)-num(b)
 case '*':case '×':return num(a)*num(b)
 case '/':case '÷':return num(a)/num(b)
 case 'mod':case 'módulo':{const d=num(b),r=num(a)%d;return r*d<0?r+d:r}
 case 'letra':return String(b).charAt(Math.floor(num(a))-1)
 case 'longitud':return String(a).length
 case 'contiene':return String(a).toLowerCase().includes(String(b).toLowerCase())
 case 'cast':{
   if(['str','texto','cadena'].includes(x.kind))return String(a)
   if(['int','entero'].includes(x.kind))return Math.trunc(num(a))
   if(['float','decimal','flotante'].includes(x.kind))return num(a)
   throw Error('Conversión no admitida: '+x.kind)
 }
 case 'math':{
   const n=num(a),rad=Math.PI/180
   switch(x.kind){
     case 'abs':return Math.abs(n)
     case 'floor':case 'suelo':return Math.floor(n)
     case 'ceiling':case 'techo':return Math.ceil(n)
     case 'sqrt':case 'raíz cuadrada':return Math.sqrt(n)
     case 'sin':case 'sen':return Math.sin(n*rad)
     case 'cos':return Math.cos(n*rad)
     case 'tan':return Math.tan(n*rad)
     case 'asin':case 'asen':return Math.asin(n)/rad
     case 'acos':return Math.acos(n)/rad
     case 'atan':return Math.atan(n)/rad
     case 'ln':return Math.log(n)
     case 'log':return Math.log10(n)
     case 'e ^':case 'e^':return Math.exp(n)
     case '10 ^':case '10^':return 10**n
     default:throw Error('Función no admitida: '+x.kind)
   }
 }
 case '>':return num(a)>num(b)
 case '<':return num(a)<num(b)
 case '=':return norm(a)===norm(b)
 case 'y':return !!a&&!!b
 case 'o':return !!a||!!b
 case 'no':return !a
 case 'unir':return String(a)+b
 case 'redondear':return Math.round(num(a))
 default:if(/aleatorio|al azar/.test(x.op)){
   const from=num(a),to=num(b),low=Math.min(from,to),span=Math.abs(to-from)
   if(!span)return low
   return low+(Number.isInteger(from)&&Number.isInteger(to)?Math.floor(Math.random()*(span+1)):Math.random()*span)
 }
 throw Error('Operación no admitida: '+x.op)
 }
 }
 async function move(cm,ms){
 const frames=clamp(Math.ceil(ms/30),1,2000)
 for(let j=0;j<frames&&active()&&!halt;j++){state.angle+=spin*ms/1000/frames;const rad=state.angle*Math.PI/180;state.dx+=Math.sin(rad)*cm/frames;state.dy-=Math.cos(rad)*cm/frames;school?.integrate(cm/frames,spin*ms/1000/frames);draw(state);await pause(ms/frames)}
 }
 const deliveries=new Set()
 const deliver=(target,depth=0)=>{
  if(deliveries.size>=128)throw Error('Demasiados mensajes simultáneos')
  const task=play(target,depth+1).then(()=>{if(active()&&!halt)render()}).catch(err=>{deliveryError=err;halt=true}).finally(()=>deliveries.delete(task))
  deliveries.add(task)
 }
 let deliveryError
 async function play(list,depth=0,scope){
 if(depth>32)throw Error('Demasiados mensajes anidados')
 for(const {device,params,asyncSend,list:listName,parameters,parallel,fields:f,body,otherwise,inputs=[],native=false,labelId="0",fontSize,duration} of list){
 if(!active()||halt)return
 if(parallel){
   try{await Promise.all(parallel.map(branch=>play(branch,depth+1,scope)))}
   catch(error){halt=true;throw error}
   continue
 }
 if(++count%500===0){draw(state);await pause(16);if(!active()||halt)return}
 if(device){
   const p=resolveParams(params,scope)
   if(services&&serviceIds.has(device)){
     const send=(event,packet)=>{
       if(relay&&typeof document!=='undefined')relay.send(packet)
       let target
       try{target=resolve(event)}catch(err){
        if(/Evento ausente|No se encuentra el evento/.test(err.message))return
        throw err
       }
       deliver(target,depth)
     }
     if(device.startsWith('play_')||device.startsWith('speak_'))silence()
     await services.act(device,p,{wait:pause,active:()=>active()&&!halt,render,send})
     if(osc&&device.endsWith('_volume'))oscGain.gain.value=.035*services.io.volume/50
   }else if(device==='control_for_new'){
     const start=num(p.start),end=num(p.end),step=num(p.step)
     if(!step)throw Error('El paso del bucle no puede ser cero')
     const n=Math.floor((end-start)/step+1e-10)+1
     if(n>100000)throw Error('Máximo de 100000 vueltas')
     for(let i=0;i<n&&active()&&!halt;i++){
       vars[p.VARIABLE]=start+i*step
       if(!await iteration(body,depth,scope))break
       if(painted!==revisions||i%500===499){render();await pause(16)}
     }
   }else if(device==='restart'){
     silence();media?.clear();delete screen.io;services=media?serviceRuntime(state,screen,sensors,media):null;speed=spin=0
     for(const obj of [vars,state.lists])for(const key of Object.keys(obj))delete obj[key]
     state.labels.clear();state.label=null;state.light=100;state.led.fill(null)
     screen.lines=[];delete screen.hw;delete screen.font;screen.brush=brush='#ffffff'
     school=schoolDevice(state,sensors,screen);startTime=Date.now();render()
     let boot
     try{boot=resolve('@inicio')}catch(e){if(!/evento|receptor/i.test(e.message))throw e}
     if(boot?.length)await play(boot,depth+1)
     halt=true;return
   }else if(device==='python_insert'){
     // No eval. Recognise a single literal console call only.
     const call=String(p.string_1).trim().match(/^cyberpi\.console\.(print|println)\(\s*("(?:[^"\\]|\\.)*")\s*\)$/)
     if(!call)throw Error('Python parcial. Solo se simula cyberpi.console.print o println con texto literal.')
     await play([{fields:['display_'+call[1]],inputs:[{literal:JSON.parse(call[2])}]}],depth+1,scope)
   }else if(device==='play_led_animation_until'){
     if(p.LED_animation!=='rainbow')throw Error('Animación LED sin simular')
     const ring=school.pattern('1234567',7)
     for(let i=0;i<7&&active()&&!halt;i++){state.led=ring.slice(0,5);render();await pause(100);school.shift(ring,1)}
     state.led.fill(null)
   }else if(/^encoder_motor_(set|drive|stop)/.test(device)){
     const {ms,stop}=school.drive(device,p)
     const update=()=>{
       const [l,r]=school.hw.rpm
       speed=(l-r)*6.5*Math.PI/120;spin=(l+r)*6.5*3/12
     }
     update()
     if(ms!=null){await move(speed*ms/1000,ms);stop();update()}
   }else school.write(device,p)
   revisions++;continue
 }
 let [a,b,c,d]=f
 const full=norm(f.join(' ')),args=()=>inputs.map(x=>value(x,scope))
 const arg=(i,fallback)=>value(inputs[i]??(native?fallback:vars[fallback]??fallback),scope)
 if(listName!=null){
   const l=listFor(listName),[index,item]=args()
   const pos=indexOf(index,l,a==='data_insertatlist')
   revisions++;if(a==='data_addtolist')l.push(item)
   if(a==='data_deletealloflist'||(a==='data_deleteoflist'&&index==='all'))l.length=0
   else if(pos>=0){
     if(a==='data_deleteoflist')l.splice(pos,1)
     if(a==='data_insertatlist')l.splice(pos,0,item)
     if(a==='data_replaceitemoflist')l[pos]=item
   }
   if(l.length>200000)throw Error('Lista demasiado grande')
   continue
 }
 if(f.includes('fija')||f.includes('cambia')){
 const idx=f.findIndex(x=>x==='fija'||x==='cambia')
 if(f[idx+2]==='a'||f[idx+2]==='unidades'||(idx===1&&f.length===3)){
 const name=f[idx+1],v=arg(0,a)
 if(school?.hw.monitors.includes('v'+name))revisions++
 vars[name]=f[idx]==='fija'?(Number.isFinite(Number(v))?Number(v):v):Number(vars[name]??0)+num(v);continue
 }}
 if(parameters){
   const values=args()
   await play(body,depth+1,new Map(parameters.map((k,i)=>[k,values[i]])))
   continue
 }
 if(full==='romper')throw breakLoop
 if(full==='continuar')throw continueLoop
 if(a==='console_set_font'){
   const size=arg(0,12)
   screen.font=pixelSize(size)
   if(![12,16,24,32].includes(screen.font))throw Error('Tamaño de impresión no admitido')
   continue
 }
 if(a==='display_print'||a==='display_println'){
   const font=screen.font||12,capacity=Math.floor(240/font),height=Math.floor(128/(font+2))
   let lines=screen.lines??=['']
   for(const c of String(arg(0,''))){
     if(c==='\n'){lines.push('');continue}
     if(lines.at(-1).length>=capacity)lines.push('')
     lines[lines.length-1]+=c
   }
   if(a==='display_println')lines.push('')
   if(lines.length>height)lines.splice(0,lines.length-height)
   for(let i=0;i<9;i++){
     const id='@print'+i
     if(lines[i])state.labels.set(id,{id,text:lines[i],x:0,y:i*(font+2),size:font,color:brush})
     else state.labels.delete(id)
   }
   revisions++;continue
 }
 if(body&&full==='mientras se repite'){
   while(active()&&!halt&&arg(0,false)){if(!await iteration(body,depth,scope))break;if(active()){render();await pause(16)}}
   continue
 }
 if(body&&f.includes('si')&&f.includes('entonces')){
 await play(arg(0,false)?body:otherwise||[],depth+1,scope);continue
 }
 if(body&&(/por siempre|para siempre|hasta que/.test(full))){
 while(active()&&!halt&&(!full.includes('hasta que')||!arg(0,false))){if(!await iteration(body,depth,scope))break;if(active()){render();await pause(16)}}
 continue
 }
 if(full.includes('espera hasta que')){while(active()&&!halt&&!arg(0,false))await pause(25);continue}
 if(f.some(t=>/^env[ií]a/.test(t))){
   const msg=inputs[0]&&typeof inputs[0]==='object'?arg(0,a):a
   // A broadcast can be intended for a sprite or have no listeners.
   // Keep lookup errors for a selected start event and malformed handlers.
   let dest
   try{dest=resolve(norm(msg))}catch(e){
     if(/^(Evento ausente(?: |$)|No se encuentra el evento )/.test(e.message))continue
     throw e
   }
   if(asyncSend){
     deliver(dest,depth)
   }else await play(dest,depth+1)
   continue
 }
 if(/detener todos los sonidos|parar todos los sonidos/.test(full)){silence();media?.stopSound();if(services){services.io.sound=null;services.cut()}continue}
 if(/detener todo|detener este programa|parar todo/.test(full)){halt=true;silence();media?.stopSound();services?.stopRecording();return}
 if(full.includes('reiniciar cronómetro')){startTime=Date.now();continue}
 if(/sonido a.*hz/.test(full)){
   media?.stopSound()
   const hz=num(arg(0,a))
   const current=tone(hz,services?.io.volume)
   services?.cut()
   services?.track([[0,hz,full.includes('durante')?clamp(num(arg(1,b))*1000,0,60000):30000,'sine']])
   if(full.includes('durante')){
     await pause(clamp(num(arg(1,b))*1000,0,60000))
     if(current===osc)silence()
   }
   continue
 }
 if(/avanza|retrocede|hacia atrás|hacia delante/.test(full)&&!body){
 const dir=/retrocede|atrás/.test(full)?-1:1
 const numbers=args().filter(v=>v!==''&&Number.isFinite(Number(v))).map(Number)
 const amount=numbers[0]??num(a)
 if(/pulgadas?|inch/.test(full))await move(dir*amount*2.54,Math.min(60000,Math.abs(amount)*127))
 else if(full.includes('cm'))await move(dir*amount,Math.min(60000,Math.abs(amount)*50))
 else if(full.includes('rpm')){if(school)school.hw.rpm=[dir*amount,-dir*amount];spin=0;speed=dir*amount*6.5*Math.PI/60;if(full.includes('durante')){const sec=clamp(numbers[1]??num(b),0,60);await move(speed*sec,sec*1000);speed=0;if(school)school.hw.rpm.fill(0)}}
 else throw Error(full)
 continue
 }
 if(full.includes('motor con encoder em1')&&full.includes('em2')&&full.includes('rpm')){
 const rpm=args().map(Number).filter(Number.isFinite)
 if(rpm.length!==2)throw Error('Se necesitan dos velocidades')
 speed=(rpm[0]-rpm[1])*6.5*Math.PI/120
 spin=(rpm[0]+rpm[1])*6.5*3/12
 continue
 }
 if(full.includes('para motor')){speed=0;spin=0;continue}
 if(!body&&f.includes('girar a la')){
 const deg=num(arg(0,a))*(full.includes('derecha')?1:-1),start=state.angle
 for(let j=1;j<=48&&active()&&!halt;j++){const old=state.angle;state.angle=start+deg*(1-Math.cos(Math.PI*j/48))/2;school?.integrate(0,state.angle-old);draw(state);await pause(30)}
 continue
 }
 if(f.includes('repite')&&body){
 const n=Math.round(num(arg(0,a)));if(n>100000)throw Error('Máximo de 100000 vueltas')
 for(let j=0;j<n&&active()&&!halt;j++){
   if(!await iteration(body,depth,scope))break
   if(active()&&!halt&&(painted!==revisions||j%500===499)){render();await pause(16)}
 }
 continue
 }
 if(f.includes('espera')){
 const sec=clamp(num(arg(0,a)),0,60);render()
 if(speed||spin)await move(speed*sec,sec*1000);else await pause(sec*1000)
 continue
 }
 if(native&&b==='apaga LED')a=arg(0,a)
 if(native&&f.includes('encendido en Ro:'))[a,b,c,d]=args()
 else if(f.includes('encendido en Ro:')&&inputs.length===4){
 const rgb=args()
 if(inputs[3]?.variable||Object.hasOwn(vars,d))[b,c,d,a]=rgb
 else [a,b,c,d]=rgb
 }else if(f.includes('encendido en Ro:')&&Object.hasOwn(vars,d))[a,b,c,d]=[d,a,b,c]
 if(full.includes('color de pincel')&&inputs.length===3){
   screen.brush=brush='#'+args().map(x=>Math.round(clamp(num(x),0,255)).toString(16).padStart(2,'0')).join('')
   continue
 }
 if(full==='borra la pantalla'){revisions++;school?.clear();state.label=null;state.labels.clear();screen.lines=[]}
 else if(f.includes('muestra etiqueta')&&f.includes('en X:'))state.label={id:labelId,color:brush,text:arg(0,a),x:num(arg(1,b)),y:num(arg(2,c)),size:fontSize||fontPixels.get(fontName(d))||12}
 else if(f.includes('centrado en la pantalla'))state.label={id:labelId,color:brush,text:arg(0,a),x:80,y:64,size:fontSize||fontPixels.get(fontName(b))||12,center:true}
 else if(f.includes('escribe'))state.label={id:labelId,color:brush,text:arg(0,a),x:0,y:0,size:12}
 else if(f.includes('fijar brillo a'))state.light=num(arg(0,a))
 else if(f.includes('aumenta brillo de LED un'))state.light+=num(arg(0,a))
 else if(b==='apaga LED'||f.includes('encendido en Ro:')){
 let color=b==='apaga LED'?null:[num(b),num(c),num(d)].map(v=>clamp(v,0,255))
 const all=['todos','all','todas'].includes(norm(a).replaceAll('\u0022',''))
 if(all)state.led.fill(color)
 else{let pos=num(a);if(!Number.isInteger(pos)||pos<1||pos>5)throw Error('LED fuera de rango');state.led[pos-1]=color}
 if(duration!=null){
   const ms=clamp(num(value(duration,scope)),0,60)*1000
   draw(state);await pause(ms)
   if(!active()||halt)return
   if(all)state.led.fill(null);else state.led[num(a)-1]=null
 }
 }else throw Error('Bloque no admitido: '+f.join(' '))
 if(state.label&&state.labels.get(state.label.id)!==state.label){state.labels.set(state.label.id,state.label);revisions++}
 state.light=clamp(state.light,0,100)
 }
 }
 const inject=target=>{
  if(!active()||halt)return false
  deliver(target);return true
 }
 screen.inject=inject
 try{
  await play(rows)
  if(active())draw(state)
  while(active()&&!halt){
   if(speed||spin)await move(speed*.03,30)
   else if(deliveries.size)await Promise.race([...deliveries])
   else break
  }
  if(deliveryError)throw deliveryError
 }catch(e){halt=true;throw e}
 finally{if(screen.inject===inject)delete screen.inject}
}
const host=document.createElement('div')
host.style.cssText='all:initial;position:fixed;z-index:2147483647;display:block;container-type:inline-size;transition:width .23s,height .23s,left .23s,top .23s'
document.documentElement.append(host)
const root=host.attachShadow({mode:'closed'})
const {t,bind,label:uiLabel,eventName}=robotUI
robotUI.sync(document,host,root)
root.innerHTML="<style>\n:host{all:initial}\nbutton{display:block;position:relative;width:100%;height:100%;border:0;padding:0;background:transparent;outline-offset:3px;cursor:grab;touch-action:none;user-select:none;filter:drop-shadow(0 6px 6px #06234742) drop-shadow(0 1px 1px #0003)}\nbutton:active{cursor:grabbing}\nbutton:focus-visible{outline:2px solid #1979dc;border-radius:22%}\nfigure{margin:0;position:absolute;inset:0;pointer-events:none;transform-origin:50% 50%;transition:transform 34ms linear;will-change:transform}\nimg{width:100%;position:absolute;left:0;top:7.407407%}\ncanvas{position:absolute;left:20.37037%;top:21.48148%;width:59.25926%;height:47.40741%;border-radius:5%}\nfigure>div{position:absolute;left:22.59259%;top:71.85185%;width:54.81481%;height:4.81481%;display:flex;gap:1.35135%}\ni{border-radius:1.85cqw;flex:1;background:#45566a}\nsmall{position:absolute;right:19%;bottom:14.5%;font:500 3cqw/1 system-ui;color:#08456c;font-variant-numeric:tabular-nums}\nbutton[aria-expanded=true] .mini,button[aria-expanded=false] img:not(.mini){display:none}\nimg.mini{top:0}\nbutton[aria-expanded=false] :is(canvas,div,small,span,aside){display:none}\nbutton[aria-expanded=false] figure{transform:none!important}\nbutton[aria-expanded=false][data-error] figure::after{content:'';position:absolute;inset:21.851852% 20.37037% 24.444444%;outline:2px solid #ff892e;border-radius:5%}\nbutton[data-error] canvas{outline:2px solid #ff795f}\n@media(prefers-reduced-motion:reduce){figure{transition:none!important;transform:none!important}}\n</style>\n<button aria-expanded=\"true\"><figure><img alt=\"\" draggable=\"false\"><img class=\"mini\" alt=\"\" draggable=\"false\"><canvas width=\"640\" height=\"512\"></canvas><div><i></i><i></i><i></i><i></i><i></i></div><small></small></figure></button>\r\n"
const $=s=>root.querySelector(s),button=$('button'),ctx=$('canvas').getContext('2d')
$('img').src=chrome.runtime.getURL('robot.svg')
$('.mini').src=chrome.runtime.getURL('icon128.png')
$('small').textContent='v'+chrome.runtime.getManifest().version
let folded=false,docked=true,x=0,y=0,drag=null,skip=false
function place(){
 const vw=typeof document==='undefined'?innerWidth:document.documentElement.clientWidth||innerWidth
 const vh=typeof document==='undefined'?innerHeight:document.documentElement.clientHeight||innerHeight
 const side=Math.min(folded?74:348,vw*.70,vh*.70)
 const ex=side*134/270,ey=side*107/270
 if(docked){x=vw-16-side*134/270;y=vh-14-side*107/270}else{
 x=clamp(x,ex,vw-ex);y=clamp(y,ey,vh-ey)
 }
 Object.assign(host.style,{width:side+'px',height:side+'px',left:x-side/2+'px',top:y-side/2+'px'})
 if(folded)button.removeAttribute('title');else button.title=button.dataset.error||''
 button.setAttribute('aria-expanded',String(!folded))
 button.setAttribute('aria-label',folded?t('Abrir robot','Expand robot'):t('Plegar robot','Collapse robot'))
}
place();window.addEventListener('resize',place)
button.onpointerdown=e=>{
 if(e.button!==0)return
 const bounds=$('figure').getBoundingClientRect()
 skip=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:bounds.left+bounds.width/2,cy:bounds.top+bounds.height/2};button.setPointerCapture(e.pointerId)
}
button.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!skip&&Math.hypot(dx,dy)<5)return
 skip=true;docked=false;host.style.transition='none';x=drag.cx+dx;y=drag.cy+dy;place();$('figure').style.transform='none';previous=0
}
button.onpointerup=button.onpointercancel=()=>{if(skip)void host.offsetWidth;drag=null;host.style.transition='width .23s,height .23s,left .23s,top .23s'}
button.onclick=e=>{if(skip&&e.detail){skip=false;return}folded=!folded;place()}
function show(){if(!host.isConnected)document.documentElement.append(host);folded=false;place()}
chrome.runtime.onMessage.addListener(msg=>{if(msg==='abrir')show()})
ctx.scale(4,4)
let previous=0
function paint({vars,lists,hw,io,labels,light,led,angle,dx=0,dy=0}){
 const body=$('figure')
 body.style.transitionDuration=Math.abs(previous-angle)>45?'0s':'34ms'
 const side=parseFloat(host.style.width),r=angle*Math.PI/180
 const c=Math.abs(Math.cos(r)),s=Math.abs(Math.sin(r))
 const vw=typeof document==='undefined'?innerWidth:document.documentElement.clientWidth||innerWidth, vh=typeof document==='undefined'?innerHeight:document.documentElement.clientHeight||innerHeight
 const px=Math.min(vw/2,side*(134*c+107*s)/270),py=Math.min(vh/2,side*(107*c+134*s)/270)
 const tx=Math.max(px-x,Math.min(vw-px-x,dx*3)),ty=Math.max(py-y,Math.min(vh-py-y,dy*3))
 if(typeof drag==="undefined"||!drag)body.style.transform='translate('+tx+'px,'+ty+'px) rotate('+angle+'deg)';previous=angle
 ctx.clearRect(0,0,160,128)
 if(hw&&typeof schoolPaint==='function')schoolPaint(ctx,hw)
 for(const label of labels?.values()||[]){
 const txt=String(label.text)
 ctx.font='600 '+label.size+'px "Segoe UI",sans-serif'
 ctx.textAlign=label.center?'center':'left';ctx.textBaseline=label.center?'middle':'top';ctx.fillStyle=label.color||'#ffffff'
 ctx.fillText(txt,label.center?80:label.x,label.center?64:label.y)
 }
 if(hw?.rotation&&typeof schoolPaint==='function')ctx.restore()
 if(typeof serviceStatus==='function')serviceStatus(root,io)
 if(typeof schoolInfo==='function')schoolInfo(root,{vars,lists,hw})
 root.querySelectorAll('i').forEach((el,i)=>{const rgb=led[i]?'rgb('+led[i].map(v=>Math.round(v*light/100)).join(',')+')':'#45566a';el.style.background=rgb;el.style.boxShadow=led[i]&&light?'0 0 9px '+rgb:'none'})
}
let token=0,screen={labels:new Map()}
const warning=document.createElement('span')
warning.setAttribute('role','status')
warning.style.cssText='position:absolute;bottom:10%;left:5%;width:90%;box-sizing:border-box;padding:6px;border-radius:6px;background:#492416;color:#fff4ea;white-space:normal;overflow-wrap:anywhere;font:13px/1.3 system-ui;pointer-events:none'
warning.hidden=true
button.append(warning)
const monitor=document.createElement('aside')
monitor.style.cssText='position:absolute;left:15%;bottom:8%;color:white;white-space:pre-wrap;max-width:70%;max-height:30%;overflow:auto;background:#12243af0;border-radius:6px;pointer-events:none;font:13px/1.5 system-ui'
button.append(monitor)
let lastWarning=''
function syncLanguage(){
 if(!robotUI.sync(document,host,root))return
 if(!warning.hidden)warn(lastWarning)
 place()
 if($('dialog')){
  if(media)serviceStatus(root,screen.io)
  if(screen.hw)schoolInfo(root,screen)
 }
}
function warn(raw){
 lastWarning=raw
 const message=robotUI.message(raw)
 button.dataset.error=message
 if(!folded)button.title=message
 warning.textContent=message
 warning.hidden=false
}
const timers=new Set()
function delayProgram(ms){
 return new Promise(resolve=>{
  const finish=()=>{clearTimeout(timer);timers.delete(finish);resolve()}
  const timer=setTimeout(finish,ms);timers.add(finish)
 })
}
function stop(reset=true){
 for(const finish of timers)finish()
 media?.stopSound()
 if(reset)media?.clear()
 else media?.stopCapture()
 warning.hidden=true;token++;silence();button.removeAttribute('data-error');button.title=''}
async function receive(name){
 const id=++pending
 const current=token
 if(!device())tab('Dispositivos')
 for(let i=0;i<50;i++){
   await delay()
   if(id!==pending||current!==token)return
   if(!device()&&!hats(name).length&&!capture()?.isRobot())continue
   try{const rows=program(name);if(rows.length)return run(name,k=>k===name?rows:program(k))}catch{}
 }
 if(current===token&&id===pending){warn('No se encontró '+name+'. Clic derecho para abrir el archivo.')}
}
let pending=0,imported=null
function trigger(names,changed,old){
 try{
  let graph=imported||capture()
  if(!graph?.isRobot()){
   if(typeof schoolHat!=='function')return
   const headings=[...document.querySelectorAll('.blocklyBlockCanvas > g[data-shapes=hat]')].filter(g=>!g.closest('.blocklyFlyout')&&g.getBoundingClientRect().width)
   const names=new Set(headings.map(visualEvent).filter(name=>name?.startsWith('@')))
   graph={events:()=>[...names],program}
  }
  const match=graph.events().filter(n=>{
   if(names.includes(n))return true
   if(!n.startsWith('@sensor '))return false
   const [,src,op,limit]=n.split(' ')
   const k=({light_sensor:'luz',sound_sensor:'sonido',loudness:'sonido',shaked_value:'shaked_value'})[src]
   if(!k||k!==changed)return false
   const hit=v=>op==='greater'?v>+limit:v<+limit
   return !hit(old??0)&&hit(sensors[k])
  })
  if(match.length){
   const lookup=n=>n===match[0]&&match.length>1?[{parallel:match.map(k=>graph.program(k))}]:graph.program(n)
   if(!screen.inject?.(lookup(match[0])))run(match[0],lookup)
  }
 }catch(err){warn(err.message)}
}
function changedSensor(k,old){
 const v=sensors[k]
 if(v===old)return
 const names=[]
 if((k==='A'||k==='B'||k==='direction')&&v){
  const key=k==='direction'?v:norm(k)
  const count='count_'+key
  sensors[count]=(sensors[count]||0)+1
  names.push((k==='direction'?'@mando ':'@botón ')+key)
 }
 if(v&&k==='action')names.push('@acción '+v)
 if(v&&k==='attitude')names.push('@postura '+v)
 trigger(names,k,old)
}
document.addEventListener('keydown',e=>{
 if(!imported&&!document.querySelector('.blocklyBlockCanvas > g[data-shapes=hat]')||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target===host||e.target.isContentEditable||e.target.closest?.('input,textarea,select'))return
 const k=({' ':'space',ArrowLeft:'left arrow',ArrowRight:'right arrow',ArrowUp:'up arrow',ArrowDown:'down arrow'})[e.key]||norm(e.key)
 trigger(['@tecla '+k,'@tecla any'])
})
async function run(n,lookup=program,report=()=>{},single=false){
 if(!single)screen={labels:new Map(),io:n==='@inicio'?undefined:screen.io?{...structuredClone(screen.io),recording:null}:undefined,vars:n==='@inicio'?undefined:Object.assign(Object.create(null),screen.vars),lists:n==='@inicio'?undefined:screen.lists,hw:n==='@inicio'?undefined:screen.hw?{...structuredClone(screen.hw),rpm:[0,0],line:[],bars:[],cells:{}}:undefined}
 stop(false);const id=token
 try{await interpret(lookup(n),paint,delayProgram,()=>token===id,lookup,screen);if(token===id)report('Fin de '+n)}
 catch(err){if(token===id){media?.stopCapture();media?.stopSound();silence();warn(err.message);report(err.message);console.warn(err.message)}}
}
button.oncontextmenu=e=>{
 syncLanguage()
 e.preventDefault()
 if($('dialog')){$('dialog').remove();return}
 const graph=capture()
 const box=document.createElement('dialog')
 const status=document.createElement('p')
 const report=render=>bind(status,render)
 report(()=>(graph?t('Blockly disponible','Blockly available'):t('Lectura del editor','Reading the editor'))+' · '+(connected?t('Mensajes API','API messages'):t('Mensajes por bloques','Block messages'))+t(' · Último: ',' · Last: ')+source)
 box.append(status)

 const picker=document.createElement('input'),actions=document.createElement('div')
 picker.type='file';picker.accept='.mblock';picker.hidden=true
 const open=bind(document.createElement('button'),()=>t('Abrir archivo .mblock','Open .mblock file'))
 open.style.cssText='width:auto;height:auto;color:white;background:#235475;padding:6px;cursor:pointer'
 open.onclick=()=>picker.click()
 picker.onchange=async()=>{
   actions.replaceChildren()
   try{
     const robots=await loadProject(picker.files[0]);imported=robots[0]?.graph;stop();screen={labels:new Map()}
     if(media)serviceStatus(root,screen.io)
     report(()=>t('Simulación local · ','Local simulation · ')+picker.files[0].name)
     for(const {graph,name,choices} of robots)for(const event of graph.events()){
       const action=document.createElement('button')
       const keys=[...choices].filter(([,v])=>v===event).map(([k])=>k)
       bind(action,()=>[name,...keys,eventName(event)].join(' · '))
       action.style.cssText='width:auto;height:auto;color:white;background:#235475;padding:6px;margin:4px;cursor:pointer'
       action.onclick=()=>{imported=graph;report(()=>t('Ejecutando ','Running ')+eventName(event));run(event,n=>graph.program(n),msg=>report(()=>robotUI.message(msg)))}
       actions.append(action)
     }
     const unsupported=robots.flatMap(({graph})=>graph.unsupportedEvents())
     if(unsupported.length){
       const note=document.createElement('p')
       bind(note,()=>t('Eventos sin simular: ','Unsupported events: ')+unsupported.join(', '))
       actions.append(note)
     }
     const missing=robots.flatMap(({choices,graph})=>[...choices].filter(([,n])=>!graph.events().includes(n)).map(([k,n])=>k+' → '+n))
     if(missing.length)report(()=>t('Falta receptor en el robot para ','Missing receiver on the robot for ')+missing.join(', '))
     else if(!actions.children.length)report(()=>t('No hay eventos compatibles','No supported events'))
   }catch(err){report(()=>robotUI.message(err.message))}
 }
 box.append(open,picker,actions)
 const back=document.createElement('button')
 bind(back,()=>t('Volver al editor','Back to editor'));back.style.cssText='width:auto;height:auto;color:#aad5ff;cursor:pointer;padding:6px'
 back.onclick=()=>{imported=null;stop();screen={labels:new Map()};box.remove()}
 box.append(back)
 box.style.cssText='max-height:85vh;max-width:calc(100vw - 24px);box-sizing:border-box;overflow:auto;overflow-wrap:anywhere;position:fixed;inset:12px auto auto 12px;margin:0;padding:16px;border:1px solid #37526c;border-radius:16px;color:white;background:#12243a;font:14px system-ui;box-shadow:0 6px 24px #0003'
 for(const [name,es,en,min,max] of [
  ['distancia','Distancia (301 = fuera de alcance)','Distance (301 = out of range)',0,301],
  ['luz','Luz (%)','Light (%)',0,100],['sonido','Sonido (%)','Sound (%)',0,100],
  ['linea','Desviación de línea','Line offset',-100,100],['A','Botón A','Button A'],['B','Botón B','Button B']
 ]){
 const label=document.createElement('label'),input=document.createElement('input'),out=document.createElement('output')
 label.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:6px;margin:6px 0'
 input.type=min==null?'checkbox':'range'
 if(min!=null){input.min=min;input.max=max;input.value=sensors[name];out.textContent=input.value}
 else input.checked=sensors[name]
 input.dataset.sensor=name;input.oninput=()=>{const old=sensors[name];sensors[name]=min==null?input.checked:Number(input.value);changedSensor(name,old);if(min!=null)out.textContent=input.value}
 label.append(uiLabel(()=>t(es,en)),input,out);box.append(label)
 }
 if(typeof schoolPanel==='function')schoolPanel(box,sensors,changedSensor)
 if(media){
  servicePanel(box,sensors,media)
  if(typeof chrome.runtime.connect==='function'){
   const label=document.createElement('label'),share=document.createElement('input')
   share.type='checkbox';share.checked=!!relay
   label.append(share,uiLabel(()=>t(' Compartir mensajes LAN y nube con otras pestañas de mBlock activadas en este perfil',
    ' Share LAN and cloud messages with other mBlock tabs that have sharing enabled in this profile')))
   label.style.cssText='display:block;max-width:310px;margin:10px 0'
   box.append(label)
   share.onchange=e=>{
    if(!e.isTrusted)return
    if(!share.checked){relay?.close();relay=null;return}
    const port=chrome.runtime.connect({name:'mbot2-local-v1'})
    const link=relay={send:p=>port.postMessage(p),close:()=>port.disconnect()}
    port.onDisconnect.addListener(()=>{if(relay===link){relay=null;share.checked=false}})
    port.onMessage.addListener(({bus,name,value,channel})=>{
     if(relay!==link||bus==='lan'&&channel!==(screen.io?.channel??6))return
     const services=serviceRuntime({},screen,sensors,media)
     services.receive(bus,name,value)
     serviceStatus(root,screen.io)
     trigger([serviceEvent(bus,name)])
    })
   }
  }
 }
 const close=document.createElement('button')
 bind(close,()=>t('Cerrar','Close'));close.style.cssText='color:white;width:auto;height:auto;padding:6px;cursor:pointer';close.onclick=()=>box.remove()
 box.append(close);root.append(box);box.onclose=()=>box.remove();box.show();if(media)serviceStatus(root,screen.io);if(screen.hw)schoolInfo(root,screen)
}

let down=null
function receiver(target){
 if(!target||target.closest?.('.blocklyFlyout')?.classList?.contains('blocklyFlyout'))return null
 try{return locate(target)}catch(error){const hat=target.closest?.(selector);return hat?{hat,error}:null}
}
function locate(target){
 const stack=target.closest?.(selector)
 if(stack?.matches('g[data-shapes^=stack],g[data-shapes^=c-block]')&&stack.closest('.blocklyBlockCanvas')&&!stack.closest('.blocklyFlyout')&&!target.closest('.blocklyEditableText,.blocklyDropdownText')){
   let rows
   try{rows=capture()?.displayBlock(stack.getAttribute('data-id'))}catch{}
   if(!rows&&stack.matches('g[data-shapes^=c-block]'))rows=[read(stack,true)[0]]
   if(!rows&&/^(fija|cambia|añade|inserta|sustituye elemento|borra) /.test(norm(words(stack).join(' '))))rows=[read(stack,true)[0]]
   if(!rows&&/encendido en|apaga led|escribe|mostrar etiqueta|muestra etiqueta|centrado en la pantalla|borra la pantalla|color de pincel/.test(norm(words(stack).join(' '))))rows=[read(stack,true)[0]]
   if(!rows&&typeof schoolVisual==='function'){
     const first=read(stack,true)[0]
     if(first?.device)rows=[first]
   }
   if(rows)return {hat:stack,rows}
   return null
 }
 const hat=target.closest?.('.blocklyBlockCanvas > g[data-shapes=hat]')
 if(!hat||target.closest(selector)!==hat)return null
 let info
 try{info=capture()?.eventFor(hat.getAttribute('data-id'))}catch{}
 if(info)return {hat,name:info}
 const name=visualEvent(hat)
 if(!name){
   if(hat.closest('.blocklyFlyout'))return null
   return {hat,error:Error('Evento no admitido: '+words(hat).join(' ').slice(0,90))}
 }
 if(!name.startsWith('@')&&!hat.querySelector(selector))return null
 return {hat,name}
}
document.addEventListener('pointerdown',e=>{
 const hit=e.button===0?receiver(e.target):null
 down=hit?{...hit,x:e.clientX,y:e.clientY,id:e.pointerId}:null
},true)
document.addEventListener('pointermove',e=>{
 if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)down=null
},true)
document.addEventListener('pointercancel',()=>{down=null},true)
document.addEventListener('pointerup',e=>{
 const d=down;down=null
 if(!d||d.id!==e.pointerId||Math.hypot(e.clientX-d.x,e.clientY-d.y)>5)return
 if(receiver(document.elementFromPoint(e.clientX,e.clientY))?.hat!==d.hat)return
 if(!document.querySelector('.blocklyBlockCanvas [data-category^="cate_"],.blocklyBlockCanvas [data-category^="E_"]')&& !device())return
 imported=null
 if(d.error){stop();warn(d.error.message);return}
 if(d.rows)run("pantalla",()=>d.rows,()=>{},true)
 else run(d.name)
},true)
function routes(){
 const graph=capture()
 if(graph)try{const result=graph.routes();if(result.size)return result}catch{}

 const map=new Map()
 for(const h of document.querySelectorAll('.blocklyBlockCanvas > g[data-shapes=hat]')){
 if(!words(h).includes('cuando clic en'))continue
 for(const {parallel,fields:f,body} of read(h)){
 if(!body||!f.includes('=')||!f.includes('respuesta'))continue
 const send=body.find(r=>/^env[ií]a/.test(r.fields[1]))
 const key=f.find(x=>!['si','entonces','si no','=','respuesta'].includes(norm(x)));if(send&&key)map.set(key.toUpperCase(),norm(send.fields[0]))
 }
 }
 return map
}
const tab=name=>[...document.querySelectorAll('button')].find(e=>[name,({Objetos:'Sprites',Dispositivos:'Devices'})[name]].includes(e.textContent.trim()))?.click()
const delay=()=>new Promise(r=>setTimeout(r,80))
async function submit(input){
 if(!input||!input.value.trim())return
 const since=Date.now();capture();let letter=input.value.trim().toUpperCase(),id=++token
 stop();id=token
 await delay();if(connected&&lastEvent>=since)return
 if(id!==token)return
 let map=routes()
 if(!map.size){tab('Objetos');for(let j=0;j<20&&id===token&&!map.size;j++){await delay();map=routes()}}
 if(id!==token)return
 const choice=map.get(letter)
 if(!choice){if(!map.size){warn('No se pudieron leer los mensajes. Clic derecho para probar el archivo.');return}warn('Sin secuencia para '+letter+'. Clic derecho para probar el archivo.');return}
 if(id===token&&lastEvent<since)receive(choice)
}

document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('.question-area input'))submit(e.target)},true)
document.addEventListener('click',e=>{
 if(e.target.closest('.question-area button'))submit(document.querySelector('.question-area input'))
 if(e.target.closest('.btn-greenflag')){imported=null;capture();stop(false);screen={labels:new Map()};paint({vars:{},label:null,led:[],angle:0,light:100});if(device()&&(hats('@inicio').length||snapshot?.events().includes('@inicio')))run('@inicio')}
 if(e.target.closest('.btn-stopall'))stop()
},true)
window.addEventListener('pagehide',()=>{stop();relay?.close();relay=null})
if(typeof MutationObserver!=='undefined'){
 const listSelector='g[data-category="Data"][data-shapes^="reporter"]'
 const observeList=node=>{
  if(node.nodeType!==1)return
  if(node.matches(listSelector))rememberListSocket(node)
  for(const g of node.querySelectorAll(listSelector))rememberListSocket(g)
 }
 observeList(document.documentElement)
 new MutationObserver(records=>{
  for(const r of records){
   if(r.target.matches?.(listSelector))rememberListSocket(r.target)
   for(const node of r.addedNodes)observeList(node)
  }
 }).observe(document.documentElement,{subtree:true,childList:true})
}
capture();setInterval(()=>{syncLanguage();if(!host.isConnected)document.documentElement.append(host)},1200)
})()
