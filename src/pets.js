// SPDX-License-Identifier: GPL-3.0-only
const names=['DeepSeek','Codex','Claude','Gemini']
// Native 16 × 12 tiles. No fractional scaling or antialiasing.
function sprite(c,id,t){
 const p=c.getContext('2d'),color=['#578aff','#f5f3ff','#ff8965','#b095ff'][id],white='#f3f5ff',lilac='#b7a1ff'
 const rect=(x,y,w,h,col=color)=>{p.fillStyle=col;p.fillRect(x,y,w,h)}
 p.clearRect(0,0,16,12)
 const u=(t+id*16)%76,blink=u===39||u===40,active=c.parentNode.matches(':hover,.target,.drag')
 const wave=active?Math.floor(t/3)%2:Math.floor(u/9)%2,up=active?1:0
 function eyes(x,y,gap){
   for(let i of [x,x+gap])rect(i,y+(blink?1:0),1,blink?1:2,'#252040')
 }
 switch(id){
 case 0:
   rect(1,6-up,11,5+up);rect(2,5-up,9,1);rect(0,8,1,2)
   rect(11,8,3,2);rect(13,6-wave,2,3+wave);rect(12,5-wave,1,2);rect(15,5-wave,1,2)
   rect(2,10,8,2,'#dceaff');eyes(3,7-up,5)
   if(u>60||active){rect(6,3-wave-up,1,1,'#86d6ff');rect(5,2-wave-up,1,1,white);rect(7,2-wave-up,1,1,white)}
   break
 case 1:
   for(let a of [0,1]){p.save();if(a){p.translate(16,0);p.scale(-1,1)}
     rect(3,3-up,2,3,lilac);rect(2,2-up,1,2,lilac);rect(5,2-up,1,2,lilac)
     rect(0,7-wave,3,2,lilac);rect(1,8-wave,2,2,lilac)
     rect(3,10,3,2);p.restore()}
   rect(2,5-up,12,6+up);rect(4,4-up,8,1);rect(7,5-up,2,1,lilac);eyes(4,7-up,7)
   break
 case 2:
   rect(2,5-up,12,6+up);rect(0,8-up,2,2);rect(14,8-up,2,2)
   for(let j=0;j<4;j++)rect(2+j*3+wave,10,2,2)
   eyes(4,7-up,7);break
 case 3:
   rect(1,6-up,11,5+up);rect(2,10,2,2);rect(9,10,2,2)
   for(let j of [1,9]){rect(j,4-up,3,2);rect(j===1?1:11,3-up,1,1)}
   rect(12,9,3,2);rect(14,5+wave,1,5-wave);rect(13,5+wave,1,1,'#e2c0ff')
   eyes(3,7-up,6);rect(6,9,1,1,'#f6e7ff')
 }
}
