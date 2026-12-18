const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const manifest=JSON.parse(fs.readFileSync('extension/manifest.json'))
const events={},nodes={},frames=[],lights=[]
let current=[]
const ctx={scale(){},clearRect(){current=[];frames.push(current)},fillText(...v){current.push(v)}}
function element(){return {style:{},dataset:{},append(){},setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},getContext:()=>ctx,attachShadow:()=>root,addEventListener(){}}}
const root={querySelector:s=>nodes[s]??=element(),querySelectorAll:s=>lights}
for(let i=0;i<5;i++)lights.push(element())
const h={matches:()=>false,getAttribute:()=>'h',closest:()=>h}
const blocks={h:{opcode:'event_whenbroadcastreceived',topLevel:true,fields:{BROADCAST_OPTION:[' Prueba ']},next:'loop'},
 loop:{opcode:'control_repeat',inputs:{TIMES:[1,[4,'1']],SUBSTACK:[2,'l']}},
 l:{opcode:'cyberpi.cyberpi_display_label_show_at_somewhere_with_size',fields:{fieldMenu_2:['center'],fieldMenu_1:['0']},inputs:{string_2:[1,[10,'5']],inputMenu_4:[1,[4,'24']]},next:'color'},
 color:{opcode:'cyberpi.cyberpi_led_show_single_with_color_2',inputs:{fieldMenu_1:[1,[10,'all']],color_1:[1,'pick']}},
 pick:{opcode:'colour_picker',shadow:true,fields:{COLOUR:['#d0021b']}}}
const document={createElement:element,documentElement:element(),addEventListener(k,f){events[k]=f},querySelector:()=>h,elementFromPoint:()=>h,dispatchEvent(){events['mbot2-simulator:reply']({detail:JSON.stringify({blocks})})}}
const env=vm.createContext({document,window:element(),chrome:{runtime:{getURL:x=>x,getManifest:()=>manifest,onMessage:{addListener(){}}}},innerWidth:1000,innerHeight:800,console,CustomEvent:class{},setInterval(){},setTimeout,clearTimeout,structuredClone,Blob,TextDecoder,DecompressionStream})
for(const file of manifest.content_scripts.find(s=>s.world!=='MAIN').js)vm.runInContext(fs.readFileSync('extension/'+file,'utf8'),env,{filename:file})
;(async()=>{
 const e={button:0,target:h,clientX:10,clientY:20,pointerId:1}
 events.pointerdown(e);events.pointerup(e)
 await new Promise(r=>setTimeout(r,60))
 assert.deepEqual(frames[0],[['5',80,64]])
 assert.equal(ctx.font.includes('24px'),true)
 assert(lights.every(l=>l.style.background==='rgb(208,2,27)'))
 for(const name of process.argv.slice(2)){
 const [{graph}]=await env.loadProject(new Blob([fs.readFileSync(name)]))
 assert(graph.events().length)
 for(const event of graph.events())assert(graph.program(event).length)
 }
 console.log('Passed · separate scripts, receive event, repeat first, color picker and project imports')
})()
