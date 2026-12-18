const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync(require('node:path').resolve(__dirname,'../extension')+'/simulator.js','utf8').split('const host=')[0]
const {interpret,sensors}=Function('return '+code+'return {interpret,sensors}})()')()
const row=(fields,...inputs)=>({fields:fields.split('|'),inputs})
const expr=(op,...values)=>({op,values})
const set=v=>row('0|fija|n|a',v),variable={variable:'n'}
const display=row('n|pequeño|muestra etiqueta|1|centrado en la pantalla',variable)
const ifElse={...row('si|entonces|si no',expr('<',{sensor:'distancia'},25)),body:[set(1)],otherwise:[set(2)]}
async function run(program,limit=500){
 let last,frames=0
 await interpret(program,state=>{last=structuredClone(state);frames++},async()=>{},()=>frames<limit)
 return last
}
;(async()=>{
 for(let distancia of [10,80]){
 sensors.distancia=distancia
 assert.equal((await run([ifElse,display])).label.text,distancia<25?1:2)
 }
 const until={...row('repite hasta que',expr('>',variable,4)),body:[row('1|cambia|n|unidades',1)]}
 assert.equal((await run([set(0),until,set(expr('*',variable,3)),display])).label.text,15)
 assert.equal((await run([{...row('por siempre'),body:[row('1|cambia|n|unidades',1)]}],10)).vars.n,10)
 const end=await run([row('20|avanza|cm',20),row('90|girar a la|derecha|°',90),row('10|avanza|cm',10)])
 assert(Math.abs(end.dx-10)<.01&&Math.abs(end.dy+20)<.01)
 const stop=await run([row('60|avanza|a|rpm',60),row('1|espera|segundos',1),row('todos|para motor con encoder')])
 assert(Math.abs(stop.dy+6.5*Math.PI)<.01)
 await assert.rejects(run([row('desconocido')]),/no admitido/)
 console.log('Passed · distance, branching, loops, arithmetic, movement, stop and unknown blocks')
})()
