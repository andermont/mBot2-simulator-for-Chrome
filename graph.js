// Convert Scratch 3 JSON or a live Blockly graph into AulaBot instructions.
function compileGraph(blocks){
 const get=id=>typeof id==='string'&&Object.hasOwn(blocks,id)?blocks[id]:null
 const field=(b,k)=>b.fields?.[k]?.[0]
 const first=b=>Object.values(b.fields||{})[0]?.[0]
 const ref=(b,k)=>b.inputs?.[k]?.[1]
 const clean=x=>String(x??'').replace(/^"|"$/g,'')
 const ops={add:'+',subtract:'-',multiply:'*',divide:'/',equals:'=',lt:'<',gt:'>',and:'y',or:'o',not:'no',mod:'mod',round:'redondear',join:'unir',random:'aleatorio'}
 let budget=10000
 function input(b,k,depth=0){
   if(depth>50||--budget<0)throw Error('Expresión demasiado larga')
   const v=ref(b,k)
   if(Array.isArray(v))return v[0]===12?{variable:v[1]}:v[1]
   const r=get(v)
   if(!r)return ''
   if(r.opcode==='data_variable')return {variable:field(r,'VARIABLE')}
   if(r.opcode==='sensing_answer')return {answer:true}
   if(r.opcode==='sensing_timer')return {sensor:'tiempo'}
   if(r.opcode.startsWith('operator_')){
     const op=ops[r.opcode.slice(9)]
     if(!op)throw Error(r.opcode)
     const keys=['NUM1','NUM2','OPERAND1','OPERAND2','OPERAND','STRING1','STRING2','FROM','TO','NUM'].filter(x=>Object.hasOwn(r.inputs,x))
     return {op,values:keys.map(key=>input(r,key,depth+1))}
   }
   if(r.shadow||/^(math_|text$|event_broadcast_menu)/.test(r.opcode))return clean(first(r))
   throw Error('Entrada sin traducir: '+r.opcode)
 }
 function sequence(id,depth=0,one=false){
   const list=[]
   while(id){
     if(depth>50||--budget<0)throw Error('Grafo inválido')
     const b=get(id)
     if(!b)throw Error('Falta un bloque')
     id=one?null:b.next
     if(b.disabled)continue
     const v=k=>input(b,k),sub=k=>sequence(ref(b,k),depth+1)
     const row=(fields,...inputs)=>list.push({fields,inputs,native:true,
       ...(b.opcode.includes('display_label_show_')?{labelId:String(field(b,'fieldMenu_1')??0),fontSize:Number(v('inputMenu_4'))||12}:{})})
     const name=field(b,'VARIABLE')
     const op=b.opcode.replace(/^cyberpi\.cyberpi_/,'').replace(/^mbot2\.mbot2_/,'')
     switch(op){
       case 'control_repeat':list.push({fields:['','repite'],inputs:[v('TIMES')],body:sub('SUBSTACK')});break
       case 'control_forever':case 'control_repeat_until':list.push({fields:[op==='control_forever'?'por siempre':'repite hasta que'],inputs:[v('CONDITION')],body:sub('SUBSTACK')});break
       case 'control_if':case 'control_if_else':list.push({fields:['si','entonces'],inputs:[v('CONDITION')],body:sub('SUBSTACK'),otherwise:sub('SUBSTACK2')});break
       case 'control_wait_until':row(['espera hasta que'],v('CONDITION'));break
       case 'control_wait':row(['','espera','segundos'],v('DURATION'));break
       case 'data_setvariableto':row(['','fija',name,'a'],v('VALUE'));break
       case 'data_changevariableby':row(['','cambia',name,'unidades'],v('VALUE'));break
       case 'event_broadcast':case 'event_broadcastandwait':row([String(v('BROADCAST_INPUT')),'envia']);break
       case 'display_set_brush_with_r_g_b':row(['pon color de pincel'],v('number_1'),v('number_2'),v('number_3'));break
       case 'display_clear':row(['borra la pantalla']);break
       case 'display_label_show_at_somewhere_with_size':
         if(field(b,'fieldMenu_2')!=='center')throw Error('Posición no admitida')
         row(['','pequeño','centrado en la pantalla'],v('string_2'));break
       case 'display_label_show_label_xy_with_size':row(['','','','pequeño','muestra etiqueta','en X:'],v('string_2'),v('number_2'),v('number_3'));break
       case 'led_off_2':row(['','apaga LED'],v('fieldMenu_1'));break
       case 'led_show_single_with_rgb_2':row(['','','','','encendido en Ro:'],v('fieldMenu_1'),v('r'),v('g'),v('b'));break
       case 'set_led_brightness':case 'add_led_brightness':row(['',op.startsWith('set')?'fijar brillo a':'aumenta brillo de LED un'],v('number_1'));break
       case 'cw_and_ccw_with_angle':row(['','girar a la',field(b,'fieldMenu_1')==='ccw'?'derecha':'izquierda'],v('ANGLE'));break
       default:throw Error('Instrucción sin traducir: '+b.opcode)
     }
   }
   return list
 }
 const roots=Object.values(blocks).filter(b=>b.topLevel&&!b.disabled)
 return {
   isRobot(){return Object.values(blocks).some(b=>/^(cyberpi|mbot2)\./.test(b.opcode))},
   events(){
     return [...new Set(roots.map(h=>h.opcode==='event_whenflagclicked'?'@inicio':h.opcode==='event_whenbroadcastreceived'?norm(field(h,'BROADCAST_OPTION')):null).filter(Boolean))]
   },
   displayBlock(id){
     const b=get(id)
     if(!b||b.disabled||!/^cyberpi\.cyberpi_display_(label_show_|clear$|set_brush_with_r_g_b$)/.test(b.opcode))return null
     return sequence(id,0,true)
   },
   eventFor(id){
     const h=get(id)
     if(!h?.topLevel||h.disabled)return null
     if(h.opcode==='event_whenflagclicked')return '@inicio'
     if(h.opcode==='event_whenbroadcastreceived')return norm(field(h,'BROADCAST_OPTION'))
   },
   program(n){
     const hits=roots.filter(b=>n==='@inicio'?b.opcode==='event_whenflagclicked':b.opcode==='event_whenbroadcastreceived'&&norm(field(b,'BROADCAST_OPTION'))===norm(n))
     if(!hits.length)throw Error('Evento ausente')
     const parallel=hits.map(h=>sequence(h.next));return parallel.length===1?parallel[0]:[{parallel}]
   },
   routes(){
     const map=new Map()
     for(const h of roots.filter(b=>b.opcode==='event_whenflagclicked')){
       for(let id=h.next;id;){
         if(--budget<0)throw Error('Grafo inválido')
         const b=get(id);if(!b)break
         if(!b.disabled&&['control_if','control_if_else'].includes(b.opcode)){
           const exp=input(b,'CONDITION'),send=get(ref(b,'SUBSTACK'))
           if(exp?.op==='='&&exp.values.some(x=>x?.answer)&&send?.opcode.startsWith('event_broadcast')){
             map.set(String(exp.values.find(x=>!x?.answer)).trim().toUpperCase(),norm(input(send,'BROADCAST_INPUT')))
           }
         }
         id=b.next
       }
     }
     return map
   }
 }
}
