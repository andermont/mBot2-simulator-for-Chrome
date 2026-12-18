const {spawnSync}=require('node:child_process')
const path=require('node:path'),fs=require('node:fs')
const root=path.dirname(__dirname)
let failed=0
function test(file,...argv){
 const r=spawnSync(process.execPath,[file+'.cjs',...argv],{cwd:root,timeout:45000,encoding:'utf8',windowsHide:true})
 console.log(file,r.status===0?'OK':'FALLO')
 if(r.status!==0){failed++;console.error(r.error||r.stderr,r.stdout)}
 else if(file==='pruebas-cobertura'||file==='test/bloques'||file==='test/combinaciones')console.log(r.stdout.trim())
}
for(const t of ['pruebas','pruebas-api','pruebas-beta','pruebas-orden','test/bloques','test/combinaciones'])test(t)
if(process.argv.includes('--proyectos')){
 const local=path.resolve(root,'..')
 const fixtures=fs.readdirSync(local).filter(f=>f.endsWith('.mblock')).map(f=>path.join(local,f))
 const demo=path.join(local,'referencia-mblock','demo','demo.mblock')
 if(fs.existsSync(demo))fixtures.push(demo)
 if(!fixtures.length)throw Error('Faltan los proyectos .mblock')
 test('pruebas-cobertura',...fixtures)
 test('pruebas-carga')
 test('pruebas-color')
 test('pruebas-etiquetas','../check082.mblock')
 test('pruebas-archivo',...fixtures.filter(f=>/^Ariketa_[^_]+\.mblock$/i.test(path.basename(f))),'../check082.mblock','../Praktika_2.2_34.mblock')
 test('pruebas-paralelo')
}
if(failed)process.exitCode=1
