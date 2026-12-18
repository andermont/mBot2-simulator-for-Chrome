const fs=require('fs'),assert=require('node:assert/strict')
const code=fs.readFileSync('extension/simulator.js','utf8').split('const host=')[0]
const {interpret,read}=Function('return '+code+'return {interpret,read}})()')()
function block(values){
 const children=values.map(([textContent,left])=>({textContent,children:[],getBoundingClientRect:()=>({left}),matches:q=>q==='g[data-shapes]',hasAttribute:()=>true}))
 const g={children,getAttribute:()=> 'stack',querySelectorAll:()=>[...values.map(v=>v[0]),'LED','encendido en Ro:','Ve:','Az:'].map(textContent=>({textContent,closest:()=>g}))}
 return read(g)[0]
}
;(async()=>{
 for(const [size,px] of [['small',12],['middle',16],['big',24],['super\u00a0big',32],['pequeño',12],['mediano',16],['en el centro',16],['grande',24],['muy grande',32]]){
  for(const centered of [false,true]){
   const fields=centered?['',size,'centrado en la pantalla']:['','','',size,'muestra etiqueta','en X:']
   let end
   await interpret([{fields,inputs:['5',40,56]}],s=>end=s,async()=>{},()=>true)
   assert.equal(end.label.size,px,size)
   assert.equal(end.label.text,'5')
  }
 }
 for(const [name,n,inputs,expected] of [
 ['brillo',15,[['1',538],['0',701],['0',765],['brillo',829]],[0,0,15]],
 ['brillo',255,[['5',538],['0',701],['0',765],['brillo',829]],[0,0,255]],
 ['led',5,[['0',1160],['0',1224],['255',1287],['led',1000]],[0,0,255]]]){
 let end
 await interpret([{fields:[String(n),'fija',name,'a']},block(inputs)],s=>end=s,async()=>{},()=>true)
 assert.deepEqual(end.led[inputs[0][0]==='1'?0:4],expected)
 console.log(end.led)
 }
})()
