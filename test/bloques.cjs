const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const probe=require('./casos.js').audioProbe()
const ctx=vm.createContext({structuredClone,AudioContext:probe.AudioContext})
const script=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')
vm.runInContext(script('educacion.js'),ctx)
vm.runInContext(script('graph.js'),ctx)
const api=vm.runInContext(script('simulator.js').split('const host=')[0]+'return {interpret,sensors,read,expression}})()',ctx)
const cat=require('./catalogo.json')
require('./casos.js')({...api,audioProbe:probe,compileGraph:ctx.compileGraph},cat).then(({results,errors,total,pending})=>{
 const positives=Object.values(results).filter(x=>x==='ok').length
 const attempted=Object.keys(results).length
 const statuses=new Map(pending.map(p=>[p.id,p.status]))
 if(attempted+statuses.size!==total)throw Error('Inventario incompleto')
 const counts={}
 for(const s of statuses.values())counts[s]=(counts[s]||0)+1
 console.log(positives,'correctos entre',attempted,'probados de',total,counts)
 if(errors.length){console.log(errors.join('\n'));process.exitCode=1}
 if(!process.argv.includes('--informe'))return
 const md=['# mBot2 Simulator · Cobertura de mBot2','',
 'Inventario del 18 de diciembre de 2026 en mBlock en español. Se revisaron las 17 categorías del proyecto vacío, una variable y una lista. Las cuatro operaciones Wi-Fi de IA e IoT cuentan una sola vez. Los bloques personalizados dependen de cada proyecto y se excluyen del total.','',
 '**'+positives+' de '+total+' tipos tienen un caso con resultado comprobado en el intérprete.** El resto requiere trabajo. Un acierto valida el caso indicado por la prueba, no todas las opciones, el firmware ni la extensión instalada.','',
 'Los tonos se prueban registrando las órdenes de inicio y parada en un reloj simulado, sin emitir audio. El resto se sondea con el identificador de bloque y sin parámetros. «Sin traducción» y «Evento no admitido» indican un rechazo de esa ruta. «Requiere parámetros» y «Sin validar» necesitan ejemplos completos. Los nombres se muestran sin el prefijo del dispositivo.','',
 'Para actualizar este informe desde la carpeta del proyecto, ejecuta `node test/bloques.cjs --informe`. Los casos están en `test/casos.js` y `test/educativos.js`. Consulta las [limitaciones por tipo y la comparativa pública](COMPARATIVA.md).','',
 '| Categoría | Casos correctos | Tipos |','|---|---:|---:|']
 const sections=[]
 for(const [category,names] of Object.entries(cat)){
   const items=names.split(' ').filter(Boolean)
   md.push('| '+category+' | '+items.filter(id=>results[id]==='ok').length+' | '+(items.length||'Dinámicos')+' |')
   if(!items.length)continue
   sections.push('','## '+category,'','| Bloque | Estado |','|---|---|')
   for(const id of items)sections.push('| `'+id+'` | '+(results[id]==='ok'?'Caso correcto':statuses.get(id)||'Fallo')+' |')
 }
 fs.writeFileSync(path.join(__dirname,'COBERTURA.md'),[...md,...sections,''].join('\n'))
})
