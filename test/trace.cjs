// Instrument only the lab copies. Attribute coverage to execution, not parsing.
// Both graph and SVG readers attach source ids to their translated objects.
module.exports=function instrument(file,source){
 if(!['graph.js','simulator.js'].includes(file))return source
 function edit(token,replacement){
  if(!source.includes(token))throw Error('Trace hook missing in '+file+': '+token)
  source=source.replace(token,()=>replacement)
 }
 if(file==='graph.js'){
  source=traceSetup.toString().replace(/^function traceSetup\(\)\{/,'').replace(/\}\s*$/,'')+'\n'+source
  edit('function input(b,k,depth=0){',`function input(b,k,depth=0){
   const value=readInput(b,k,depth)
   return labTrace.tag(value,get(ref(b,k))?.opcode)
 }
 function readInput(b,k,depth=0){`)
  edit('const row=(fields,...inputs)=>list.push(', 'const emit=row=>list.push(labTrace.tag(row,b.opcode))\n     const row=(fields,...inputs)=>emit(')
  source=source.replaceAll('list.push({','emit({').replace('list.push(command)','emit(command)')
  edit('const parallel=hits.map(h=>sequence(h.next))','for(const h of hits)labTrace.hit(h.opcode)\n     const parallel=hits.map(h=>sequence(h.next))')
 }else{
  edit('function expression(g){',"function expression(g){return labTrace.tag(readExpression(g),g.getAttribute?.('data-lab-op'))}\nfunction readExpression(g){")
  edit('const fields=words(g), children=',"const emit=row=>rows.push(labTrace.tag(row,g.getAttribute('data-lab-op')))\n const fields=words(g), children=")
  source=source.replaceAll('rows.push({','emit({').replace('rows.push(parsed)','emit(parsed)')
  edit('function value(x,scope){','function value(x,scope){\n labTrace.visit(x)')
  edit('for(const {device,params,asyncSend,','for(const instruction of list){\n const {device,params,asyncSend,')
  edit('fontSize,duration} of list){','fontSize,duration}=instruction')
  edit('if(parallel){','labTrace.visit(instruction)\n if(parallel){')
  const start=source.indexOf('async function interpret('),end=source.indexOf('const host=')
  if(start<0||end<=start)throw Error('Missing interpreter')
  source=source.slice(0,start)+source.slice(start,end).replaceAll('Date.now()','labTrace.now()').replaceAll('Math.random()','labTrace.random()')+source.slice(end)
  edit('async function interpret(', 'function resetLab(){silence();media?.clear()}\nasync function interpret(')
 }
 return source
}
function traceSetup(){
 const labTrace={
  map:new WeakMap(),active:false,
  tag(value,id){if(this.active&&id&&value&&typeof value==='object')this.map.set(value,id);return value},
  hit(id){if(this.active&&id)this.ids.push(id.split('.').at(-1).replace(/^(mbot2_|cyberpi_|mbuild_quad_color_sensor_)/,''))},
  visit(value){if(this.active)this.hit(this.map.get(value))},
  start(seed){this.ids=[];this.ms=0;this.seed=seed;this.active=true},
  now(){return this.active?this.ms:Date.now()},
  random(){
   if(!this.active)return Math.random()
   this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0
   return this.seed/4294967296
  }
 }
}
