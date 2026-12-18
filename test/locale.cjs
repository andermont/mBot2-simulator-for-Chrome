const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const code=fs.readFileSync('extension/locale.js','utf8')
function setup(initial,lang='zh'){
 const labels={...initial},nodes=[],host={}
 const doc={documentElement:{lang},querySelector:key=>labels[key]?{textContent:labels[key]}:null}
 const ui=vm.runInNewContext(code+'\nrobotUI',{navigator:{language:'en-GB'}})
 function sync(){ui.sync(doc,host,{querySelectorAll:()=>nodes});return host.lang}
 return {labels,nodes,ui,sync}
}
const file='[data-menu-id="leftMenu-FILE"]'
const {ui,labels,nodes,sync}=setup({[file]:' Archivo  ','.target-device button':'Devices'})
assert.equal(sync(),'es')
const button=ui.bind({dataset:{}},()=>ui.t('Cerrar','Close'))
nodes.push(button)
assert.equal(button.textContent,'Cerrar')
delete labels[file]
assert.equal(sync(),'en')
assert.equal(button.textContent,'Close')
delete labels['.target-device button']
assert.equal(sync(),'en')
assert.equal(ui.eventName('@nube left'),'Cloud · left')
assert.equal(ui.eventName('Plegar robot'),'Plegar robot')
assert.equal(ui.message('No se encuentra el evento Datos en Dispositivos.'),'Event Datos not found in Devices.')
assert.equal(ui.message('Bloque no admitido: mi bloque'),'Unsupported block: mi bloque')
assert.equal(ui.message('Fin de @inicio'),'Finished Start')
assert.equal(ui.message('Grabando con el micrófono…'),'Recording with the mic…')
assert.equal(ui.message('constructor'),'constructor')
assert.equal(ui.message('Error de prueba'),'Error de prueba')
labels['.target-sprite button']='Objetos'
assert.equal(sync(),'es')
assert.equal(button.textContent,'Cerrar')
assert.equal(ui.option('tiltleft'),'Hacia la izquierda')
assert.equal(setup({},'es-ES').sync(),'es')
assert.equal(setup({}).sync(),'en')
assert.equal(setup({'[data-menu-id="leftMenu-SAVE"]':'Guardar'}).sync(),'es')
// Catch new untranslated literal diagnostics. Runtime errors and project strings pass through unchanged.
labels[file]='File'
sync()
for(const name of fs.readdirSync('extension').filter(n=>n.endsWith('.js'))){
 const src=fs.readFileSync('extension/'+name,'utf8')
 for(const [,msg] of src.matchAll(/(?:Error|warn)\('([^']+)'\)/g)){
  if(msg!=='Missing local speech')assert.notEqual(ui.message(msg),msg,name+' · '+msg)
 }
}
console.log('Passed · editor language, translated diagnostics and UI updates')
