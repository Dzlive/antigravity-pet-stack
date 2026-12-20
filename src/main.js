// SPDX-License-Identifier: GPL-3.0-only
function mount(live,autoplay){
 const id='dz-pet-studio'
 if(document.getElementById(id))return
 const host=document.createElement('div');host.id=id;document.body.append(host)
 const root=host.attachShadow({mode:'open'})
 root.innerHTML='<style>'+style+'</style>'+(live?'':`<div id="lab"><main>
 <header>✦　ANTIGRAVITY　 /　 05<button id="replay">↻　重播开场</button></header>
 <h1>给小伙伴排排队</h1><p>横着拖动来插队，抬到头顶就能叠放。最右一组从上往下接力，底下的伙伴执行。</p>
 <section><textarea rows="3" placeholder="输入任务试试…" aria-label="任务">帮我规划一个新开场，再制作动画。</textarea><footer><span>✦　<span id="route"></span></span><button id="go">演示接力 ↑</button></footer></section>
 <div id="steps">离线预览 · 只演示顺序，不发送任务</div></main></div>`)+`<div id="dock"><div id="hint" hidden><span></span><button id="apply">写入接力</button><button id="reset" title="恢复初始位置">↺</button></div></div><aside><canvas></canvas><button id="skip">ESC　跳过</button></aside>`
 const $=s=>root.querySelector(s),dock=$('#dock'),hint=$('#hint'),apply=$('#apply'),route=$('#route'),steps=$('#steps'),an=intro(root)
 let towers=[[0],[1],[2],[3]],drag=null,card,unit,height,t=0,busy=false,notice='',position='',page=location.pathname
 let timer,layoutTimer
 const pets=names.map((name,i)=>{let b=document.createElement('button');b.className='pet';b.title=name;b.setAttribute('aria-label',b.title);b.innerHTML='<canvas width="16" height="12"></canvas>';dock.append(b);b.onpointerdown=e=>grab(e,i);b.onpointermove=move;b.onpointerup=release;b.onpointercancel=cancel;b.onlostpointercapture=cancel;return b})
 const order=()=>towers.findLast(a=>a.length).slice().reverse()
 const slot=i=>towers.findIndex(a=>a.includes(i))
 const standard=()=>towers.every((a,i)=>a.length===1&&a[0]===i)
 function reset(){towers=[[0],[1],[2],[3]];notice='';render()}
 function layout(){
 if(!host.isConnected){cleanup();return}
 if(page!==location.pathname){page=location.pathname;cancel();reset()}
 let next=live?[...document.querySelectorAll('.surface-composer-card')].find(a=>a.offsetWidth&&a.querySelector('[contenteditable=true]')):$('section')
 if(!next){cancel();dock.hidden=true;return}
 dock.hidden=false;card=next;let r=card.getBoundingClientRect(),mini=r.width<510
 const sig=[r.top,r.right,mini,innerWidth].join(',')
 if(position===sig)return;cancel();position=sig
 dock.className=mini?'mini':live?'live':'';unit=dock.offsetWidth/4;height=mini||live?16:24
 dock.style.left=(r.right-unit*4-13)+'px';dock.style.top=(r.top+2)+'px';render()
 }
 function render(){
 if(!unit)return
 for(const b of pets)b.classList.remove('target','drag')
 place(towers)
 let chain=order(),line=chain.map(i=>names[i]).join(' → ')
 if(route)route.textContent=line+'　·　'+names[chain.at(-1)]+' 执行'
 hint.hidden=standard()&&!notice;hint.style.bottom=(Math.max(...towers.map(a=>a.length))*height+16)+'px'
 hint.querySelector('span').textContent=notice||line
 apply.hidden=!live;apply.disabled=false
 }
 // Committed columns stay fixed through the gesture. Only the preview moves.
 const marker=document.createElement('span')
 marker.id='insertion';marker.hidden=true;marker.setAttribute('aria-hidden','true')
 dock.append(marker)
 const pad=groups=>Array.from({length:4-groups.length},()=>[]).concat(groups)
 function place(groups){
   groups.forEach((group,j)=>group.forEach((id,l)=>{
     const b=pets[id]
     b.style.left=j*unit+'px';b.style.bottom=l*height+'px';b.style.zIndex=l+1
   }))
 }
 function grab(e,i){
   if(busy||drag||e.button!==0||!e.isPrimary)return
   let b=pets[i],r=b.getBoundingClientRect(),src=slot(i),level=towers[src].indexOf(i)
   // Dragging a base carries its passengers. Lifting an upper pet splits the stack there.
   let held=towers[src].slice(level),rest=towers.map(a=>a.slice())
   rest[src].splice(level)
   drag={i,src,held,rest,x:e.clientX,y:e.clientY,dx:e.clientX-r.x,dy:e.clientY-r.y,p:e.pointerId}
   b.setPointerCapture(e.pointerId);e.preventDefault()
   window.addEventListener('keydown',dragKey,true)
   window.addEventListener('blur',cancel)
 }
 function dragKey(e){
   if(e.key==='Escape'&&drag){e.preventDefault();e.stopPropagation();cancel()}
 }
 function move(e){
   const d=drag
   if(!d||e.pointerId!==d.p)return
   if(!d.active&&Math.hypot(d.x-e.clientX,d.y-e.clientY)<4)return
   d.active=true
   const r=dock.getBoundingClientRect(),left=e.clientX-r.x-d.dx,bot=r.y-e.clientY+d.dy-pets[d.i].offsetHeight
   const center=left/unit+.5,j=Math.max(0,Math.min(3,Math.floor(center))),groups=d.rest.filter(g=>g.length)
   const inside=center>=-.58&&center<=4.48&&bot>=-height*1.8&&bot<=(Math.max(...groups.map(a=>a.length),d.held.length)+1.4)*height
   // Aim at a head to merge. Across the baseline each column is an insertion slot.
   const target=d.rest[j],stack=inside&&target.length&&j!==d.src&&Math.abs(center-j-.5)<.46&&
     bot>=height*(target.length-(d.stack===j ? .67 : .51))
   d.stack=stack?j:null
   d.preview=null
   hint.hidden=true
   marker.hidden=!inside
   for(const b of pets)b.classList.remove('target')
   let resting=d.rest,destination
   if(stack){
     destination=j
     pets[target.at(-1)].classList.add('target')
     d.preview=pad(d.rest.map((g,c)=>c===j?g.concat(d.held):g).filter(g=>g.length))
   }else if(inside){
     // A pointer in the gap lands between its two neighbours, in either direction.
     const first=3-groups.length
     const bias=center>d.src+.5?-.15:.15
     destination=Math.min(3,Math.max(first,Math.floor(center+bias)))
     groups.splice(destination-first,0,[])
     resting=pad(groups)
     d.preview=resting.slice();d.preview[destination]=d.held
   }
   place(resting)
   if(inside){
     marker.className=stack?'above':'between'
     marker.style.left=(destination+.5)*unit+'px'
     marker.style.bottom=(stack?target.length*height:0)+'px'
   }
   d.held.forEach((id,l)=>{
     const b=pets[id];b.classList.add('drag')
     const pull=inside?Math.max(-.34*unit,Math.min(.34*unit,(destination*unit-left)*.62)):0
     b.style.left=(left+pull)+'px';b.style.bottom=(bot+l*height)+'px';b.style.zIndex=20+l
   })
 }
 function release(e){
   if(!drag||drag.p!==e.pointerId)return
   if(drag.active)move(e)
   if(drag.preview){
     towers=drag.preview;notice=''
     if(!live)steps.textContent='离线预览 · 只演示顺序，不发送任务'
   }
   cancel()
 }
 function cancel(e){
   if(!drag||e?.pointerId!=null&&drag.p!==e.pointerId)return
   let {i,p}=drag;drag=null
   window.removeEventListener('keydown',dragKey,true)
   window.removeEventListener('blur',cancel)
   if(pets[i].hasPointerCapture(p))pets[i].releasePointerCapture(p)
   marker.hidden=true
   render()
 }
 function write(){
 let chain=order(),editor=card?.querySelector('[contenteditable=true]'),model=card?.querySelector('[data-testid=model-selector-trigger-label]')?.innerText

 if(!/gemini/i.test(model||'')){notice='请先切换到 Gemini 会话';render();return}
 if(!editor)return
 if(editor.innerText.includes('【宠物接力')){notice='请先撤销旧接力说明';render();return}
 let text=instructions(chain).replace(/\n/g,"　");editor.focus()
 let sel=window.getSelection(),r=document.createRange();r.selectNodeContents(editor);r.collapse(true);sel.removeAllRanges();sel.addRange(r)
 let ok=document.execCommand('insertText',false,text)
 setTimeout(()=>{let done=ok&&editor.innerText.startsWith(text.trimEnd())
 if(done){reset();editor.focus();window.getSelection().collapse(editor,editor.childNodes.length)}
 else{notice='未写入，请检查输入框';render()}},120)
 }
 apply.onclick=write;$('#reset').onclick=()=>{if(!busy)reset()}
 if(!live){
 $('#replay').onclick=an.play
 $('#go').onclick=async()=>{
 busy=true;$('#go').disabled=true;let chain=order()
 for(let [j,i] of chain.entries()){steps.textContent=chain.map((v,l)=>(l<j?'✓ ':l===j?'● ':'○ ')+names[v]+'　'+(l<j?'完成':l>j?'等待':j===chain.length-1?'执行任务':j?'复核方案':'规划任务')).join('\n');let fx=pets[i].animate([{filter:'drop-shadow(0 0 2px #fff)'},{filter:'drop-shadow(0 0 12px #ffc985)'}],{duration:380,iterations:4,direction:'alternate'});await fx.finished}
 steps.textContent='✓　'+chain.map(i=>names[i]).join(' → ')+'　模拟完成';busy=false;$('#go').disabled=false
 }}
 function paint(){if(!document.hidden&&!dock.hidden)pets.forEach((b,i)=>sprite(b.firstChild,i,t));t++}
 function cleanup(){cancel();clearInterval(timer);clearInterval(layoutTimer);an.stop();host.remove()}
 host.dispose=cleanup
 layout();paint();timer=setInterval(paint,95);layoutTimer=setInterval(layout,150)
 if(autoplay)an.play()
 return true
}
