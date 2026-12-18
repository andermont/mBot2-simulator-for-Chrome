const fs=require('fs'),assert=require('node:assert/strict')
const read=n=>fs.readFileSync(require('node:path').resolve(__dirname,'../extension')+'/'+n+'.js','utf8')
const {interpret,loadProject}=Function('return '+read('simulator').split('const host=')[0]+read('graph')+'\n'+read('project')+';return {interpret,loadProject}})()')()
;(async()=>{
const [{graph}]=await loadProject(new Blob([fs.readFileSync(process.argv[2])]))
for(const n of [1,2,3]){
 let seq=[]
 await interpret(graph.program('secuencia '+n),({label})=>{if(label){const v=label.text+label.color;if(seq.at(-1)!==v)seq.push(v)}},async()=>{},()=>true)
 console.log(seq)
 assert.deepEqual(seq,[null,['DBH3B#bef5ff'],['AGUR#2357ff'],[5,4,3,2,1].map(x=>x+'#2357ff').concat([0,1,2,3,4,5,6].map(x=>x+'#ff2d23'))][n])
}
})()
