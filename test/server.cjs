const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const root=path.join(__dirname,'..','extension')
const files=['voice-host.js','media.html','icons.html','index.html','catalog.json','cases.js','palette.js','visual-cases.js','generated.js','visual-fixtures.js','combinations.js','page.js','educationCases.js','examples.json','services.json','services.test.js']
const manifest=require('../extension/manifest.json')
const scripts=manifest.content_scripts.flatMap(s=>s.js)
const fixtures=process.argv.slice(2).map(p=>path.resolve(p)).filter(p=>p.endsWith('.mblock')&&fs.statSync(p).isFile())
const server=http.createServer((req,res)=>{
 if(!['127.0.0.1','localhost'].includes(req.headers.host?.split(':')[0]))return res.writeHead(403).end()
 const name=req.url.slice(1)||'index.html'
 res.setHeader('Cache-Control','no-store')
 try{
 let body,kind='text/javascript'
 if(name==='suite.json'){kind='application/json';body=JSON.stringify({scripts,version:manifest.version,fixtures:fixtures.map(p=>path.basename(p))})}
 else if(/^proyecto-[0-9]+$/.test(name)&&fixtures[+name.slice(9)]){kind='application/octet-stream';body=fs.readFileSync(fixtures[+name.slice(9)])}
 else if(name==='icon128.png'||Object.values(manifest.icons).includes(name)){kind='image/png';body=fs.readFileSync(path.join(root,name))}
 else if(name==='voice-test.js'){
  body="import './voice-host.js'\nimport './worker.js'\n"
  res.setHeader('Content-Security-Policy',manifest.content_security_policy.extension_pages)
 }
 else if(['worker.js','panel.js','voice/engine.mjs','voice/svoxpico.mjs'].includes(name)){
  body=fs.readFileSync(path.join(root,name))
 }
 else if(/^voice\/(svoxpico\.wasm|(?:es-ES_(?:ta|zl0_sg)|en-US_(?:ta|lh0_sg))\.bin)$/.test(name)){
  body=fs.readFileSync(path.join(root,name))
  kind=name.endsWith('.wasm')?'application/wasm':'application/octet-stream'
 }
 else if(files.includes(name)||scripts.includes(name)||name==='robot.svg'){
 body=fs.readFileSync(path.join(files.includes(name)?__dirname:root,name),'utf8')
 body=require('./trace.cjs')(name,body)
 if(name==='simulator.js')body=body.replace('capture();setInterval','window.lab={labTrace,resetLab,root,host,button,interpret,read,paint,stop,run,sensors,expression,rememberListSocket,visualEvent,warning,words,device,media};capture();setInterval')
 if(name.endsWith('.html'))kind='text/html'
 if(name.endsWith('.json'))kind='application/json'
 if(name.endsWith('.svg'))kind='image/svg+xml'
 }else return res.writeHead(404).end()
 res.setHeader('Content-Type',kind+'; charset=utf-8');res.end(body)
 }catch{res.writeHead(500).end()}
})
server.listen(0,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'))
setTimeout(()=>server.close(),1800000).unref()
