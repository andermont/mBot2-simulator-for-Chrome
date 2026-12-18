import './panel.js'
import {createSpeaker} from './voice/engine.mjs'

const synthesize=createSpeaker()
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
 if(message?.type!=='mbot2-speech'||!sender.tab||sender.id!==chrome.runtime.id||
    !sender.url?.startsWith('https://ide.mblock.cc/'))return
 synthesize(message.text,message.lang).then(pcm=>reply({pcm}),()=>reply({error:true}))
 return true
})
