// Local integration runner. Only present during the explicitly requested test session.
{
 const plan=__PLAN__
 let last=null,frames=[],busy=false,remote=[],reading
 const panel=document.createElement('section')
 panel.id='classroom100'
 panel.style.cssText='position:fixed;left:8px;top:56px;width:275px;max-height:75vh;overflow:auto;z-index:2147483647;background:#13203b;color:white;padding:8px;font:12px system-ui;border-radius:12px'
 const out=document.createElement('pre')
 out.style.cssText='color:white;white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px'
 const heading=document.createElement('strong')
 heading.textContent='mBot2 · Chrome QA'
 panel.append(heading,document.createElement('br'))
 const log=msg=>out.textContent=msg
 const actions=(s,f)=>{
  const b=document.createElement('button')
  b.type='button';b.textContent=s;b.style.cssText='background:#0265ad;color:white;padding:5px;border:0;margin:3px;cursor:pointer'
  b.onclick=e=>{if(e.isTrusted&&!busy)f(e).catch(err=>{busy=false;log(String(err))})}
  panel.append(b)
 }
 const prevPaint=paint
 paint=function(s){
  prevPaint(s);last=s
  if(reading&&s.label){remote.push([reading,s.label.text]);reading=null;log('Received '+remote.length+' '+JSON.stringify(remote))}
  if(s.label&&frames.at(-1)!==String(s.label.text))frames.push(String(s.label.text))
 }
 const heads=()=>[...document.querySelectorAll('.blocklyBlockCanvas > g[data-shapes=hat]')].filter(n=>!n.closest('.blocklyFlyout')&&n.getBoundingClientRect().width)
 const pause=ms=>new Promise(r=>setTimeout(r,ms))
 const find=(nodes,name)=>nodes.find(n=>[...n.querySelectorAll('text')].some(c=>norm(c.textContent)===name&&c.closest(selector)===n))
 const language=()=>heads().some(n=>ownText(n)[0]==='when I receive')?'EN':'ES'
 function check(test){
  if(!last||!last.hw)return 'missing paint'
  const {labels,dx,dy,angle,light,led,hw,io}=last
  const actual=[...labels.values()].map(l=>[String(l.text),l.x,l.y,l.size,l.color])
  if(test.i===46){
   const year=new Date().getUTCFullYear()
   test.labels[0][0]=String(year);test.labels[1][0]=String(year+(test.lang==='EN'?2:0));test.frames=[test.labels[1][0]]
  }
  for(const [k,v,w] of [['labels',actual,test.labels],['frames',frames,test.frames],['pixels',led,test.led],['light',light,test.light],...Object.keys(test.hw).map(k=>[k,hw[k],test.hw[k]])]){
    if(JSON.stringify(v)!==JSON.stringify(w))return k+' '+JSON.stringify(v)+' expected '+JSON.stringify(w)
  }
  if([dx,dy,angle].some((v,i)=>!Number.isFinite(v)||Math.abs(v-test.motion[i])>1e-5))return 'motion '+[dx,dy,angle]+' expected '+test.motion
  if(test.strips&&JSON.stringify(test.strips)!==JSON.stringify(hw.strips))return 'strip pixel mismatch'
  if(test.i===39&&io.clip?.ms!==180)return 'record duration '+io.clip?.ms
  if(test.i===41&&(!io.utterance?.spoken||io.utterance.lang!==test.lang.toLowerCase()))return 'speech fallback '+JSON.stringify(io.utterance)
  if(actual.length&&!ctx.getImageData(0,0,640,512).data.some((x,i)=>i%4===3&&x>0))return 'blank canvas'
 }
 async function suite(reps,filter){
  busy=true
  const nodes=heads(),lang=language(),tests=plan.filter(c=>c.lang===lang&&(!filter||filter.includes(c.i)))
  if(!find(nodes,'lab'+lang.toLowerCase()+'01'))throw Error('Open the matching '+lang+' project in mBlock')
  const errors=new Map(),progress=[],sources=new Set()
  let ok=0
  const status=msg=>log(lang+' · '+msg+' · '+ok+' passed / '+progress.length+' run · '+[...sources]+'\n'+[...errors].map(([n,s])=>n+': '+s).join('\n'))
  for(let round=1;round<=reps;round++)for(const test of tests){
   status('running '+test.i+' x'+round)
   frames=[];last=null;screen={labels:new Map()};stop()
   try{
    const h=find(nodes,test.name)
    if(!h)throw Error('missing hat')
    const hit=locate(h)
    if(hit?.error)throw hit.error
    if(hit?.name!==test.name)throw Error('hat '+hit?.name)
    let report
    const job=run(hit.name,program,msg=>report=msg)
    let timer
    try{await Promise.race([job,new Promise((_,reject)=>{timer=setTimeout(()=>{stop();reject(Error('timeout'))},8500)})])}finally{clearTimeout(timer)}
    sources.add(source)
    if(report!=='Fin de '+test.name)throw Error(report||'interrupted')
    const failure=check(test)
    if(failure)throw Error(failure)
    ok++
   }catch(e){errors.set(test.i,(errors.get(test.i)||'')+' '+round+' '+e.message.slice(0,175))}
   progress.push(test.i)
   await pause(test.i>=42&&test.i<=44?350:22)
  }
  busy=false;status('complete')
 }
 actions('Run 1',()=>suite(1))
 actions('Run 3',()=>suite(3))
 actions('Relay',async e=>{
  if(relay){relay.close();relay=null;log('Relay off');return}
  button.oncontextmenu(e)
  const b=$('dialog')
  if(!b)throw Error('Close the menu first')
  const share=[...b.querySelectorAll('label')].find(l=>l.textContent.includes('Compartir mensajes')).querySelector('input')
  share.checked=true
  share.onchange(e)
  b.remove()
  if(!relay)throw Error('Relay off')
  remote=[];log('Relay on')
 })
 actions('Send 3',()=>suite(3,[42,43,44]))
 actions('Events',async()=>{
  busy=true
  const names=['@mando up','@botón b','@postura tiltleft','@acción waveleft','@sensor light_sensor greater 50','@inicio','@tecla space']
  const result=[]
  for(const [i,n] of names.entries()){
   last=null
   if(i===4){sensors.luz=51;trigger([],'luz',49);sensors.luz=50}
   else trigger([n])
   await pause(90)
   result.push([n,last?.label?.text||button.dataset.error||'-'])
  }
  busy=false;log(JSON.stringify(result))
 })
 panel.append(out)
 const tick=setInterval(()=>{
  if(!chrome.runtime?.id){panel.remove();clearInterval(tick);return}
  if(!panel.isConnected&&document.querySelector('g[data-shapes=hat][data-id^="MBS"]')&&heads().some(h=>/LAB(ES|EN)(01|RX)/.test(h.textContent))){
   document.documentElement.append(panel);log('Ready '+language()+' · '+heads().length+' hats')
  }
 },900)
 const oldTrigger=trigger
 trigger=function(names,...args){
  reading=names.find(n=>/^@(lan|nube) class/.test(n))
  oldTrigger(names,...args)
 }
}
