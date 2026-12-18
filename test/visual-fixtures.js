// Reconstruct mBlock catalogue layouts independently of the extension's translation tables.
// Node implements just the selectors used by the reader. Chrome uses attached SVG elements.
class FixtureNode {
 constructor(tag,attrs,value){Object.assign(this,{tag,attrs,value,children:[]})}
 get textContent(){return this.value+this.children.map(c=>c.textContent).join('')}
 getAttribute(k){return this.attrs[k]??null}
 hasAttribute(k){return Object.hasOwn(this.attrs,k)}
 append(...children){for(const c of children){c.parent=this;this.children.push(c)}}
 matches(selector){
  return selector.split(',').some(q=>{
   if(q==='rect[dataindex]')return this.tag==='rect'&&this.hasAttribute('dataindex')
   if(q==='text')return this.tag==='text'
   if(q==='path[fill]')return this.tag==='path'&&this.hasAttribute('fill')
   const m=/^g\[data-shapes(?:(\^?=)([\w-]+))?\]$/.exec(q)
   if(!m)throw Error('Missing fixture selector '+q)
   const shape=this.attrs['data-shapes']
   return this.tag==='g'&&shape&&(!m[1]||(m[1]==='='?shape===m[2]:shape.startsWith(m[2])))
  })
 }
 closest(q){return this.matches(q)?this:this.parent?.closest(q)}
 querySelectorAll(q){return this.children.flatMap(c=>c.matches(q)?[c,...c.querySelectorAll(q)]:c.querySelectorAll(q))}
 querySelector(q){return this.querySelectorAll(q)[0]}
 getBoundingClientRect(){return {top:Number(this.attrs.transform?.match(/,\s*([-\d.]+)/)?.[1]||0),left:Number(this.attrs.transform?.match(/translate\(([-\d.]+)/)?.[1]||0)}}
}

function visualFixture(api,blocks,lang,doc){
 const en=lang==='EN'
 function el(tag,attrs={},value=''){
  if(!doc)return new FixtureNode(tag,attrs,String(value))
  const node=doc.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v)
  if(value!=='')node.textContent=value
  return node
 }
 const text=v=>el('text',{},v)
 const translate=(x,y)=>({transform:'translate('+x+','+y+')'})
 const layouts=typeof module==='undefined'?palette:require('./palette.js')
 const local=(es,english)=>en?english:es
 const shapes={s:'stack',a:'stack end',c:'c-block c-1',f:'c-block c-1 end',b:'reporter boolean',r:'reporter round',h:'hat'}
 const kinds={t:'text',d:'dropdown',c:'colour',p:'text note',v:'variable',n:'text number'}
 const colors=['transparent','#d0021b','#f5a623','#f8e71c','#7ed321','#50e3c2','#4a90e2','#bd10e0','#f9f9f9']
 const menus={
  hi:local('hola','hi'),snare:local('tambor de caja','snare'),sleepy:local('esperando','standby'),
  all:local('todos','all'),line:local('línea','line'),background:local('fondo','background'),
  red:local('valor Rojo del objeto',"object's R value"),chinese:local('Chino','Chinese'),zh:local('Chino','Chinese'),
  en:local('Inglés','English'),es:local('Español','Spanish'),spanish:local('Español','Spanish'),auto:local('automático','auto')
 }
 function dropdown(op,key,value){
  const v=String(value).replace(/^["']|["']$/g,'')
  if(['inputMenu_4','inputMenu_1'].includes(key)&&/^(display_label|console_set)/.test(op))
   return ({12:local('pequeño','small'),16:local('mediano','middle'),24:local('grande','big'),32:local('muy grande','super big')})[v]??v
  if(op==='display_rotate_to_2')return local('cabeza abajo (-90°)','upside-down(-90°)')
  if(key==='GRADE')return local('baja (0.2)','low(0.2)')
  if(/^EM\d$/.test(v)&&op.startsWith('encoder_motor_set'))return v==='EM2'?local('rueda derecha (EM2)','right wheel(EM2)'):local('rueda izquierda (EM1)','left wheel(EM1)')
  if(/^(EM|S|M)\d$/.test(v))return '('+v.at(-1)+') '+v
  if(/^[RL][12]$/.test(v))return '('+(['R2','R1','L1','L2'].indexOf(v)+1)+')'+(en&&op==='get_rgb_gray_light'?'':' ')+v
  if(key==='inputMenu_2'&&/^(get_sta|BLOCK_161836)/.test(op))return '('+v+') '+Number(v).toString(2).padStart(op.startsWith('get_sta')?2:4,'0')
  return Object.hasOwn(menus,v)?menus[v]:v
 }
 function captions(b,template){
  const f=k=>b.fields?.[k]?.[0]
  const weather=local(['temperatura más alta (°C)','temperatura más baja (°C)','temperatura más alta (°F)','temperatura más baja (°F)','tiempo atmosférico','humedad'],
    ['highest temperature (℃)','lowest temperature (℃)','highest temperature (℉)','lowest temperature (℉)','weather','humidity'])
  const slots={
   label:f('fieldMenu_1')??'1',axis:f('axis')==='all'?menus.all:f('axis'),
   button:String(f('fieldMenu_2')??f('fieldMenu_1')).toUpperCase(),
   channel:f('channel')==='6'?local('6 (por defecto)','6 (default)'):f('channel'),
   weather:weather[f('WEATHER_TYPE')],metric:f('aq_type')==='aqi'?local('Calidad del aire','AQI'):f('aq_type')?.toUpperCase(),
   solar:f('sun_move_type')==='sunrise'?local('salida','sunrise'):local('puesta','sunset'),
   unit:en?f('time_type'):f('time_type')==='minute'?'minuto':'hora',
   part:f('fieldMenu_2')==='minute'?local('minuto','minute'):local('año','year'),
   zone:f('fieldMenu_1')==='UTC+0'?'(0) UTC':f('fieldMenu_1'),
   math:f('OPERATOR')==='sqrt'?local('raíz cuadrada','sqrt'):f('OPERATOR'),
   direction:f('fieldMenu_1')==='cw'?local('izquierda','left'):local('derecha','right')
  }
  return template.split('|').map(t=>{
   if(!t.startsWith('$'))return t
   const value=slots[t.slice(1)]??f(t.slice(1))
   if(value==null)throw Error('Missing '+t+' for '+b.opcode)
   return String(value)
  })
 }
 function block(id,pos={}){
  const b=blocks[id],op=b.opcode.split('.').at(-1).replace(/^(mbot2_|cyberpi_|mbuild_quad_color_sensor_)/,'')
  if(!Object.hasOwn(layouts,op))throw Error('Missing layout '+op)
  const [shape,es,english,order='',englishOrder=order]=layouts[op]
  const category=op.startsWith('data_')?'Data':op.split('_')[0]
  const g=el('g',{'data-lab-op':b.opcode,'data-shapes':op==='control_if_else'?'c-block c-2':shapes[shape],'data-category':category,...pos})
  if(category==='Data'&&shape==='r')g.append(el('path',{fill:op==='data_variable'?'#FF8C1A':'#FF661A'}))
  // Real imports can retain the original socket order after switching to English.
  const visual=local(order,englishOrder).split(' ').filter(Boolean)
  const specs=en&&api.importOrder?order.split(' ').filter(Boolean):visual
  specs.forEach((spec,i)=>{
   const [kind,key]=spec.includes(':')?spec.split(':'):['n',spec]
   const v=b.inputs?.[key]?.[1]??(key==='index'?[10,'1']:null)
   if(v==null)throw Error('Missing '+op+'.'+key)
   const offset=translate(70+110*(op==='data_insertatlist'?1-i:visual.indexOf(spec)),0)
   if(typeof v==='string'){g.append(block(v,offset));return}
   if(v[0]===12||v[0]===13){
    const child=el('g',{'data-shapes':'reporter round','data-category':'Data',...offset})
    child.append(el('path',{fill:v[0]===12?'#FF8C1A':'#FF661A'}),text(v[1]))
    g.append(child);return
   }
   if(key==='CONDITION'||/^operator_(and|or|not)$/.test(op)){
    const condition=el('g',{'data-shapes':'reporter boolean','data-category':'operators',...offset})
    for(const n of [Number(v[1]),1]){
     const child=el('g',{'data-shapes':'argument round','data-argument-type':'text'})
     child.append(text(n));condition.append(child)
    }
    condition.append(text('='));g.append(condition);return
   }
   const child=el('g',{'data-shapes':'argument round','data-argument-type':kinds[kind],...offset})
   child.append(kind==='c'?el('path',{fill:v[1]}):text(kind==='d'?dropdown(op,key,v[1]):v[1]))
   g.append(child)
  })
  for(const t of captions(b,local(es,english)))g.append(
   op==='control_if_else'&&['si no','else'].includes(t)?el('text',translate(8,88),t):text(t))
  // Model creating the list reporter first, then replacing its default socket.
  if(!en&&['data_itemoflist','data_itemnumoflist'].includes(op)&&typeof b.inputs[op==='data_itemoflist'?'INDEX':'ITEM'][1]==='string'){
   const arg=[...g.children].find(c=>c.matches('g[data-shapes]'))
   const socket=el('g',{'data-shapes':'argument round','data-argument-type':op==='data_itemoflist'?'text number':'text'})
   if(doc)arg.replaceWith(socket)
   else g.children[g.children.indexOf(arg)]=socket
   api.rememberListSocket(g)
   if(doc)socket.replaceWith(arg)
   else g.children[g.children.indexOf(socket)]=arg
  }
  const pattern=b.fields?.ledRing?.[0]??b.fields?.facePanel?.[0]
  if(pattern)Array.from(pattern,(v,i)=>g.append(el('rect',{dataindex:i,fill:colors[v]})))
  for(const [i,key] of ['SUBSTACK','SUBSTACK2'].entries()){
   if(b.inputs?.[key]&&(i===0||op==='control_if_else'))g.append(block(b.inputs[key][1],translate(18,40+80*i)))
  }
  if(b.next)g.append(block(b.next,translate(0,240)))
  api.onFixture?.(op)
  return g
 }
 function parse(id,reader){
  const g=block(id)
  if(!doc)return reader(g)
  const svg=el('svg',{style:'position:fixed;top:0;left:0;visibility:hidden;pointer-events:none'})
  svg.append(g)
  doc.body.append(svg)
  try{return reader(g)}finally{svg.remove()}
 }
 const programs=new Map()
 function load(){
  if(programs.size)return
  for(const [id,b] of Object.entries(blocks)){
   if(!b.topLevel)continue
   parse(id,g=>{
    const name=api.visualEvent(g)
    if(!name)throw Error('Unrecognized hat '+b.opcode)
    if(!programs.has(name))programs.set(name,[])
    const row=api.read(g).slice(1)
    programs.get(name).push({row,opcode:b.opcode})
   })
  }
 }
 return {
  expression:id=>parse(id,api.expression),
  events(){load();return [...programs.keys()]},
  program(name){
   load()
   const hits=programs.get(name.trim().toLowerCase())
   if(!hits)throw Error('Evento ausente '+name)
   for(const h of hits)api.labTrace?.hit(h.opcode)
   return hits.length===1?hits[0].row:[{parallel:hits.map(h=>h.row)}]
  }
 }
}
if(typeof module!=='undefined')module.exports=visualFixture
