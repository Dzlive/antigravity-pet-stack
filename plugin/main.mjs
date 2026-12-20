// SPDX-License-Identifier: GPL-3.0-only
// macOS Antigravity plugin. Use the running app's loopback bridge only.
import {readFile,readdir,mkdir,writeFile,rename} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {homedir} from 'node:os'
import {join} from 'node:path'

const home=homedir()
const base=join(home,'.gemini/antigravity')
const daemon=join(base,'daemon')
const state=join(base,'plugin_data/dz-pet-stack')
const stamp=join(state,'last-launch')
const portFile=join(home,'Library/Application Support/Antigravity/DevToolsActivePort')
const overlay=await readFile(new URL('./overlay.js',import.meta.url),'utf8')
let last=await readFile(stamp,'utf8').catch(()=>'')
let active=true, initial=Date.now()
const quiet=process.argv.includes('--quiet-start')
const validPort=n=>Number.isInteger(n)&&n>=1024&&n<=65535
const json=async url=>{
 const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(1250)})
 if(!r.ok)throw Error('Local app not ready')
 return r.json()
}
async function session(){
 const [raw,path]=(await readFile(portFile,'utf8')).trim().split(/\r?\n/)
 const port=Number(raw)
 if(!validPort(port)||!/^\/devtools\/browser\/[a-zA-Z0-9-]+$/.test(path))return
 const address='127.0.0.1:'+port
 const version=await json('http://'+address+'/json/version')
 if(version.webSocketDebuggerUrl!=='ws://'+address+path)return
 const origins=new Set()
 for(const file of await readdir(daemon)){
   if(!/^hub_\d+\.json$/.test(file))continue
   try{
     const {httpPort}=JSON.parse(await readFile(join(daemon,file),'utf8'))
     if(validPort(httpPort))origins.add('http://127.0.0.1:'+httpPort)
   }catch{} // A hub can be replaced during startup.
 }
 const targets=[]
 for(const tab of await json('http://'+address+'/json/list')){
   if(tab.type!=='page'||!/^[-\w]+$/.test(tab.id))continue
   let url
   try{url=new URL(tab.url)}catch{continue}
   if(!origins.has(url.origin)||!/^\/(?:c\/[^/]+|new|home)?\/?$/.test(url.pathname))continue
   targets.push({url:'ws://'+address+'/devtools/page/'+tab.id,origin:url.origin})
 }
 return {targets,key:createHash('sha256').update(path).digest('hex')}
}
// Record a digest only. A plugin restart, window switch or reload must not
// replay the intro. A fresh browser session may reuse the exact same port.
async function remember(key){
 last=key
 await mkdir(state,{mode:0o700,recursive:true})
 const temp=stamp+'.'+process.pid
 await writeFile(temp,key,{mode:0o600})
 await rename(temp,stamp)
}
function visit(target,play,remove){
 return new Promise(resolve=>{
   const ws=new WebSocket(target.url)
   const timer=setTimeout(()=>finish(false),3000)
   function finish(ok){clearTimeout(timer);resolve(ok);ws.close()}
   function call(id,expression){
     ws.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression,returnByValue:true}}))
   }
   const guard='window===window.top && location.origin==='+JSON.stringify(target.origin)
   const id='document.getElementById("dz-pet-studio")'
   const ready=guard+' && !!document.body && !document.hidden && !'+id+' && !!document.querySelector(".surface-composer-card")'
   ws.onerror=()=>finish(false)
   ws.onclose=()=>{clearTimeout(timer);resolve(false)}
   ws.onopen=()=>call(1,remove?guard+' && !!'+id+'?.dispose()':ready)
   ws.onmessage=e=>{
     const msg=JSON.parse(e.data)
     if(!msg.id)return
     const ok=!msg.result?.exceptionDetails&&msg.result?.result?.value===true
     if(msg.id===1&&ok&&!remove&&active){
       call(2,ready+' && ('+overlay.replace('!!window.dzPlayOnce',String(play))+')')
     }else finish(msg.id===2&&ok)
   }
 })
}
async function attach(remove=false){
 const app=await session()
 if(!app)return false
 for(const target of app.targets){
   if(!active&&!remove)return false
   const fresh=last!==app.key
   if(await visit(target,fresh&&!quiet,remove)&&fresh&&!remove)await remember(app.key)
 }
 return last===app.key
}
if(process.argv.includes('--once'))await attach()
else{
 for(const sig of ['SIGINT','SIGTERM'])process.on(sig,async()=>{
   active=false
   try{await attach(true)}finally{process.exit()}
 })
 while(active){
   let done=false
   try{done=await attach()}catch{}
   // Poll quickly while the initial window is being restored, then back off.
   const delay=!done&&Date.now()-initial<30000?240:3500
   if(active)await new Promise(r=>setTimeout(r,delay))
 }
}
