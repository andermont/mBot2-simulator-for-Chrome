const {spawnSync}=require('node:child_process')
const path=require('node:path'),fs=require('node:fs')
const root=path.dirname(__dirname)
let failed=0
function test(file,...argv){
 const r=spawnSync(process.execPath,[file+'.cjs',...argv],{cwd:root,timeout:45000,encoding:'utf8',windowsHide:true})
 console.log(file,r.status===0?'OK':'FAIL')
 if(r.status!==0){failed++;console.error(r.error||r.stderr,r.stdout)}
 else if(file==='test/projects'||file==='test/blocks'||file==='test/combinations'||file==='test/visual'||file==='test/generated')console.log(r.stdout.trim())
}
for(const t of ['test/icons','test/locale','test/core','test/api','test/beta','test/order','test/blocks','test/combinations','test/visual','test/generated','test/reliability','test/voice'])test(t)
if(process.argv.includes('--projects')){
 const local=path.resolve(root,'..')
 const fixtures=fs.readdirSync(local).filter(f=>f.endsWith('.mblock')).map(f=>path.join(local,f))
 const demo=path.join(local,'referencia-mblock','demo','demo.mblock')
 if(fs.existsSync(demo))fixtures.push(demo)
 if(!fixtures.length)throw Error('Missing .mblock projects')
 test('test/projects',...fixtures)
 const countdown=fixtures.find(f=>/^Ariketa_[^_]+\.mblock$/i.test(path.basename(f)))
 if(!countdown)throw Error('Missing local countdown exercise')
 test('test/loading','../check082.mblock',countdown,'../Praktika_2.2_34.mblock')
 test('test/color',countdown)
 test('test/labels','../check082.mblock')
 test('test/import',...fixtures.filter(f=>/^Ariketa_[^_]+\.mblock$/i.test(path.basename(f))),'../check082.mblock','../Praktika_2.2_34.mblock')
 test('test/parallel')
}
if(failed)process.exitCode=1
