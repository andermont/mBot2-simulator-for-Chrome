const fs=require('fs'),assert=require('node:assert/strict')
const read=n=>fs.readFileSync(require('node:path').resolve(__dirname,'../extension')+'/'+n+'.js','utf8')
const js=read('simulator')
const {interpret,loadProject}=Function('return '+js.split('const host=')[0]+read('graph')+'\n'+read('project')+';return {interpret,loadProject}})()')()
let frame=[]
const ctx={clearRect(){frame=[]},fillText(...args){frame.push(args)}}
const paint=Function('ctx','root','$','host','let previous=0,docked=false,x=0,y=0,innerWidth=900,innerHeight=900;const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));return '+js.slice(js.indexOf('function paint('),js.indexOf('let token=0')))(ctx,{querySelectorAll:()=>[]},()=>({style:{}}),{style:{width:'300'}})
;(async()=>{
 const [{graph}]=await loadProject(new Blob([fs.readFileSync(process.argv[2])]))
 let frames=[]
 const rows=graph.program('secuencia 1')
 await interpret(rows,s=>{paint(s);frames.push(frame)},async()=>{},()=>true)
 for(let i=0;i<27;i++)assert.deepEqual(frames[i],[['3',24,i*4],['7',112,104-i*4]])
 assert.deepEqual(frames[27],[['AGUR',50,0]])
 assert(!frames.at(-1).length)
 const screen={labels:new Map()}
 const single=row=>interpret([row],paint,async()=>{},()=>true,undefined,screen)
 const [clear,a,b]=rows.find(x=>x.body).body
 await single(a);await single(b);assert.equal(frame.length,2)
 await single({...a,inputs:['9',0,0]});assert.deepEqual(frame.map(x=>x[0]),['9','7'])
 await single(clear);assert.equal(frame.length,0)
 console.log('Passed · 27 frames 3 + 7, AGUR, clear, single updates')
})()
