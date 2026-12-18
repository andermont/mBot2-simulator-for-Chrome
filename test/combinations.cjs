const api=require('./node-api.cjs')
require('./combinations.js')(api,require('./examples.json'),require('./visual-fixtures.js'))
 .then(console.log).catch(err=>{console.error(err);process.exitCode=1})
