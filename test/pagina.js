;(async()=>{
 const $=s=>document.querySelector(s),result=$('#result'),details=$('#details')
 const json=async name=>(await fetch(name)).json()
 const {scripts,version,fixtures}=await json('ensayo.json')
 // Minimal Chrome facade for the local test page only.
 const rt={getURL:name=>new URL(name,location.href).href,getManifest:()=>({version}),onMessage:{addListener(){}}}
 if(!window.chrome)window.chrome={}
 window.chrome.runtime=rt
 const probe=audioProbe()
 window.AudioContext=probe.AudioContext
 for(const file of scripts)await new Promise((ok,fail)=>{
   const s=document.createElement('script')
   s.onload=ok;s.onerror=()=>fail(Error(file));s.src=file;document.body.append(s)
 })
 const api=window.lab
 const check=(v,m)=>{if(!v)throw Error(m)}
 const cat=await json('catalogo.json')
 const {results,errors,total}=await comprobar({...api,audioProbe:probe,compileGraph},cat)
 const ok=Object.values(results).filter(x=>x==='ok').length
 const emit=t=>details.textContent+=t+'\n'
 emit(ok+' casos correctos de '+Object.keys(results).length+' probados · '+total+' bloques inventariados')
 let passed=0,all=0
 for(const [idx,name] of fixtures.entries()){
   try{
    const targets=await loadProject(await (await fetch('proyecto-'+idx)).blob())
    for(const {graph} of targets){
     check(graph.events().length,name+' sin eventos')
     check(!graph.unsupportedEvents().length,name+' con eventos sin reconocer')
     for(const event of graph.events()){
      all++
      let count=0,last,sequence=[]
      await api.interpret(graph.program(event),s=>{
        last=s
        if(s.label&&sequence.at(-1)!==s.label.text)sequence.push(s.label.text)
      },async()=>{},()=>{if(++count>15000)throw Error('Límite');return true},k=>graph.program(k))
      check(last,name+' sin fotogramas')
      if(/^Ariketa_[^_]+\.mblock$/i.test(name)&&event==='secuencia 3')check(sequence.join(',')==='5,4,3,2,1,0,1,2,3,4,5,6','Cuenta atrás '+sequence)
      if(name==='Praktika_2.2_34.mblock'&&event==='secuencia 1')check([...last.labels.values()].map(l=>l.text).sort().join(',')==='3,4','Fallo al juntar las etiquetas')
      passed++
     }
    }
   }catch(e){errors.push(name+' '+e.message)}
 }
 emit(passed+' de '+all+' secuencias · '+fixtures.length+' archivos')
 const node=s=>api.root.querySelector(s)
 const ui=async(name,test)=>{try{await test();emit('✓ '+name)}catch(e){errors.push(name+' '+e.message)}}
 const delay=ms=>new Promise(r=>setTimeout(r,ms))
 const canvas=node('canvas'),ctx=canvas.getContext('2d')
 const ink=()=>ctx.getImageData(0,0,640,512).data.some(x=>x!==0)
 const clickHat=()=>{
   const target=$('svg rect'),r=target.getBoundingClientRect()
   for(const name of ['pointerdown','pointerup'])target.dispatchEvent(new PointerEvent(name,{clientX:r.x+6,clientY:r.y+6,pointerId:1,button:0,bubbles:true}))
 }
 await ui('Clic en al recibir + repite + etiqueta grande',async()=>{
   clickHat();await delay(60)
   check(!api.warning.textContent,api.warning.textContent)
   check(ink()&&ctx.font.includes('24px'),'Pantalla vacía o tamaño incorrecto')
 })
 await ui('Color de pincel, LED y texto en el lienzo',async()=>{
   await api.run('demo',()=>[{fields:['color de pincel'],inputs:[208,2,27]},{fields:['','','','','encendido en Ro:'],inputs:['todos',10,20,30],native:true},{fields:['','grande','centrado en la pantalla'],inputs:['5']}])
   check(ink()&&ctx.fillStyle==='#d0021b','Pincel')
   check(getComputedStyle(node('i')).backgroundColor==='rgb(10, 20, 30)','LED')
 })
 await ui('Selector SVG y operador español dentro de una etiqueta',async()=>{
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
   svg.innerHTML='<g data-shapes="stack"><text>color de pincel</text><g data-argument-type="colour" data-shapes="argument round"><path fill="#123456"/></g><g data-shapes="stack"><text>muestra etiqueta</text><text>1</text><text>centrado en la pantalla</text><g data-shapes="reporter round"><text>une</text><g data-shapes="argument round" data-argument-type="text"><text>mBot2</text></g><text>y</text><g data-shapes="argument round" data-argument-type="text"><text>Simulator</text></g></g><g data-shapes="argument round" data-argument-type="dropdown"><text>grande</text></g></g></g>'
   document.body.append(svg)
   try{
     let last
     await api.interpret(api.read(svg.firstElementChild),s=>{api.paint(s);last=s},async()=>{},()=>true)
     check(last.label.text==='mBot2Simulator'&&last.label.size===24&&ctx.fillStyle==='#123456','Lectura de bloques SVG')
   }finally{svg.remove()}
 })
 await ui('Data real en texto, X e Y y primera vuelta del bucle',async()=>{
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
   const variable=(x,n)=>'<g data-category="Data" data-shapes="reporter round" transform="translate('+x+',8)"><g><text>'+n+'</text></g></g>'
   svg.innerHTML='<g data-shapes="c-block c-1"><text>repite</text><g data-argument-type="text number" data-shapes="argument round"><text>1</text></g><g data-shapes="stack" transform="translate(16, 48)"><text>muestra etiqueta</text><text>1</text><text>en X:</text><text>, Y:</text><g data-shapes="argument round" data-argument-type="dropdown" transform="translate(610,8)"><text>grande</text></g>'+variable(499,'y')+variable(198,'n')+variable(420,'x')+'</g></g>'
   document.body.append(svg)
   try{
     const set=(key,v)=>({fields:['','fija',key,'a'],inputs:[v]})
     const states=[]
     await api.interpret([set('n',5),set('x',40),set('y',32),...api.read(svg.firstElementChild)],s=>states.push(s.label),async()=>{},()=>true)
     const first=states[0]
     check(first?.text===5&&first.x===40&&first.y===32&&first.size===24,'Variable incorrecta')
   }finally{svg.remove()}
 })
 const E=await json('ejemplos.json')
 const scripted=async(...seq)=>{
   const blocks={h:{opcode:'event_whenflagclicked',topLevel:true,next:'0'}}
   seq.forEach((v,i)=>blocks[i]={...v,next:i<seq.length-1?String(i+1):null})
   const graph=compileGraph(blocks)
   await api.run('@inicio',n=>graph.program(n))
   check(api.warning.hidden,api.warning.textContent)
 }
 await ui('Gráficos, tabla, rotación y borrado en el lienzo',async()=>{
   for(const b of [E.display_line_chart_add_data,E.display_bar_chart_add_data,E.display_table_add_data_at_row_column_2]){
    await scripted(E.display_rotate_to_2,b)
    check(ink(),'Falta gráfico '+b.opcode)
    await scripted(b,{opcode:'cyberpi.cyberpi_display_clear'})
    check(!ink(),'No se borró '+b.opcode)
   }
 })
 await ui('Visibilidad del monitor de variable y de la lista',async()=>{
   const op=(id,k)=>({opcode:'data_'+id,fields:{[k]:['n']}})
   await scripted(op('showvariable','VARIABLE'),op('showlist','LIST'))
   check(node('aside').textContent==='n = 0\nn = ','Falta el monitor')
   await scripted(op('showvariable','VARIABLE'),op('hidevariable','VARIABLE'))
   check(!node('aside').textContent,'El monitor no se ocultó')
 })
 await ui('Lecturas del panel, servos y 60 LED de extensión',async()=>{
  api.button.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))
  try{
   node('details').open=true
   await scripted(E.servo_set_angle,E.led_on_with_color)
   check(node('[data-ports]').textContent.includes('90°'),'Servo sin reflejo visual')
   check(api.root.querySelectorAll('[data-ports] b').length===60,'Faltan tiras')
   check(getComputedStyle(node('[data-ports] b')).backgroundColor==='rgb(239, 22, 37)','Selector de extensión')
   const sensor=node('[data-sensor="distancia"]')
   sensor.value=301;sensor.dispatchEvent(new Event('input'))
   check(api.sensors.distancia===301,'Sensor bloqueado')
   sensor.value=100;sensor.dispatchEvent(new Event('input'))
  }finally{node('dialog')?.remove()}
 })
 await ui('Mando, tecla y umbral del sensor por el puente Blockly',async()=>{
  await scripted(E.led_off)
  const blocks={}
  for(const [i,id] of ['when_direction_key_press','event_whenkeypressed','when_sensor_value_bigger_or_smaller_than'].entries()){
   blocks['h'+i]={...E[id],topLevel:true,next:'a'+i}
   blocks['a'+i]=[E.show_led,E.display_bar_chart_add_data,E.led_on_with_color][i]
  }
  const reply=()=>document.dispatchEvent(new CustomEvent('mbot2-simulator:reply',{detail:JSON.stringify({blocks})}))
  document.addEventListener('mbot2-simulator:read',reply)
  try{
   api.button.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))
   const dir=node('[data-sensor="direction"]')
   dir.value='up';dir.dispatchEvent(new Event('change'));await delay(30)
   check(getComputedStyle(node('i')).backgroundColor==='rgb(208, 2, 27)','Evento de mando')
   document.body.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true}));await delay(30)
   check(ink(),'Tecla espacio')
   const sensor=node('[data-sensor="luz"]')
   sensor.value=60;sensor.dispatchEvent(new Event('input'));await delay(30)
   check(getComputedStyle(node('[data-ports] b')).backgroundColor==='rgb(239, 22, 37)','Evento de luz')
  }finally{document.removeEventListener('mbot2-simulator:read',reply);node('dialog')?.remove();api.sensors.luz=50;api.sensors.direction=''}
 })
 await ui('Lectura visual sin Blockly de un programa recién creado',async()=>{
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
   function block(words,args=[],shape='stack'){
     const group=document.createElementNS(svg.namespaceURI,'g')
     group.setAttribute('data-shapes',shape)
     for(const w of words){
       const text=document.createElementNS(svg.namespaceURI,'text')
       text.textContent=w;group.append(text)
     }
     for(const v of args){
       const child=block([v],[],'argument round')
       child.setAttribute('data-argument-type','text')
       group.append(child)
     }
     return group
   }
   document.body.append(svg)
   try{
    const hat=block(['cuando el mando de juego','pulsado','↑'],[],'hat')
    const group=document.createElementNS(svg.namespaceURI,'g')
    group.classList.add('blocklyBlockCanvas');svg.append(group);group.append(hat)
    const servo=block(['pon el servo','en ángulo','°'],['todos','90'])
    const add=block(['suma','° al ángulo del servo'],['15','(1) S1'])
    const graph=block(['gráfico de barras, añadir datos'],[50])
    const panel=block(['muestra'])
    for(const [i,color] of ['#d0021b','#f5a623','#f8e71c','#7ed321','#50e3c2'].entries()){
      const led=document.createElementNS(svg.namespaceURI,'rect')
      led.setAttribute('dataindex',i);led.setAttribute('fill',color);panel.append(led)
    }
    hat.append(servo);servo.append(add);add.append(graph);graph.append(panel)
    const value=block(['ángulo del servo','(°)'],['(1) S1'],'reporter round')
    panel.append(block(['escribe']));panel.lastElementChild.append(value)
    await api.run('@mando up')
    check(api.warning.hidden,api.warning.textContent)
    check(ink()&&getComputedStyle(node('i')).backgroundColor==='rgb(208, 2, 27)','Sin pantalla o LED')
    let end
    await api.interpret(api.read(servo),s=>end=s,async()=>{},()=>true)
    check(end.hw.servo[0]===105&&end.labels.get('@print0').text==='105','Valor del servo')
   }finally{svg.remove()}
 })
 await ui('Error, miniatura y restauración',async()=>{
   await api.run('demo',()=>[{fields:['desconocido']}])
   check(api.warning.offsetWidth>0,'Sin error visible')
   api.button.click();await delay(300)
   check(!api.warning.offsetWidth&&!node('i').offsetWidth,'LED o aviso visibles')
   check(getComputedStyle(node('figure'),'::after').outlineColor==='rgb(255, 137, 46)','Sin borde')
   api.button.click();await delay(300)
   check(api.warning.offsetWidth>0,'No se recuperó el aviso')
 })
 await ui('Arrastre hasta las cuatro esquinas en ambos tamaños',async()=>{
   const b=api.button,body=node('figure'),vw=document.documentElement.clientWidth,vh=document.documentElement.clientHeight
   // Synthetic events have no real pointer to capture. Exercise the original geometry and handlers.
   b.setPointerCapture=()=>{}
   try{
     for(const folded of [false,true]){
       if(folded){b.click();await delay(280)}
       for(const x of [1,vw-1])for(const y of [1,vh-1]){
         const r=body.getBoundingClientRect()
         const event=(clientX,clientY)=>({clientX,clientY,pointerId:1,button:0})
         b.onpointerdown(event(r.x+r.width/2,r.y+r.height/2))
         b.onpointermove(event(x,y));b.onpointerup()
         await delay(60)
         const d=body.getBoundingClientRect(),edgeX=d.width/270,edgeY=d.height*28/270
         check(Math.abs((x===1?d.left:vw-d.right)+edgeX)<2,'Margen X')
         check(Math.abs((y===1?d.top:vh-d.bottom)+edgeY)<2,'Margen Y')
       }
     }
     b.click();await delay(280)
   }finally{delete b.setPointerCapture}
 })
 await ui('Evento no reconocido y cancelación de un programa',async()=>{
   const header=$('svg text'),saved=header.textContent
   header.textContent='cuando ocurra algo';clickHat()
   header.textContent=saved
   check(!api.warning.hidden&&api.warning.textContent.includes('Evento no admitido'),'Falta aviso')
   const task=api.run('infinito',()=>[{fields:['para siempre'],body:[]}])
   api.stop()
   await task
   check(api.warning.hidden,'Aviso tras detener')
 })
 api.stop()
 clickHat();await delay(50)
 emit('Cobertura por categoría')
 for(const [name,items] of Object.entries(cat)){
   const list=items.split(' ').filter(Boolean)
   emit(name+' · '+list.filter(x=>results[x]==='ok').length+'/'+list.length)
 }
 for(const err of errors)emit('× '+err)
 result.textContent='mBot2 Simulator '+version+' · '+(errors.length?errors.length+' fallos':'Pruebas completadas')
})().catch(e=>{document.querySelector('#result').textContent='Error en el laboratorio '+e.message;document.querySelector('#details').textContent+=e.stack})
