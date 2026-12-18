;(async()=>{
 const $=s=>document.querySelector(s),result=$('#result'),details=$('#details')
 const json=async name=>(await fetch(name)).json()
 const {scripts,version,fixtures}=await json('suite.json')
 // Minimal Chrome facade for the local test page only.
 const rt={getURL:name=>new URL(name,location.href).href,getManifest:()=>({version}),onMessage:{addListener(){}}}
 if(!window.chrome)window.chrome={}
 window.chrome.runtime=rt
 const probe=audioProbe()
 window.AudioContext=probe.AudioContext
 Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[],cancel(){}}})
 for(const file of scripts)await new Promise((ok,fail)=>{
   const s=document.createElement('script')
   s.onload=ok;s.onerror=()=>fail(Error(file));s.src=file;document.body.append(s)
 })
 const api=window.lab
 const check=(v,m)=>{if(!v)throw Error(m)}
 const cat=await json('catalog.json')
 const {results,errors,total}=await checkCases({...api,audioProbe:probe,compileGraph},cat)
 const ok=Object.values(results).filter(x=>x==='ok').length
 const emit=t=>details.textContent+=t+'\n'
 emit(ok+' passed out of '+Object.keys(results).length+' tested · '+total+' catalogued blocks')
 let passed=0,all=0
 for(const [idx,name] of fixtures.entries()){
   try{
    const targets=await loadProject(await (await fetch('proyecto-'+idx)).blob())
    for(const {graph} of targets){
     check(graph.events().length,name+' without events')
     check(!graph.unsupportedEvents().length,name+' has unrecognized events')
     for(const event of graph.events()){
      all++
      let count=0,last,sequence=[]
      await api.interpret(graph.program(event),s=>{
        last=s
        if(s.label&&sequence.at(-1)!==s.label.text)sequence.push(s.label.text)
      },async()=>{},()=>{if(++count>15000)throw Error('Límite');return true},k=>graph.program(k))
      check(last,name+' has no frames')
      if(/^Ariketa_[^_]+\.mblock$/i.test(name)&&event==='secuencia 3')check(sequence.join(',')==='5,4,3,2,1,0,1,2,3,4,5,6','Countdown '+sequence)
      if(name==='Praktika_2.2_34.mblock'&&event==='secuencia 1')check([...last.labels.values()].map(l=>l.text).sort().join(',')==='3,4','Labels did not meet')
      if(name==='mBot2-Chrome-loop.mblock')check(last.label?.text==='makeblock','Wrong loop label')
      if(name==='mBot2-Chrome-11.mblock'&&event==='@inicio')check(last.io.utterance.text==='hello world','Wrong utterance')
      passed++
     }
    }
   }catch(e){errors.push(name+' '+e.message)}
 }
 emit(passed+' of '+all+' sequences · '+fixtures.length+' files')
 try{
  emit(await checkCombinations({...api,compileGraph,schoolDevice},await json('examples.json'),visualFixture,document))
 }catch(e){errors.push('Combinations '+e.message)}
 try{
  emit(await visualCases({...api,audioProbe:probe},cat,checkCases,visualFixture,document))
 }catch(e){errors.push(e.message)}
 try{
  emit(await generatedCases({...api,compileGraph,audioProbe:probe},visualFixture,document,{examples:{...await json('examples.json'),...await json('services.json')},cat}))
 }catch(e){errors.push(e.message)}
 const node=s=>api.root.querySelector(s)
 const ui=async(name,test)=>{try{await test();emit('✓ '+name)}catch(e){errors.push(name+' '+e.message)}}
 const delay=ms=>new Promise(r=>setTimeout(r,ms))
 const canvas=node('canvas'),ctx=canvas.getContext('2d')
 const ink=()=>ctx.getImageData(0,0,640,512).data.some(x=>x!==0)
 const clickHat=()=>{
   const target=$('svg rect'),r=target.getBoundingClientRect()
   for(const name of ['pointerdown','pointerup'])target.dispatchEvent(new PointerEvent(name,{clientX:r.x+6,clientY:r.y+6,pointerId:1,button:0,bubbles:true}))
 }
 await ui('Receive event, repeat and large label',async()=>{
   clickHat();await delay(60)
   check(!api.warning.textContent,api.warning.textContent)
   check(ink()&&ctx.font.includes('24px'),'Pantalla vacía o tamaño incorrecto')
 })
 await ui('Pen, LED and label colors',async()=>{
   await api.run('demo',()=>[{fields:['color de pincel'],inputs:[208,2,27]},{fields:['','','','','encendido en Ro:'],inputs:['todos',10,20,30],native:true},{fields:['','grande','centrado en la pantalla'],inputs:['5']}])
   check(ink()&&ctx.fillStyle==='#d0021b','Pincel')
   check(getComputedStyle(node('i')).backgroundColor==='rgb(10, 20, 30)','LED')
 })
 await ui('English editor, receive, repeat, label and literal text',async()=>{
   const saved=[...document.querySelectorAll('svg text,body>button')].map(el=>[el,el.textContent])
   const en=new Map([['En vivo','Upload Live'],['al recibir','when I receive'],['repite','repeat'],['muestra etiqueta','show label'],['centrado en la pantalla','center of screen'],['grande','big'],['5','print']])
   try{
    for(const [el,w] of saved)if(en.has(w))el.textContent=en.get(w)
    check(api.device(),'Live mode switch')
    const hat=$('svg [data-shapes=hat]')
    check(api.words(hat).join(' ')==='al recibir prueba','Event')
    const rows=api.read(hat).slice(1)
    let last
    await api.interpret(rows,s=>last=s,async()=>{},()=>true)
    check(last.label.text==='print'&&last.label.size===24&&last.label.center,'Label in loop')
    clickHat();await delay(60)
    check(api.warning.hidden&&ink(),'Clicking the English event')
   }finally{for(const [el,w] of saved)el.textContent=w}
 })
 await ui('Spanish list inputs before and after nesting a variable',async()=>{
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.style.visibility='hidden'
  document.body.append(svg)
  try{
   for(const [type,action] of [['text','itemnumoflist'],['text number','itemoflist']]){
    svg.innerHTML='<g data-shapes="reporter round" data-category="Data"><g data-shapes="argument round" data-argument-type="'+type+'"><text>1</text></g><text>elemento</text><text>de</text><text>puntos</text></g>'
    await Promise.resolve()
    const g=svg.firstElementChild
    g.firstElementChild.outerHTML='<g data-shapes="reporter round" data-category="Data"><path fill="#FF8C1A"/><text>n</text></g>'
    await Promise.resolve()
    const value=api.expression(g)
    check(value.action===action&&value.values[0].variable==='n','Wrong list socket '+type)
    let warned=false
    try{api.expression(g.cloneNode(true))}catch(e){warned=/ambigua/.test(e.message)}
    check(warned,'A cold Spanish import must not guess the socket type')
   }
  }finally{svg.remove()}
 })
 await ui('English palette and field order',async()=>{
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  document.body.append(svg)
  function block(caption,values=[],shape='stack',category=''){
   const el=document.createElementNS(svg.namespaceURI,'g')
   el.setAttribute('data-shapes',shape)
   el.setAttribute('data-category',category)
   for(const [i,v] of values.entries()){
    const arg=document.createElementNS(svg.namespaceURI,'g')
    // Give each field its own position like mBlock, even when text widths differ.
    arg.setAttribute('transform','translate('+(i*100)+',0)')
    arg.setAttribute('data-shapes','argument round')
    arg.setAttribute('data-argument-type',Array.isArray(v)?'dropdown':'text')
    const label=document.createElementNS(svg.namespaceURI,'text')
    label.textContent=Array.isArray(v)?v[0]:v
    arg.append(label);el.append(arg)
   }
   for(const w of caption.split('|')){
    const text=document.createElementNS(svg.namespaceURI,'text')
    text.textContent=w;el.append(text)
   }
   svg.append(el)
   return el
  }
  const cmd=(c,v,k)=>api.read(block(c,v,'stack',k))[0]
  const expr=(c,v)=>api.expression(block(c,v,'reporter round'))
  try{
   for(const [name,px] of [['small',12],['middle',16],['en el centro',16],['big',24],['super\u00a0big',32],['muy\u00a0grande',32]]){
    let printed
    await api.interpret([cmd('set print size to',[[name]]),cmd('print',['5'])],s=>printed=s,async()=>{},()=>true)
    check(printed.labels.get('@print0')?.size===px,'Print size '+name)
    const labels=[
     cmd('show label|1|at|center of screen|by|pixel',['5',[name]]),
     cmd('show label|1|at x:|y|by|pixel',['5','40','56',[name]])
    ]
    for(const [index,row] of labels.entries()){
     let last
     await api.interpret([row],s=>last=s,async()=>{},()=>true)
     check(last.label.text==='5'&&last.label.size===px&&last.label.x===(index?40:80)&&last.label.y===(index?56:64),'Label size '+name)
    }
   }
   const voice=cmd('speak',[['English'],'wait'])
   check(voice.params.string_1==='wait'&&voice.params.language==='English','Voice order')
   const servo=cmd('increase servo|angle by|°',[['S1'],'30'])
   check(servo.params.angle==='30'&&servo.params.fieldMenu_1==='S1','Servo order')
   const strip=cmd('LED strip|LED|displays R:|G:|B:',[['S2'],['3'],'1','2','3'])
   check(strip.params.fieldMenu_1==='S2'&&strip.params.fieldMenu_2==='3','Strip order')
   const hat=block('when receiving user cloud broadcast',['repeat'],'hat')
   check(serviceHat(api.words(hat))==='@nube repeat','English cloud message')
   check(schoolHat(api.words(block('when|space|key pressed',[],'hat')))==='@tecla space','English key')
   check(expr('button|B|pressed?').sensor==='B'&&expr('timer(s)').sensor==='tiempo','Sensing')
   const rows=[cmd('set|wait|to',['4'],'data'),cmd('change|wait|by',['1'],'data'),cmd('add|to|values',['repeat'],'data'),
    cmd('set volume to|%',['64']),cmd('set brightness to|%',['33']),cmd('LED|displays R|G|B',[['all'],'27','51','99']),
    cmd('broadcast message|with value|on LAN',['print','42']),cmd('send user cloud broadcast|with value',['wait','17'])]
   const values=[['join',['Hello',' World'],'Hello World'],['location|highest temperature (℉)',[],'71.6'],
    ['location|lowest temperature (℃)',[],'10'],['location|sunset|hour',[],'18'],['air quality|location|PM10',[],'15'],
    ['translate|into',['hello','Chinese'],'你好'],['LAN broadcast|value received',['print'],'42'],
    ['user cloud broadcast|value received',['wait'],'17'],['volume(%)',[],'64']]
   for(const [caption,inputs,want] of values){
    const print=cmd('print',['test'])
    print.inputs=[expr(caption,inputs)]
    let last
    await api.interpret([...rows,print],s=>last=s,async()=>{},()=>true,()=>[])
    check(last.vars.wait===5&&last.lists.values[0]==='repeat','Names and literals')
    check(last.light===33&&last.led.every(c=>c?.join(',')==='27,51,99'),'LED')
    check(last.labels.get('@print0')?.text===want,caption+' expected '+want+' got '+last.labels.get('@print0')?.text)
   }
  }finally{svg.remove()}
 })
 await ui('SVG color picker and Spanish operator in a label',async()=>{
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
   svg.innerHTML='<g data-shapes="stack"><text>color de pincel</text><g data-argument-type="colour" data-shapes="argument round"><path fill="#123456"/></g><g data-shapes="stack"><text>muestra etiqueta</text><text>1</text><text>centrado en la pantalla</text><g data-shapes="reporter round"><text>une</text><g data-shapes="argument round" data-argument-type="text"><text>mBot2</text></g><text>y</text><g data-shapes="argument round" data-argument-type="text"><text>Simulator</text></g></g><g data-shapes="argument round" data-argument-type="dropdown"><text>grande</text></g></g></g>'
   document.body.append(svg)
   try{
     let last
     await api.interpret(api.read(svg.firstElementChild),s=>{api.paint(s);last=s},async()=>{},()=>true)
     check(last.label.text==='mBot2Simulator'&&last.label.size===24&&ctx.fillStyle==='#123456','Lectura de bloques SVG')
   }finally{svg.remove()}
 })
 await ui('Variables for text and coordinates on the first iteration',async()=>{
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
 const E=await json('examples.json')
 const scripted=async(...seq)=>{
   const blocks={h:{opcode:'event_whenflagclicked',topLevel:true,next:'0'}}
   seq.forEach((v,i)=>blocks[i]={...v,next:i<seq.length-1?String(i+1):null})
   const graph=compileGraph(blocks)
   await api.run('@inicio',n=>graph.program(n))
   check(api.warning.hidden,api.warning.textContent)
 }
 await ui('Canvas charts, tables, rotation and clearing',async()=>{
   for(const b of [E.display_line_chart_add_data,E.display_bar_chart_add_data,E.display_table_add_data_at_row_column_2]){
    await scripted(E.display_rotate_to_2,b)
    check(ink(),'Falta gráfico '+b.opcode)
    await scripted(b,{opcode:'cyberpi.cyberpi_display_clear'})
    check(!ink(),'No se borró '+b.opcode)
   }
 })
 await ui('Variable and list monitors',async()=>{
   const op=(id,k)=>({opcode:'data_'+id,fields:{[k]:['n']}})
   await scripted(op('showvariable','VARIABLE'),op('showlist','LIST'))
   check(node('aside').textContent==='n = 0\nn = ','Falta el monitor')
   await scripted(op('showvariable','VARIABLE'),op('hidevariable','VARIABLE'))
   check(!node('aside').textContent,'El monitor no se ocultó')
 })
 await ui('Panel readings, servos and 60 extension LEDs',async()=>{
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
 await ui('Joystick, key and sensor threshold via Blockly',async()=>{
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
 await ui('Fresh program read directly from the editor',async()=>{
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
 await ui('SVG audio and UTC time without Blockly',async()=>{
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
   svg.innerHTML='<g data-shapes="stack"><text>pon el volumen a</text><text>%</text><g data-argument-type="text number" data-shapes="argument round"><text>75</text></g><g data-shapes="stack"><text>toca nota</text><text>durante</text><text>tiempos</text><g data-argument-type="text note" data-shapes="argument round"><text>69</text></g><g data-argument-type="text number" data-shapes="argument round"><text>1</text></g></g></g><g data-shapes="reporter round"><text>obtener</text><text>año</text><text>de</text><text>(0) UTC</text></g>'
   document.body.append(svg)
   try{
    let last
    await api.interpret(api.read(svg.firstElementChild),s=>last=s,async()=>{},()=>true)
    check(last.io.volume===75&&last.io.sound.score[0][1]===440,'Nota o volumen incorrecto')
    const clock=api.expression(svg.lastElementChild)
    check(clock.device==='BLOCK_1610527804319'&&serviceTime(clock.params.fieldMenu_1,0).year===1970,'Reloj del editor')
   }finally{svg.remove()}
 })
 await ui('11 AI and IoT blocks from the Spanish Chrome palette',async()=>{
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
   document.body.append(svg)
   function block(words,values=[],shape='stack'){
     const el=document.createElementNS(svg.namespaceURI,'g')
     el.setAttribute('data-shapes',shape)
     for(const v of values){
      const arg=block([v],[],'argument round')
      arg.setAttribute('data-argument-type','text')
      el.append(arg)
     }
     for(const w of words){
       const text=document.createElementNS(svg.namespaceURI,'text')
       text.textContent=w.replaceAll(' ','\u00a0');el.append(text)
     }
     svg.append(el)
     return el
   }
   const cmd=(w,v)=>api.read(block(w,v))[0]
   const read=(w,v)=>api.expression(block(w,v,'reporter round'))
   const saved=api.sensors.transcript
   try{
    api.sensors.transcript='hola'
    const rows=[cmd(['di','en'],['hello world','automático']),cmd(['reconoce','seg'],['(1) Chino','3']),
      cmd(['envía mensaje','a la nube de usuario'],['message']),
      cmd(['envía mensaje','a la nube de usuario con valor'],['message','1'])]
    const event=block(['al recibir mensaje','de la nube de usuario'],['message'],'hat')
    check(serviceHat([...event.querySelectorAll('text')].map(e=>e.textContent.replaceAll('\u00a0',' ')))==='@nube message','Cloud receiver')
    const values=[
     [read(['resultado del reconocimiento de voz']),'hola'],
     [read(['traducir','a'],['hello','Chino']),'你好'],
     [read(['valor del mensaje','recibido de la nube de usuario'],['message']),'1'],
     [read(['temperatura más alta (°C)','ubicación']),'22'],
     [read(['calidad del aire','ubicación','en','Calidad del aire']),'45'],
     [read(['salida','del sol','ubicación','hora']),'7'],
     [read(['puesta','del sol','ubicación','minuto']),'0'],
     [read(['temperatura más baja (°C)','ubicación']),'10'],
     [read(['temperatura más alta (°F)','ubicación']),'71.6'],
     [read(['temperatura más baja (°F)','ubicación']),'50'],
     [read(['tiempo atmosférico','ubicación']),'soleado'],
     [read(['humedad','ubicación']),'50'],
     ...['PM2.5','PM10','CO','SO₂','NO₂'].map((m,i)=>[read(['calidad del aire','ubicación','en',m]),['10','15','0','0','0'][i]])
    ]
    let last
    for(const [expr,want] of values){
     const print=cmd(['escribe'],['x'])
     print.inputs=[expr]
     await api.interpret([...rows,print],s=>last=s,async()=>{},()=>true,()=>[])
     check(last.io.utterance.text==='hello world','Voice text')
     check(String(last.labels.get('@print0')?.text)===want,expr.device+' expected '+want+' got '+last.labels.get('@print0')?.text)
    }
   }finally{api.sensors.transcript=saved;svg.remove()}
 })
 await ui('Voice, time and LAN controls',async()=>{
   api.button.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))
   try{
    for(const k of ['co','so2','no2']){
     const input=node('[data-service="'+k+'"]')
     const previous=api.sensors[k]
     input.value='8';input.dispatchEvent(new Event('input'))
     check(api.sensors[k]===8,'Missing gas input '+k)
     if(previous===undefined)delete api.sensors[k];else api.sensors[k]=previous
    }
    const el=node('[data-service="transcript"]')
    el.value='derecha';el.dispatchEvent(new Event('input'))
    const emit={opcode:'cyberpi.cyberpi_set_wifi_broadcast_with_value',inputs:{message:[1,[10,'Inicio']],value:[1,[10,7]]}}
    await scripted({opcode:'cyberpi.cyberpi_speech_recognition_with_time_3',inputs:{number_2:[1,[4,0]]}},emit)
    const out=node('[data-services]').textContent
    check(out.includes('derecha')&&out.includes('inicio 7'),'No se recibieron los datos del panel')
   }finally{node('dialog')?.remove();delete api.sensors.transcript}
 })
 await ui('Stop during a long wait without late frames',async()=>{
  const playing=api.run('@inicio',()=>[{fields:['espera'],inputs:[60]},{fields:['','grande','centrado en la pantalla'],inputs:['incorrecto']}])
  await delay(10);api.stop()
  const ended=await Promise.race([playing.then(()=>true),delay(300).then(()=>false)])
  check(ended&&!ink(),'No se canceló la espera')
 })
 await ui('Offline audio rendering for 47 effects and 9 instruments',async()=>{
   const all=[...effectBank.map(([key,label])=>[effectScore(key,1),effectScore(label,1)]),...drumBank.map(([key,label])=>[drumScore(key,125),drumScore(label,125)])]
   const signatures=new Set()
   const render=async(score,volume,stop=false)=>{
    const ac=new OfflineAudioContext(1,16000,16000)
    const player=serviceMedia(()=>ac)
    player.play(score,volume)
    if(stop)player.stopSound()
    const samples=(await ac.startRendering()).getChannelData(0)
    return samples.reduce((max,v)=>Math.max(max,Math.abs(v)),0)
   }
   for(const [score,translated] of all){
    check(JSON.stringify(score)===JSON.stringify(translated),'Diferencia entre menú y archivo')
    signatures.add(JSON.stringify(score))
    const peak=await render(score,50)
    check(peak>.0005&&peak<1,'Silencio o saturación')
   }
   check(signatures.size===56,'Efectos duplicados')
   check(await render(all[0][0],0)===0,'Volumen cero')
   check(await render(all[0][0],50,true)===0,'El sonido no se detuvo')
 })
 await ui('Rapid restarts and final label',async()=>{
   const runs=[]
   for(let i=0;i<30;i++){
    runs.push(api.run('repetir',()=>[{fields:['espera'],inputs:[2]},{fields:['','grande','centrado en la pantalla'],inputs:[String(i)]}]))
   }
   await api.run('@inicio',()=>[{fields:['','grande','centrado en la pantalla'],inputs:['5']}])
   const snapshot=canvas.toDataURL()
   await Promise.all(runs)
   check(!node('.mini').offsetWidth&&node('img').offsetWidth>0,'Expanded icon')
   check(!api.warning.offsetWidth&&ink()&&canvas.toDataURL()===snapshot,'Un programa cancelado sustituyó a la etiqueta')
 })
 await ui('Isolated block with an unsupported successor',async()=>{
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
   svg.innerHTML='<g data-shapes="stack"><text>escribe</text><g data-argument-type="text" data-shapes="argument round"><text>5</text></g><g data-shapes="stack"><text>muestra etiqueta</text><text>en X:</text></g></g>'
   document.body.append(svg)
   try{
    const rows=api.read(svg.firstElementChild,true)
    check(rows.length===1,'Se ejecutaron otros blocks')
    await api.run('solo',()=>rows)
    check(ink()&&api.warning.hidden,'Falta la etiqueta independiente')
   }finally{svg.remove()}
 })
 await ui('Error, folded icon and restored warning',async()=>{
   await api.run('demo',()=>[{fields:['desconocido']}])
   check(api.warning.offsetWidth>0,'Missing error message')
   api.button.click();await delay(300)
   await node('.mini').decode()
   check(node('.mini').offsetWidth===api.button.offsetWidth&&!node('img').offsetWidth,'Folded icon')
   const rim=getComputedStyle(node('figure'),'::after')
   check(Math.abs(parseFloat(rim.height)-api.button.offsetWidth*145/270)<1,'Folded outline')
   check(!api.warning.offsetWidth&&!node('i').offsetWidth,'LED or warning still visible')
   check(getComputedStyle(node('figure'),'::after').outlineColor==='rgb(255, 137, 46)','Missing outline')
   api.button.click();await delay(300)
   check(api.warning.offsetWidth>0,'Warning was not restored')
 })
 await ui('Drag to all four corners at both sizes',async()=>{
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
 await ui('Live language switch with open panel, inputs and warning',async()=>{
   const menu=document.createElement('div')
   menu.dataset.menuId='leftMenu-FILE'
   menu.textContent='Archivo'
   document.body.append(menu)
   const lang=document.documentElement.lang
   document.documentElement.lang='zh'
   async function switchTo(text,expected){
    menu.textContent=text
    for(let i=0;i<35&&api.host.lang!==expected;i++)await delay(80)
    check(api.host.lang===expected,'Wrong panel language '+api.host.lang)
   }
   try{
    api.button.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))
    const box=node('dialog'),dir=node('[data-sensor="direction"]'),input=node('[data-service="transcript"]')
    check(box.textContent.includes('Sensores virtuales y puertos'),'Missing Spanish panel')
    node('details').open=true
    dir.value='left';dir.dispatchEvent(new Event('change'))
    input.value='Botón A';input.dispatchEvent(new Event('input'))
    await api.run('test',()=>{throw Error('Bloque no admitido: Prueba')})
    await switchTo('File','en')
    check(node('dialog')===box&&node('details').open,'Dialog reset')
    for(const text of ['Virtual sensors and ports','Button A','Audio, network and simulated data','Enable mic once','Turn off mic','Open .mblock file','Close']){
     check(box.textContent.includes(text),'Missing '+text)
    }
    check(api.warning.textContent==='Unsupported block: Prueba'&&api.button.title===api.warning.textContent,'English warning')
    check(dir.selectedOptions[0].textContent==='Left'&&dir.value==='left','Option value changed')
    check(input.value==='Botón A'&&api.sensors.transcript==='Botón A','Project data translated')
    check(api.button.getAttribute('aria-label')==='Collapse robot','English accessibility')
    await switchTo('Archivo','es')
    check(dir.selectedOptions[0].textContent==='Izquierda'&&dir.value==='left','Spanish option')
    check(api.warning.textContent==='Bloque no admitido: Prueba','Spanish warning')
    check(box.textContent.includes('Apagar micro')&&input.value==='Botón A','Spanish panel')
   }finally{
    api.stop();node('dialog')?.remove();menu.remove();document.documentElement.lang=lang
    api.sensors.direction='';delete api.sensors.transcript
   }
 })
 await ui('Unrecognized event and cancellation',async()=>{
   const header=$('svg text'),saved=header.textContent
   header.textContent='cuando ocurra algo';clickHat()
   header.textContent=saved
   check(!api.warning.hidden&&api.warning.textContent.includes('Evento no admitido'),'Missing Spanish warning')
   const task=api.run('infinito',()=>[{fields:['para siempre'],body:[]}])
   api.stop()
   await task
   check(api.warning.hidden,'Aviso tras detener')
 })
 api.stop()
 clickHat();await delay(50)
 emit('Coverage by category')
 for(const [name,items] of Object.entries(cat)){
   const list=items.split(' ').filter(Boolean)
   emit(name+' · '+list.filter(x=>results[x]==='ok').length+'/'+list.length)
 }
 for(const err of errors)emit('× '+err)
 result.textContent='mBot2 Simulator '+version+' · '+(errors.length?errors.length+' failures':'Tests complete')
})().catch(e=>{document.querySelector('#result').textContent='Test harness error '+e.message;document.querySelector('#details').textContent+=e.stack})
