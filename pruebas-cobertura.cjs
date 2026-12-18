const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const env=vm.createContext({Blob,TextDecoder,DecompressionStream})
for(const f of ['graph.js','project.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),env,{filename:f})
const parse=vm.runInContext(fs.readFileSync(path.join(__dirname,'simulator.js'),'utf8').split('const host=')[0]+'return interpret})()',env)
;(async()=>{
let total=0,passed=0
const assert=require('node:assert/strict')
if(!process.argv[2])throw Error('Indica los archivos .mblock que quieres probar')
for(const f of process.argv.slice(2)){
 try{
 const targets=await env.loadProject(new Blob([fs.readFileSync(f)]))
 for(const {graph,name} of targets){
 const events=graph.events()
 const unsupported=graph.unsupportedEvents()
 if(unsupported.length){console.log('Eventos sin simular',unsupported);process.exitCode=1}
 const demo=path.basename(f)==='demo.mblock'&&f.includes('referencia-mblock')
 if(demo)assert.deepEqual([...events].sort(),['@botón b','@inicio'])
 console.log(path.basename(f),name,events.length)
 if(!events.length){console.log('  Sin eventos reconocidos');process.exitCode=1}
 for(const n of events){
 total++
 try{
 let steps=0,last
 const tick=()=>{if(++steps>10000)throw Error('Límite de simulación')}
 await parse(graph.program(n),s=>{last=s;tick()},async()=>tick(),()=>{tick();return true},k=>graph.program(k))
 assert(last,'No se dibujó ningún fotograma')
 if(demo){
   const lines=[...last.labels.values()].map(l=>l.text).join('')
   if(n==='@inicio')assert.equal(lines,'Hello World!')
   else{
     let x=0n,y=1n
     for(let i=0;i<500;i++)[x,y]=[y,x+y]
     assert(Math.abs(last.vars.a/Number(x)-1)<1e-12)
     assert(Math.abs(last.vars.b/Number(y)-1)<1e-12)
     assert.match(lines,/finished in/)
   }
 }
 passed++
 }catch(e){console.log(' ',n,e.message);process.exitCode=1}
 }
 }
 }catch(e){console.log(f,e.message);process.exitCode=1}
}
console.log(passed,'/',total)
})()
