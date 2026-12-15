(()=>{
'use strict'
const selector='g[data-shapes=stack],g[data-shapes^=c-block],g[data-shapes=hat]'
const words=g=>[...g.querySelectorAll('text')].filter(t=>t.closest(selector)===g).map(t=>t.textContent.trim().replace(/\s+/g,' '))
const sensors={distancia:100,luz:50,sonido:0,linea:0,A:false,B:false}
const device=()=>[...document.querySelectorAll('button')].some(b=>b.textContent.includes('En vivo'))
const norm=x=>String(x).trim().toLowerCase().replace(/\s+/g,' ')
const textOf=e=>e.textContent.trim().replace(/\s+/g,' ')
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
function expression(g){
 const args=[...g.children].filter(c=>c.matches('g[data-shapes]'))
 if(!args.length&&g.hasAttribute('data-argument-type'))return textOf(g)
 const own=[...g.querySelectorAll('text')].filter(t=>t.closest('g[data-shapes]')===g).map(textOf)
 const values=args.map(expression)
 const op=own.join(' ')
 if(/^(\+|-|−|×|\*|\/|÷|=|<|>|y|o|no|mod|módulo|redondear|unir)$/.test(op)||/aleatorio|al azar/.test(op))return {op,values}
 const label=norm(g.textContent)
 if(/distancia|ultrasonido/.test(label)&&!g.hasAttribute('data-argument-type'))return {sensor:'distancia'}
 if(/cronómetro/.test(label))return {sensor:'tiempo'}
 if(/botón/.test(label))return {sensor:label.includes('b pulsado')||/botón\s*b/.test(label)?'B':'A'}
 if(/intensidad del sonido|volumen ambiental/.test(label))return {sensor:'sonido'}
 if(/luz ambiental|intensidad de luz|valor luz/.test(label))return {sensor:'luz'}
 if(/estado.*línea|desviación.*línea/.test(label))return {sensor:'linea'}
 if(g.getAttribute('data-category')==='data')return {variable:textOf(g)}
 return textOf(g)
}
function read(g){
 const rows=[]
 while(g){
 const fields=words(g), children=[...g.children].filter(c=>c.matches(selector))
 const args=[...g.children].filter(c=>c.matches('g[data-shapes]')&&!c.matches(selector))
 const inputs=args.map(expression)
 let body=null,otherwise=null
 if(g.getAttribute('data-shapes').startsWith('c-block')){
 const sub=children.filter(c=>!/^translate\(0(?:\.0+)?[, ]/.test(c.getAttribute('transform')))
 body=sub[0]?read(sub[0]):[]
 otherwise=sub[1]?read(sub[1]):[]
 for(const c of sub)children.splice(children.indexOf(c),1)
 }
 rows.push({fields,body,otherwise,inputs})
 g=children[0]
 }
 return rows
}
function hats(n){
 return [...document.querySelectorAll('.blocklyBlockCanvas > g[data-shapes=hat]')].filter(g=>{
 const event=norm(words(g).join(' '))
 return g.getBoundingClientRect().width&&(n==='@inicio'?['cuando clic en','cuando cyberpi se inicia'].includes(event):event==='al recibir '+norm(n))
 })
}
let snapshot=null,connected=false,lastEvent=0,source='—'
function capture(){
 snapshot=null
 if(typeof CustomEvent!=='undefined')document.dispatchEvent(new CustomEvent('aulabot07:read'))
 return snapshot
}
if(typeof document!=='undefined')document.addEventListener('aulabot07:reply',e=>{
 if(typeof e.detail!=='string'||e.detail.length>2000000)return
 try{
 const msg=JSON.parse(e.detail)
 if(typeof msg.event==='string'){
   if(!connected)return
   lastEvent=Date.now()
   const name=norm(msg.event)
   if(!device())tab('Dispositivos')
   const current=token
   setTimeout(()=>{if(current===token&&device())run(name)},180)
   return
 }
 connected=msg.listening===true
 if(msg.blocks)snapshot=compileGraph(msg.blocks)
 }catch{}
})
function program(n){
 const graph=capture()
 if(graph)try{const rows=graph.program(n);source='Blockly';return rows}catch{}
 source='Editor'

 const matches=hats(n)
 if(!matches.length)throw Error('No se encuentra el evento '+n+' en Dispositivos.')
 return matches.flatMap(h=>read(h).slice(1))
}
let audio,osc
function silence(){if(osc){osc.stop();osc.disconnect();osc=null}}
function tone(hz){
 silence()
 if(typeof AudioContext==='undefined')return
 audio??=new AudioContext();audio.resume()
 osc=audio.createOscillator();osc.frequency.value=clamp(hz,20,16000)
 const gain=audio.createGain();gain.gain.value=.035;osc.connect(gain);gain.connect(audio.destination);osc.start()
}
async function interpret(rows,draw,pause,active){
 const vars=Object.create(null),state={vars,light:100,led:Array(5).fill(null),label:null,angle:0,dx:0,dy:0}
 let count=0,startTime=Date.now(),halt=false,speed=0,spin=0
 const num=x=>{let v=Number(vars[x]??String(x).replace(',','.'));if(!Number.isFinite(v))throw Error('Valor no reconocido: '+x);return v}
 function value(x){
 if(x==null||typeof x!=='object')return vars[x]??x
 if(x.variable)return vars[x.variable]??0
 if(x.sensor)return x.sensor==='tiempo'?(Date.now()-startTime)/1000:sensors[x.sensor]
 const [a,b]=x.values.map(value)
 switch(x.op){
 case '+':return num(a)+num(b)
 case '−':case '-':return num(a)-num(b)
 case '*':case '×':return num(a)*num(b)
 case '/':case '÷':return num(a)/num(b)
 case 'mod':case 'módulo':return num(a)%num(b)
 case '>':return num(a)>num(b)
 case '<':return num(a)<num(b)
 case '=':return norm(a)===norm(b)
 case 'y':return !!a&&!!b
 case 'o':return !!a||!!b
 case 'no':return !a
 case 'unir':return String(a)+b
 case 'redondear':return Math.round(num(a))
 default:if(/aleatorio|al azar/.test(x.op))return Math.floor(Math.random()*(num(b)-num(a)+1))+num(a)
 throw Error('Operación no admitida: '+x.op)
 }
 }
 async function move(cm,ms){
 const frames=clamp(Math.ceil(ms/30),1,2000)
 for(let j=0;j<frames&&active();j++){state.angle+=spin*ms/1000/frames;const rad=state.angle*Math.PI/180;state.dx+=Math.sin(rad)*cm/frames;state.dy-=Math.cos(rad)*cm/frames;draw(state);await pause(ms/frames)}
 }
 async function play(list,depth=0){
 if(depth>32)throw Error('Demasiados mensajes anidados')
 for(const {fields:f,body,otherwise,inputs=[],native=false} of list){
 if(!active()||halt)return
 if(++count%500===0){draw(state);await pause(16)}
 let [a,b,c,d]=f
 const full=norm(f.join(' ')),args=()=>inputs.map(value)
 const arg=(i,fallback)=>value(inputs[i]??fallback)
 if(body&&f.includes('si')&&f.includes('entonces')){
 await play(arg(0,false)?body:otherwise||[],depth+1);continue
 }
 if(body&&(/por siempre|para siempre|hasta que/.test(full))){
 while(active()&&!halt&&(!full.includes('hasta que')||!arg(0,false))){await play(body,depth+1);draw(state);await pause(16)}
 continue
 }
 if(full.includes('espera hasta que')){while(active()&&!arg(0,false))await pause(25);continue}
 if(f.some(t=>/^env[ií]a/.test(t))){await play(program(a),depth+1);continue}
 if(/detener todos los sonidos|parar todos los sonidos/.test(full)){silence();continue}
 if(/detener todo|detener este programa|parar todo/.test(full)){halt=true;silence();return}
 if(full.includes('reiniciar cronómetro')){startTime=Date.now();continue}
 if(/sonido a.*hz/.test(full)){tone(num(arg(0,a)));if(full.includes('durante')){await pause(clamp(num(arg(1,b))*1000,0,60000));silence()}continue}
 if(/avanza|retrocede|hacia atrás|hacia delante/.test(full)&&!body){
 const dir=/retrocede|atrás/.test(full)?-1:1
 const numbers=args().filter(v=>v!==''&&Number.isFinite(Number(v))).map(Number)
 const amount=numbers[0]??num(a)
 if(full.includes('cm'))await move(dir*amount,Math.min(60000,Math.abs(amount)*50))
 else if(full.includes('rpm')){spin=0;speed=dir*amount*6.5*Math.PI/60;if(full.includes('durante')){const sec=clamp(numbers[1]??num(b),0,60);await move(speed*sec,sec*1000);speed=0}}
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
 for(let j=1;j<=48&&active();j++){state.angle=start+deg*(1-Math.cos(Math.PI*j/48))/2;draw(state);await pause(30)}
 continue
 }
 if(f.includes('fija')||f.includes('cambia')){
 const idx=f.findIndex(x=>x==='fija'||x==='cambia')
 if(f[idx+2]==='a'||f[idx+2]==='unidades'||(idx===1&&f.length===3)){
 const name=f[idx+1],v=arg(0,a)
 vars[name]=f[idx]==='fija'?(Number.isFinite(Number(v))?Number(v):v):Number(vars[name]??0)+num(v);continue
 }}
 if(f.includes('repite')&&body){
 const n=Math.round(num(arg(0,a)));if(n>100000)throw Error('Máximo de 100000 vueltas')
 for(let j=0;j<n&&active()&&!halt;j++)await play(body,depth+1)
 continue
 }
 if(f.includes('espera')){
 const sec=clamp(num(arg(0,a)),0,60);draw(state)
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
 if(a==='borra la pantalla')state.label=null
 else if(f.includes('muestra etiqueta')&&f.includes('en X:'))state.label={text:arg(0,a),x:num(arg(1,b)),y:num(arg(2,c)),size:({pequeño:12,mediano:16,grande:24})[d]||12}
 else if(f.includes('centrado en la pantalla'))state.label={text:arg(0,a),x:80,y:64,size:({pequeño:12,mediano:16,grande:24})[b]||12,center:true}
 else if(f.includes('escribe'))state.label={text:arg(0,a),x:0,y:0,size:12}
 else if(f.includes('fijar brillo a'))state.light=num(arg(0,a))
 else if(f.includes('aumenta brillo de LED un'))state.light+=num(arg(0,a))
 else if(b==='apaga LED'||f.includes('encendido en Ro:')){
 let color=b==='apaga LED'?null:[num(b),num(c),num(d)].map(v=>clamp(v,0,255))
 if(a==='todos'||a==='all')state.led.fill(color)
 else{let pos=num(a);if(!Number.isInteger(pos)||pos<1||pos>5)throw Error('LED fuera de rango');state.led[pos-1]=color}
 }else throw Error('Bloque no admitido: '+f.join(' '))
 state.light=clamp(state.light,0,100)
 }
 }
 await play(rows)
 if(active())draw(state)
 while((speed||spin)&&active()&&!halt)await move(speed*.03,30)
}
const host=document.createElement('div')
host.style.cssText='all:initial;position:fixed;z-index:2147483647;display:block;container-type:inline-size;transition:width .23s,height .23s,left .23s,top .23s'
document.documentElement.append(host)
const root=host.attachShadow({mode:'closed'})
root.innerHTML="<style>\n:host{all:initial}\nbutton{display:block;position:relative;width:100%;height:100%;border:0;padding:0;background:transparent;outline-offset:3px;cursor:grab;touch-action:none;user-select:none;filter:drop-shadow(0 6px 6px #06234742) drop-shadow(0 1px 1px #0003)}\nbutton:active{cursor:grabbing}\nbutton:focus-visible{outline:2px solid #1979dc;border-radius:22%}\nfigure{margin:0;position:absolute;inset:0;pointer-events:none;transform-origin:50% 50%;transition:transform 34ms linear;will-change:transform}\nimg{width:100%;position:absolute;left:0;top:7.407407%}\ncanvas{position:absolute;left:20.37037%;top:28.14815%;width:59.25926%;height:47.40741%;border-radius:5%}\ndiv{position:absolute;left:22.59259%;top:20.37037%;width:54.81481%;height:4.81481%;display:flex;gap:1.35135%}\ni{border-radius:1.85cqw;flex:1;background:#45566a}\nsmall{position:absolute;right:19%;bottom:14.5%;font:500 3cqw/1 system-ui;color:#08456c;font-variant-numeric:tabular-nums}\nbutton[aria-expanded=false] :is(canvas,div,small){display:none}\nbutton[data-error] canvas{outline:2px solid #ff795f}\n@media(prefers-reduced-motion:reduce){figure{transition:none!important;transform:none!important}}\n</style>\n<button aria-expanded=\"true\" aria-label=\"Plegar robot\"><figure><img alt=\"\" draggable=\"false\"><canvas width=\"640\" height=\"512\"></canvas><div><i></i><i></i><i></i><i></i><i></i></div><small></small></figure></button>\r\n"
const $=s=>root.querySelector(s),button=$('button'),ctx=$('canvas').getContext('2d')
$('img').src=chrome.runtime.getURL('robot.svg')
$('small').textContent='v'+chrome.runtime.getManifest().version
let folded=false,docked=true,x=0,y=0,drag=null,skip=false
function place(){
 const side=Math.min(folded?74:348,innerWidth*.70,innerHeight*.70)
 const edge=Math.min(side*.7,innerWidth/2,innerHeight/2)
 if(docked){x=innerWidth-16-side*134/270;y=innerHeight-14-side*107/270}else{
 x=Math.max(edge,Math.min(innerWidth-edge,x));y=Math.max(edge,Math.min(innerHeight-edge,y))
 }
 Object.assign(host.style,{width:side+'px',height:side+'px',left:x-side/2+'px',top:y-side/2+'px'})
 button.setAttribute('aria-expanded',String(!folded))
 button.setAttribute('aria-label',folded?'Abrir robot':'Plegar robot')
}
place();window.addEventListener('resize',place)
button.onpointerdown=e=>{
 if(e.button!==0)return
 skip=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:x,cy:y};button.setPointerCapture(e.pointerId)
}
button.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!skip&&Math.hypot(dx,dy)<5)return
 skip=true;docked=false;host.style.transition='none';x=drag.cx+dx;y=drag.cy+dy;place()
}
button.onpointerup=button.onpointercancel=()=>{drag=null;host.style.removeProperty('transition')}
button.onclick=e=>{if(skip&&e.detail){skip=false;return}folded=!folded;place()}
function show(){if(!host.isConnected)document.documentElement.append(host);folded=false;place()}
chrome.runtime.onMessage.addListener(msg=>{if(msg==='abrir')show()})
ctx.scale(4,4)
let previous=0
function paint({vars,label,light,led,angle,dx=0,dy=0}){
 const body=$('figure')
 body.style.transitionDuration=Math.abs(previous-angle)>45?'0s':'34ms'
 const turn=docked?Math.min(1,Math.abs(Math.sin(angle*Math.PI/360))*5):0
 const side=parseFloat(host.style.width),pad=side*.65
 const tx=Math.max(pad-x,Math.min(innerWidth-pad-x,dx*3)),ty=Math.max(pad-y,Math.min(innerHeight-pad-y,dy*3))
 body.style.transform=(dx||dy?'translate('+tx+'px,'+ty+'px) ':'')+'translate('+(-10*turn)+'%,'+(-20*turn)+'%) rotate('+angle+'deg)';previous=angle
 ctx.clearRect(0,0,160,128)
 if(label){
 const txt=String(label.text)
 ctx.font='600 '+(label.center?(txt.length<3?64:36):Math.min(28,label.size*2))+'px "Segoe UI",sans-serif'
 ctx.textAlign=label.center?'center':'left';ctx.textBaseline=label.center?'middle':'top';ctx.fillStyle='#f7fbff'
 ctx.fillText(txt,label.center?80:label.x+3,label.center?51:2+label.y*.71,label.center?154:Math.max(1,154-label.x))
 }
 const info=Object.entries(vars).map(([k,v])=>k+' '+v)
 if(led.some(Boolean))info.push('brillo '+light+'%')
 ctx.font='500 12px "Segoe UI",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#9ddaff'
 if(info.length)ctx.fillText(info.join('   ·   '),80,116,150)
 root.querySelectorAll('i').forEach((el,i)=>{const rgb=led[i]?'rgb('+led[i].map(v=>Math.round(v*light/100)).join(',')+')':'#45566a';el.style.background=rgb;el.style.boxShadow=led[i]&&light?'0 0 9px '+rgb:'none'})
}
let token=0
function stop(){token++;silence();button.removeAttribute('data-error');button.title=''}
async function run(n){
 stop();const id=token
 try{await interpret(program(n),paint,ms=>new Promise(r=>setTimeout(r,ms)),()=>token===id)}
 catch(err){if(token===id){button.dataset.error='';button.title=err.message;console.warn(err.message)}}
}
button.oncontextmenu=e=>{
 e.preventDefault()
 if($('dialog')){$('dialog').remove();return}
 const graph=capture()
 const box=document.createElement('dialog')
 const status=document.createElement('p')
 status.textContent=(graph?'Blockly disponible':'Lectura del editor')+' · '+(connected?'Mensajes API':'Mensajes por bloques')+' · Último: '+source
 box.append(status)
 box.style.cssText='position:fixed;inset:auto 12px 12px auto;margin:0;padding:16px;border:1px solid #37526c;border-radius:16px;color:white;background:#12243a;font:14px system-ui;box-shadow:0 6px 24px #0003'
 for(const [name,title,min,max] of [['distancia','Distancia (cm)',0,300],['luz','Luz (%)',0,100],['sonido','Sonido (%)',0,100],['linea','Desviación de línea',-100,100],['A','Botón A'],['B','Botón B']]){
 const label=document.createElement('label'),input=document.createElement('input'),out=document.createElement('output')
 label.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:6px;margin:6px 0'
 input.type=min==null?'checkbox':'range'
 if(min!=null){input.min=min;input.max=max;input.value=sensors[name];out.textContent=input.value}
 else input.checked=sensors[name]
 input.oninput=()=>{sensors[name]=min==null?input.checked:Number(input.value);if(min!=null)out.textContent=input.value}
 label.append(title,input,out);box.append(label)
 }
 const close=document.createElement('button')
 close.textContent='Cerrar';close.style.cssText='color:white;width:auto;height:auto;padding:6px;cursor:pointer';close.onclick=()=>box.remove()
 box.append(close);root.append(box);box.onclose=()=>box.remove();box.show()
}

let down=null
function receiver(target){
 const hat=target.closest?.('.blocklyBlockCanvas > g[data-shapes=hat]')
 if(!hat||target.closest(selector)!==hat)return null
 const info=capture()?.eventFor(hat.getAttribute('data-id'));if(info)return {hat,name:info}
 const [event,name]=words(hat)
 if(event==='cuando clic en'||event==='cuando CyberPi se inicia')return {hat,name:'@inicio'};if(event!=='al recibir'||!name)return null
 if(!hat.querySelector('g[data-shapes=stack],g[data-shapes^=c-block]'))return null
 return {hat,name:name.toLowerCase()}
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
 if(!document.querySelector('.blocklyBlockCanvas [data-category^="cate_"]')&& ![...document.querySelectorAll('button')].some(b=>b.textContent.includes('En vivo')))return
 run(d.name)
},true)
function routes(){
 const graph=capture()
 if(graph)try{const result=graph.routes();if(result.size)return result}catch{}

 const map=new Map()
 for(const h of document.querySelectorAll('.blocklyBlockCanvas > g[data-shapes=hat]')){
 if(!words(h).includes('cuando clic en'))continue
 for(const {fields:f,body} of read(h)){
 if(f[0]!=='respuesta'||f[2]!=='='||!body)continue
 const send=body.find(r=>/^env[ií]a/.test(r.fields[1]))
 if(send)map.set(f[1].toUpperCase(),send.fields[0].toLowerCase())
 }
 }
 return map
}
const tab=name=>[...document.querySelectorAll('button')].find(e=>e.textContent.trim()===name)?.click()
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
 if(!choice){button.dataset.error='';return}
 tab('Dispositivos')
 for(let j=0;j<25&&id===token;j++){await delay();try{program(choice);break}catch{}}
 if(id===token&&lastEvent<since)run(choice)
}

document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('.question-area input'))submit(e.target)},true)
document.addEventListener('click',e=>{
 if(e.target.closest('.question-area button'))submit(document.querySelector('.question-area input'))
 if(e.target.closest('.btn-greenflag')){capture();stop();paint({vars:{},label:null,led:[],angle:0,light:100});if(device()&&(hats('@inicio').length||snapshot))try{program('@inicio');run('@inicio')}catch{}}
 if(e.target.closest('.btn-stopall'))stop()
},true)
capture();setInterval(()=>{if(!host.isConnected)document.documentElement.append(host)},1200)
})()

