const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),cp=require('node:child_process')
const cat=require('./catalogo.json')
const base='9de5eb89f84f9cd2d5d30e8645f3e5bbd1f24fea'
const suite=require('./casos.js')
async function run(rev){
 const probe=suite.audioProbe(),ctx=vm.createContext({structuredClone,AudioContext:probe.AudioContext})
 const code=n=>rev?cp.execFileSync('git',['show',rev+':'+n],{cwd:path.dirname(__dirname),encoding:'utf8'}):fs.readFileSync(path.join(__dirname,'..',n),'utf8')
 if(!rev)vm.runInContext(code('educacion.js'),ctx)
 vm.runInContext(code('graph.js'),ctx)
 const api=vm.runInContext(code(JSON.parse(code('manifest.json')).content_scripts.find(s=>s.world!=='MAIN').js.at(-1)).split('const host=')[0]+'return {interpret,sensors,read,expression}})()',ctx)
 return suite({...api,audioProbe:probe,compileGraph:ctx.compileGraph},cat)
}
;(async()=>{
 const [before,now]=await Promise.all([run(base),run()])
 const groups=Object.entries(cat)
 const regressions=Object.keys(before.results).filter(k=>before.results[k]==='ok'&&now.results[k]!=='ok')
 if(regressions.length)throw Error('Regresiones frente a la versión pública '+regressions.join(', '))
 const sets=[['Educativos',groups.filter(([k])=>!['LAN','IA','IoT','Audio'].includes(k)).map(x=>x[1]).join(' ')],['Total',Object.values(cat).join(' ')],...groups]
 const rows=sets.map(([k,s])=>{
 const names=[...new Set(s.split(/\s+/).filter(Boolean))]
 const counts=[before,now].map(r=>names.filter(x=>r.results[x]==='ok').length)
 return [k,names.length,...counts,counts[1]-counts[0]]
 })
 console.table(rows.map(([grupo,tipos,publica,local,cambio])=>({grupo,tipos,publica,local,cambio})))
 if(process.argv.includes('--informe')){
 const lines=['# Comparación de mBot2 Simulator','', 'Se usa la misma batería para la anterior descarga pública 0.9.1 (9de5eb8) y la beta 0.9.4. Un caso positivo comprueba una variante del intérprete. La comparación no incluye los atajos de lectura visual del editor ni garantiza equivalencia física. Hay cuatro bloques duplicados en IA e IoT que se cuentan una vez en el total.', '', '| Grupo | Inventario | 0.9.1 | Local | Cambio |','|---|---:|---:|---:|---:|',...rows.map(r=>'| '+r.join(' | ')+' |'),'','La fila educativa incluye operadores, control, pantalla, LED, eventos, variables, sensores, chasis y puertos de extensión. Audio se contabiliza aparte. Mis bloques depende del proyecto.','', '## Cómo leer el resultado','',
 'Se comprueba al menos un ejemplo por tipo. La prueba de giro se ajustó al menú español de mBlock, donde izquierda se exporta como cw. La referencia pública pasa 32 ejemplos con esa corrección. La batería de combinaciones y las pruebas de navegador se contabilizan aparte.','',
 '- La simulación de sensores usa datos introducidos en el panel. El chasis usa una geometría estimada. Los pines digitales se modelan como 0 y 5 V, y PWM como un valor medio.',
 '- Las pruebas de calibración, modo MakeX, parámetros de chasis y bloqueo verifican cambios de estado virtual. No verifican firmware, fricción, calibración física ni reglas de competición.',
 '- El seguimiento de Panda muestra coordenadas en el simulador. No controla el objeto del escenario. La animación arco iris y la expresión de espera del ultrasonido tienen una representación aproximada.',
 '- Python solo admite llamadas de consola con un literal de texto entre comillas dobles. No se ejecuta código de los archivos. Las posiciones de etiquetas se han comprobado en el centro y por coordenadas.',
 '- La lectura visual depende de los textos en español. La ejecución en el laboratorio usa una interfaz de Chrome simulada. Queda por probar la instalación en Chrome con el editor real y con distintos proyectos abiertos.',
 '', '## Pendientes o sin prueba positiva','',...groups.flatMap(([k,s])=>{let missing=s.split(/\s+/).filter(id=>id&&now.results[id]!=='ok');return missing.length?['- '+k+' — '+missing.join(', ')]:[]})]
 fs.writeFileSync(path.join(__dirname,'COMPARATIVA.md'),lines.join('\n')+'\n')
 }
 if(now.errors.length){console.log(now.errors);process.exitCode=1}
})()
