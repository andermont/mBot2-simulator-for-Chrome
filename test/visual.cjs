const api=require('./node-api.cjs'),apiCases=require('./cases.js')
require('./visual-cases.js')(api,require('./catalog.json'),apiCases,require('./visual-fixtures.js'))
 .then(console.log).catch(e=>{console.error(e.message);process.exitCode=1})
