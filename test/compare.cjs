const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),cp=require('node:child_process')
const cat=require('./catalog.json')
const base='90cdc0e2bac87f8c222ff1116e77d6e20449104e'
const suite=require('./cases.js')
const version=require('../extension/manifest.json').version
async function run(rev){
 const probe=suite.audioProbe(),ctx=vm.createContext({structuredClone,AudioContext:probe.AudioContext})
 const code=n=>rev?cp.execFileSync('git',['show',rev+':'+n],{cwd:path.dirname(__dirname),encoding:'utf8'}):fs.readFileSync(path.join(__dirname,'..','extension',n),'utf8')
 const scripts=JSON.parse(code('manifest.json')).content_scripts.find(s=>s.world!=='MAIN').js
 for(const file of scripts.slice(0,-1))vm.runInContext(code(file),ctx)
 const api=vm.runInContext(code(JSON.parse(code('manifest.json')).content_scripts.find(s=>s.world!=='MAIN').js.at(-1)).split('const host=')[0]+'return {interpret,sensors,read,expression}})()',ctx)
 return suite({...api,audioProbe:probe,compileGraph:ctx.compileGraph},cat)
}
;(async()=>{
 const [before,now]=await Promise.all([run(base),run()])
 const groups=Object.entries(cat)
 const regressions=Object.keys(before.results).filter(k=>before.results[k]==='ok'&&now.results[k]!=='ok')
 if(regressions.length)throw Error('Regressions against the public beta '+regressions.join(', '))
 const sets=[['Education',groups.filter(([k])=>!['LAN','AI','IoT','Audio'].includes(k)).map(x=>x[1]).join(' ')],['Total',Object.values(cat).join(' ')],...groups]
 const rows=sets.map(([k,s])=>{
 const names=[...new Set(s.split(/\s+/).filter(Boolean))]
 const counts=[before,now].map(r=>names.filter(x=>r.results[x]==='ok').length)
 return [k,names.length,...counts,counts[1]-counts[0]]
 })
 console.table(rows.map(([group,types,published,local,change])=>({group,types,published,local,change})))
 if(process.argv.includes('--report')){
 const lines=['# mBot2 Simulator · Comparison with beta 0.9.4','',
 'The same interpreter tests run against beta 0.9.4 (90cdc0e) and version '+version+'. Each passing case checks one example. Four Wi-Fi blocks appear in both AI and IoT and count once in the total.','',
 '| Group | Types | 0.9.4 | '+version+' | Change |','|---|---:|---:|---:|---:|',...rows.map(r=>'| '+r.join(' | ')+' |'),'',
 'The education subtotal excludes Audio, AI, LAN and IoT. My Blocks depends on the project. See the [per-block results](COVERAGE.md).','',
 '## What was checked','',
 'The MakeX test now checks the competition stage as a condition. Under this test 0.9.4 passes 170 examples. The earlier total of 171 used a command instead.', '',
 'The 37 additional service cases use parameter layouts from real mBlock exports. The last 11 came from a signed-in Chrome session in Upload mode. The test suite inlines menu shadow values. It checks simulated speech, translation, cloud messages, weather, air quality and solar time.','',
 '## Limits','',
 '- Sensor readings are manual. Motor geometry, sound, LED animations and ultrasonic expressions are approximate. Digital pins use 0 or 5 V and PWM uses an average.',
 '- Calibration, chassis settings, competition mode and locks change virtual state. Panda tracking displays coordinates without driving the sprite.',
 '- The Python block supports a console call with a double-quoted string literal. It never evaluates arbitrary project code.',
 '- The browser harness uses a simulated Chrome interface. It checks selected Spanish and English captions separately from the interpreter. Physical hardware and other menu variants remain unverified.',
 '- Interpreter examples use mock audio. See the [test guide](README.md) for separate checks of the microphone and the bundled Spanish and English voices. Recognition takes text from the panel. Translation uses a short dictionary or a configured example.',
 '- The clock uses local time with the requested UTC offset. Weather and air quality come from the panel. LAN and cloud messages stay in the project or optionally pass between opted-in tabs of the extension.','',
 '## Pending cases','',...groups.flatMap(([k,s])=>{const missing=s.split(/\s+/).filter(id=>id&&now.results[id]!=='ok');return missing.length?['- '+k+' — '+missing.join(', ')]:[]})]
 if(!now.pending.length&&!now.errors.length)lines.push('All listed types have a passing example.')
 fs.writeFileSync(path.join(__dirname,'COMPARISON.md'),lines.join('\n')+'\n')
 }
 if(now.errors.length){console.log(now.errors);process.exitCode=1}
})()
