const fs=require('node:fs'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(require('node:path').resolve(__dirname,'../extension')+'/'+name+'.js','utf8')
const {interpret,loadProject}=Function('return '+read('simulator').split('const host=')[0]+read('graph')+'\n'+read('project')+';return {interpret,loadProject}})()')()
;(async()=>{
for(const path of process.argv.slice(2)){
 const file=new Blob([fs.readFileSync(path)])
 if(path.includes('Panda-ariketa-2')){await assert.rejects(loadProject(file),/No hay instrucciones/);continue}
 for(const {graph,choices} of await loadProject(file)){
 console.log(path,[...choices])
 if(path.includes('Praktika_2.2'))assert.deepEqual([...choices.keys()],['A','E','I'])
 for(const n of graph.events()){
 let steps=0,labels=new Set
 await interpret(graph.program(n),s=>{steps++;for(const item of s.labels.values())labels.add(item.text)},async()=>{},()=>steps<5000,k=>graph.program(k))
 assert(steps>0&&steps<5000);console.log(n,steps,[...labels])
 }
 }
}
})()
