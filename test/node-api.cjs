const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const apiCases=require('./cases.js'),audioProbe=apiCases.audioProbe()
const ctx=vm.createContext({structuredClone,AudioContext:audioProbe.AudioContext})
const src=n=>require('./trace.cjs')(n,fs.readFileSync(path.resolve(__dirname,'..','extension',n),'utf8'))
const scripts=require('../extension/manifest.json').content_scripts.find(s=>!s.world).js
for(const n of scripts.slice(0,-1))vm.runInContext(src(n),ctx,{filename:n})
const api=vm.runInContext(src('simulator.js').split('const host=')[0]+'return {labTrace,resetLab,interpret,sensors,compileGraph,read,expression,rememberListSocket,visualEvent,schoolDevice}})()',ctx)
module.exports={...api,audioProbe}
