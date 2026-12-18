// Run the long suite in bounded batches. Each worker has its own simulator and sensors.
const {Worker,isMainThread,workerData,parentPort}=require('node:worker_threads')
const {availableParallelism}=require('node:os')
const {createHash}=require('node:crypto')
const {generateProgram,generatedCases}=require('./generated.js')
const cat=require('./catalog.json'),examples={...require('./examples.json'),...require('./services.json')}
const ids=[...new Set(Object.values(cat).join(' ').split(/\s+/).filter(Boolean))]
if(ids.length!==208)throw Error('Review the changed catalogue')
async function run(){
 const [count=100000,seed=20261218,first=0]=process.argv.slice(2).map(Number)
 if(![count,seed,first].every(Number.isSafeInteger)||count<1||first<0)throw Error('Use count, seed, first index')
 const start=performance.now(),seen=new Map()
 for(let i=first;i<first+count;i++){
  const {blocks}=generateProgram(seed,i,examples)
  const key=createHash('sha256').update(JSON.stringify(blocks)).digest('hex')
  if(seen.has(key))throw Error('Duplicate program at '+seen.get(key)+' and '+i)
  seen.set(key,i)
 }
 console.log('Verified '+seen.size+' distinct generated graphs · seed '+seed)
 seen.clear()
 const jobs=[]
 for(let i=first;i<first+count;i+=2500)jobs.push({first:i,count:Math.min(2500,first+count-i),seed})
 const coverage=Object.fromEntries(ids.map(k=>[k,0]))
 let done=0,failed=0
 const threads=Math.min(jobs.length,5,Math.max(1,availableParallelism()-2))
 function worker(){
  return new Promise((resolve,reject)=>{
   const task=new Worker(__filename,{workerData:true})
   let current
   const next=()=>{
    current=jobs.shift()
    task.postMessage(current??null)
   }
   task.on('error',reject)
   task.on('exit',code=>code||current?reject(Error('Incomplete worker '+code)):resolve())
   task.on('message',({error,stats})=>{
    if(error){failed++;console.error('Batch starting at '+current.first+' · '+error)}
    else{
     for(const [id,n] of Object.entries(stats))coverage[id]+=n
     done+=current.count
     if(done%10000===0||done===count)console.log(done+'/'+count+' programs passed · '+Math.round((performance.now()-start)/1000)+' s')
    }
    next()
   })
   next()
  })
 }
 await Promise.all(Array.from({length:threads},worker))
 if(failed||done!==count)throw Error(failed+' failed batches')
 const sorted=Object.entries(coverage).sort((a,b)=>a[1]-b[1])
 const missing=sorted.filter(([,n])=>!n)
 if(count>=4096&&missing.length)throw Error('Unexecuted types '+missing.map(([id])=>id))
 console.log((ids.length-missing.length)+'/'+ids.length+' executed types · '+(3*done)+' executions · graph, ES and EN')
 console.log('Least frequent types (program counts)',sorted.slice(0,6))
 if(process.env.MBOT_COVERAGE==='1')console.log(JSON.stringify(coverage))
}
if(isMainThread)run().catch(e=>{console.error(e.message);process.exitCode=1})
else{
 const api=require('./node-api.cjs'),fixture=require('./visual-fixtures.js')
 parentPort.on('message',async job=>{
  if(!job){parentPort.close();return}
  try{
   let stats
   await generatedCases(api,fixture,null,{...job,examples,cat,onBatch:counts=>stats=counts})
   parentPort.postMessage({stats})
  }catch(e){parentPort.postMessage({error:e.message})}
 })
}
