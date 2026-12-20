// SPDX-License-Identifier: GPL-3.0-only
function mount(live,autoplay){
 const id='dz-pet-studio'
 if(document.getElementById(id))return false
 const host=document.createElement('div')
 host.id=id
 document.body.append(host)
 const root=host.attachShadow({mode:'open'})
 root.innerHTML='<style>'+style+'</style>'+(live?'':'<main><div class="star"></div><h1>Antigravity</h1><button id="replay">↻　重播开场</button></main>')+
   '<aside><canvas></canvas><button id="skip">ESC　跳过</button></aside>'
 const an=intro(root)
 host.dispose=()=>{an.stop();host.remove()}
 if(!live)root.querySelector('#replay').onclick=an.play
 if(autoplay)an.play()
 return true
}
