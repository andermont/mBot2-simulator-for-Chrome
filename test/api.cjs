const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const code=fs.readFileSync(require('node:path').resolve(__dirname,'../extension')+'/simulator.js','utf8').split('const host=')[0]
const {interpret,compileGraph}=Function('return '+code+fs.readFileSync(require('node:path').resolve(__dirname,'../extension')+'/graph.js','utf8')+';return {interpret,compileGraph}})()')()
let id=0
function block(type,fields={},inputs={},next=null){
 return {id:String(++id),type,next,inputList:[{name:'',fieldRow:Object.entries(fields).map(([name,value])=>({name,getValue:()=>value,getText:()=>value}))},...Object.keys(inputs).map(name=>({name}))],getInputTargetBlock:k=>inputs[k],getNextBlock:()=>next,isShadow:()=>type==='math_number'}
}
const number=n=>block('math_number',{NUM:String(n)})
const add=block('operator_add',{}, {NUM1:number(7),NUM2:number(4)})
const change=block('data_changevariableby',{VARIABLE:'saldo'},{VALUE:add})
const loop=block('control_repeat',{}, {TIMES:number(3),SUBSTACK:change})
const hat=block('event_whenbroadcastreceived',{BROADCAST_OPTION:'Suma'}, {},loop)
let read,reply,broadcast
const window={Blockly:{getMainWorkspace:()=>({getTopBlocks:()=>[hat]})},app:{workspace:{onBroadcast:fn=>{broadcast=fn}}}}
const document={addEventListener:(name,f)=>{read=f},dispatchEvent:e=>{reply=JSON.parse(e.detail)}}
vm.runInNewContext(fs.readFileSync(require('node:path').resolve(__dirname,'../extension')+'/bridge.js','utf8'),{window,document,CustomEvent:class{constructor(n,v){this.detail=v.detail}}})
;(async()=>{
 read();assert(reply.listening)
 let end
 await interpret(compileGraph(reply.blocks).program('suma'),s=>end=s,async()=>{},()=>true)
 assert.equal(end.vars.saldo,33)
 broadcast('Suma');assert.equal(reply.event,'Suma')
 delete window.Blockly;read();assert.equal(reply.blocks,undefined)
 console.log('Passed · mock API, messages, nested graph and missing Blockly')
})()
