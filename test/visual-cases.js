// Run the existing independent expectations with the SVG reader instead of compileGraph.
async function visualCases(api,cat,check,fixture,doc){
 const errors=[],summary=[]
 for(const lang of ['ES','EN']){
  const seen=new Set()
  const compileGraph=blocks=>fixture({...api,onFixture:id=>seen.add(id)},blocks,lang,doc)
  const {results,total,errors:issues}=await check({...api,compileGraph},cat)
  const ids=new Set(Object.values(cat).join(' ').split(/\s+/).filter(Boolean))
  const missing=[...ids].filter(k=>!seen.has(k)||!results[k])
  const passed=[...ids].filter(k=>seen.has(k)&&results[k]==='ok').length
  summary.push(lang+' '+passed+'/'+total)
  if(missing.length)errors.push(lang+' missing layouts '+missing.join(' '))
  for(const issue of issues)errors.push(lang+' '+issue)
  if(passed!==total&&!missing.length&&!issues.length)errors.push(lang+' incomplete catalogue')
 }
 const result='Visual catalogue · '+summary.join(' · ')
 if(errors.length)throw Error(result+'\n'+errors.join('\n'))
 return result
}
if(typeof module!=='undefined')module.exports=visualCases
