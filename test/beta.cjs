const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync('extension/simulator.js','utf8')
const {interpret,read,compileGraph}=Function('return '+code.split('const host=')[0]+fs.readFileSync('extension/graph.js','utf8')+';return {interpret,read,compileGraph}})()')()
function arg(textContent,left,type){
 return {textContent,children:[],getBoundingClientRect:()=>({left}),matches:q=>q==='g[data-shapes]',hasAttribute:()=>type!=='var',
 getAttribute:k=>k==='data-category'&&type==='var'?'data':type,querySelectorAll:()=>[],querySelector:()=>({getAttribute:()=>textContent})}
}
function block(fields,children=[],shape='stack',transform='translate(0, 40)'){
 const g={children,getAttribute:k=>k==='transform'?transform:shape,getBoundingClientRect:()=>({left:0}),
 matches:q=>q!=='g[data-shapes]',querySelectorAll:()=>fields.map(textContent=>({textContent,closest:()=>g}))}
 return g
}
const set=(key,v)=>({fields:['','fija',key,'a'],inputs:[v]})
const run=async(rows,screen={labels:new Map()})=>{
 let frames=[],times=[]
 await interpret(rows,s=>frames.push({label:s.label,led:s.led.slice()}),async t=>times.push(t),()=>true,undefined,screen)
 return {frames,times}
}
;(async()=>{
 const menu=arg('grande',690,'dropdown'),text=arg('n',190,'var')
 const label=block(['muestra etiqueta','1','centrado en la pantalla','a tamaño'],[menu,text],'stack','translate(16, 48)')
 const repeat=block(['repite'],[arg('1',35,'text number'),label],'c-block c-1')
 const [loop]=read(repeat)
 assert.equal(loop.body.length,1)
 const screen={labels:new Map()}
 await run([set('n',5),set('x',40),set('y',32)],screen)
 const result=await run([loop],screen)
 assert.equal(result.frames[0].label.text,5)
 assert.equal(result.frames[0].label.size,24)
 const xy=read(block(['mostrar etiqueta','1','en X:',', Y:'],[menu,arg('y',499,'var'),text,arg('x',420,'var')]))[0]
 const down=await run([{fields:['','repite'],inputs:[5],body:[{fields:['borra la pantalla']},xy,{fields:['','cambia','n','unidades'],inputs:[-1]}]}],screen)
 assert.deepEqual(down.frames.slice(0,5).map(f=>[f.label.text,f.label.x,f.label.y]),[5,4,3,2,1].map(n=>[n,40,32]))
 const rgb=[208,2,27]
 for(const timed of [true,false]){
 const args=[arg('#d0021b',304,'colour'),arg('todos',94,'dropdown')]
 if(timed)args.push(arg('0.5',421,'text number'))
 const rows=read(block(['LED','encendido en'],args))
 const dom=await run(rows)
 assert.deepEqual(dom.frames[0].led,Array(5).fill(rgb))
 if(timed){assert.deepEqual(dom.times,[500]);assert.deepEqual(dom.frames.at(-1).led,Array(5).fill(null))}
 const inputs={fieldMenu_1:[1,[4,'2']],color_1:[1,[9,'#d0021b']]}
 if(timed)inputs.number_3=[1,[4,'0.5']]
 const graph=compileGraph({led:{opcode:'cyberpi.cyberpi_led_show_single_with_color'+(timed?'_and_time':'')+'_2',inputs}})
 const file=await run(graph.displayBlock('led'))
 assert.deepEqual(file.frames[0].led,[null,rgb,null,null,null])
 assert.deepEqual(file.times,dom.times)
 }
 const position=Function('folded','x','y','innerWidth','innerHeight','const host={style:{}},button={setAttribute(){},removeAttribute(){},dataset:{}},docked=false,t=es=>es,clamp=(n,a,b)=>Math.max(a,Math.min(n,b));'+code.slice(code.indexOf('function place()'),code.indexOf('place();window'))+';place();return [x,y,parseFloat(host.style.width)]')
 for(const folded of [true,false])for(const w of [360,1280])for(const right of [true,false])for(const bottom of [true,false]){
 const [x,y,s]=position(folded,right?9999:-1,bottom?9999:-1,w,700)
 assert(Math.abs((right?w-x:x)-s*134/270)<1e-6)
 assert(Math.abs((bottom?700-y:y)-s*107/270)<1e-6)
 }
 assert(!fs.readFileSync('extension/robot.svg','utf8').includes('y="174"'))
 assert(code.includes('button[aria-expanded=false] :is(canvas,div,small,span,aside){display:none}'))
 console.log('Passed · loops, variables, field order, picker, timer, corners and folded icon')
})()
