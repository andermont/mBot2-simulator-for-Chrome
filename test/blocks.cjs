const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const probe=require('./cases.js').audioProbe()
const ctx=vm.createContext({structuredClone,AudioContext:probe.AudioContext})
const script=name=>fs.readFileSync(path.join(__dirname,'..','extension',name),'utf8')
vm.runInContext(script('education.js'),ctx)
vm.runInContext(script('sounds.js'),ctx)
vm.runInContext(script('services.js'),ctx)
vm.runInContext(script('graph.js'),ctx)
const api=vm.runInContext(script('simulator.js').split('const host=')[0]+'return {interpret,sensors,read,expression}})()',ctx)
const cat=require('./catalog.json')
require('./cases.js')({...api,audioProbe:probe,compileGraph:ctx.compileGraph},cat).then(({results,errors,total,pending})=>{
 const positives=Object.values(results).filter(x=>x==='ok').length
 const attempted=Object.keys(results).length
 const statuses=new Map(pending.map(p=>[p.id,p.status]))
 if(attempted+statuses.size!==total)throw Error('Incomplete inventory')
 const counts={}
 for(const s of statuses.values())counts[s]=(counts[s]||0)+1
 console.log(positives,'passing out of',attempted,'tested of',total,counts)
 if(errors.length){console.log(errors.join('\n'));process.exitCode=1}
 if(!process.argv.includes('--report'))return
 const md=['# mBot2 Simulator · Block coverage','',
 'Inventory taken on 18 December 2026 in the Spanish editor with one variable and one list. Four Wi-Fi blocks appear under AI and IoT and count once in the total. Custom blocks vary by project and are excluded.','',
 '**'+positives+' of '+total+' block types have a passing interpreter example.** Each example covers the tested inputs. Menu variants, direct visual parsing and hardware behavior need separate checks.','',
 'Run `node test/blocks.cjs --report` to regenerate this file. See the [comparison with beta 0.9.4](COMPARISON.md) for limitations.','',
 '| Category | Passing | Types |','|---|---:|---:|']
 const sections=[]
 for(const [category,names] of Object.entries(cat)){
   const items=names.split(' ').filter(Boolean)
   md.push('| '+category+' | '+items.filter(id=>results[id]==='ok').length+' | '+(items.length||'Project-specific')+' |')
   if(!items.length)continue
   sections.push('','## '+category,'','| Block | Status |','|---|---|')
   for(const id of items)sections.push('| `'+id+'` | '+(results[id]==='ok'?'Pass':statuses.get(id)||'Failed')+' |')
 }
 fs.writeFileSync(path.join(__dirname,'COVERAGE.md'),[...md,...sections,''].join('\n'))
})
