// SPDX-License-Identifier: GPL-3.0-only
function intro(root,landing=null){
const c=root.querySelector("canvas"),cover=root.querySelector("aside"),skip=root.querySelector("#skip");
const x=c.getContext('2d',{willReadFrequently:false}),symbols='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ')
const ease=v=>(v=Math.max(0,Math.min(1,v)),v*v*(3-2*v))
const PI=Math.PI,T=2*PI,s=Math.sin,k=Math.cos,mix=(a,b,p)=>a+(b-a)*p
const step=(t,a,b)=>ease((t-a)/(b-a))
const models={1:'Hydrogen',2:'Helium',6:'Carbon',10:'Neon',18:'Argon'}
const tiles=symbols.map((sym,i)=>{
 let n=i+1,r=[2,10,18,36,54,86,118].findIndex(b=>n<=b),j=n-[0,2,10,18,36,54,86][r]-1
 if(r===0&&j)j=17;else if((r===1||r===2)&&j>1)j+=10;else if(r>=5&&j>=2){if(j<=16){r+=2.38;j+=.5}else j-=14}
 let X=(j-8.5)*47,Y=(r-4.2)*47,angle=Math.atan2(Y,X),d=Math.hypot(X,Y)
 return {sym,n,X,Y,angle,d,hot:models[n],idx:[1,6,2,10,18].indexOf(n)}
})
// One cubic contour per layer. Each quarter follows the same tip through the turn.
const star=[]
for(let i=0;i<4;i++){
 const a=i*PI/2
 for(const [u,v] of [[0,-150],[7,-150],[10,-144],[12,-136],[30,-61],[61,-30],[136,-12],[144,-10],[150,-7]])
 star.push([u*k(a)-v*s(a),u*s(a)+v*k(a)])
}
const shape=(...rows)=>rows.flatMap(a=>Array.from({length:a.length/2},(_,i)=>a.slice(i*2,i*2+2)))
const finalA=shape(
 [0,-143,35,-143,53,-112,66,-73,87,-9,100,66,136,105,145,116,151,126],
 [151,133,151,146,134,144,121,136,65,100,66,14,0,14,-66,14,-65,100],
 [-121,136,-134,144,-151,146,-151,133,-151,126,-145,116,-136,105,-100,66,-87,-9],
 [-66,-73,-53,-112,-35,-143])
function path(pts){
 let a=new Path2D();a.moveTo(...pts[0])
 for(let i=1;i<pts.length;i+=3)a.bezierCurveTo(...pts[i],...pts[i+1],...pts[(i+2)%pts.length])
 a.closePath();return a
}

function point(f,contour=star){
 let q=f*contour.length/3,j=Math.floor(q),u=q-j,v=1-u
 return [0,1].map(i=>v**3*contour[j*3][i]+3*v*v*u*contour[j*3+1][i]+3*v*u*u*contour[j*3+2][i]+u**3*contour[(j*3+3)%contour.length][i])
}
function glow(X,Y,w,h,rgb,alpha){
 x.save();x.translate(X,Y);x.scale(w,h);let g=x.createRadialGradient(0,0,0,0,0,1)
 for(let [p,f] of [[0,1],[.45,.51],[.78,.1],[1,0]])g.addColorStop(p,'rgba('+rgb+','+(alpha*f)+')')
 x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore()
}
const rand=n=>{let y=s(n*147.28+26.7)*17382.42;return y-Math.floor(y)}

// Cache the element cards before the grid starts moving.
let cards
function atlas(){
 cards=document.createElement('canvas');cards.width=144*16;cards.height=144*9
 const g=cards.getContext('2d')
 for(let {n:slot,sym} of tiles){
 g.setTransform(3,0,0,3,slot%16*144+72,Math.floor(slot/16)*144+72)
 let grad=g.createLinearGradient(-21,-20,20,22)
 grad.addColorStop(0,'#1e2b42');grad.addColorStop(1,'#0b111c')
 g.beginPath();g.roundRect(-21,-21,42,42,5);g.fillStyle=grad;g.fill()
 g.strokeStyle='#475976';g.lineWidth=.85;g.stroke()
 g.fillStyle='#dce9ff';g.font='9px ui-monospace,monospace';g.textAlign='left';g.fillText(slot,-17,-10)
 g.font='500 15px system-ui';g.textAlign='center';g.fillText(sym,0,7)
 }
}
const keys=tiles.filter(q=>q.hot).sort((a,b)=>a.idx-b.idx)
const ordinary=tiles.filter(q=>!q.hot).sort((a,b)=>a.angle-b.angle||a.d-b.d)
const rollStart=3.96,assembly=6.32,split=6.90,lock=7.08
const hits=[4.56,5,5.44,5.88,6.32]
const tint=['255,193,72','159,170,255','253,117,132','97,181,255','75,226,176']
const rollBase=.82,span=assembly-rollStart,tail=3*PI/4-rollBase*span
const omega0=rollBase+tail*11/span
const omega1=(T-(split-assembly)*omega0)/(lock-assembly)
function roll(t){
 const dt=t-rollStart
 return -PI+rollBase*dt+tail*Math.max(0,dt/span)**11
}
function orbit(t){
 if(t<=assembly)return roll(t)-PI/4
 const dt=Math.min(t,split)-assembly
 const angle=-PI/2+dt*(omega0+.5*(omega1-omega0)*dt/(split-assembly))
 if(t<=split)return angle
 const q=t-split
 return angle+q*(omega1+q*(.62+q*.46))
}
function rise(t){
 let h=.14*step(t,4.40,assembly)
 for(let i=0;i<5;i++){
   const at=hits[i]
   h+=[.205,.165,.16,.17,.16][i]*step(t,at-(i===4?.18:.082),at+(i===4?0:.23))
 }
 return Math.min(1,h)
}
function transform(t){
 const angle=orbit(t),lift=rise(t)
 const tilt=1.27*lift**.72-.31*step(t,7.22,9.12)
 return [angle,lift,tilt,mix(1/740,1/1350,lift),1,.9,0,0,t]
}
const mixAngle=(a,b,p)=>a+Math.atan2(s(b-a),k(b-a))*p
function spark(u,v,r,col,a){
 if(a<=.001)return
 x.save();x.globalCompositeOperation='lighter'
 glow(u,v,r*1.4,r*1.4,col,.34*a)
 glow(u,v,r*.34,r*.34,'215,238,255',.95*a)
 glow(u,v,r*2.1,r*.043,col,.6*a)
 x.restore()
}
// Only unlit cards can break apart. The five orbiting cards are drawn above them.
const silver=path(star)

const phase=t=>roll(t)+PI
const clamp=v=>Math.min(1,Math.max(0,v))
function sprite(q,px,py,rot,sx,sy,opacity,edge=0){
 if(opacity<.002||Math.abs(sx)<.001)return
 x.save();x.translate(px,py);x.rotate(rot);x.scale(sx,sy);x.globalAlpha=opacity
 x.drawImage(cards,q.n%16*144,Math.floor(q.n/16)*144,144,144,-24,-24,48,48)
 if(edge>0){
   x.beginPath();x.roundRect(-21,-21,42,42,5)
   x.strokeStyle='rgba(154,205,255,'+Math.min(1,edge)+')';x.lineWidth=1.44;x.stroke()
   x.fillStyle='rgba(138,198,255,'+.14*edge+')';x.fill()
 }
 x.restore()
}
function pulse(t,rgb,amplitude){
 const u=step(t,2.38,3.03)
 if(u>0&&u<1){
   const r=25+u*499,f=amplitude*s(PI*u)
   x.save();x.scale(1,.75);x.globalCompositeOperation='lighter'
   const g=x.createRadialGradient(0,0,0,0,0,r)
   for(const [a,b] of [[0,0],[.6,.016],[.84,.046],[.949,.127],[1,0]])g.addColorStop(a,'rgba('+rgb+','+(b*f)+')')
   x.fillStyle=g;x.fillRect(-r,-r,2*r,2*r);x.restore()
 }
 spark(0,0,96,rgb,step(t,2.316,2.50)*(1-step(t,2.50,2.75))*.80)
}
function table(t){
 if(!cards)atlas()
 if(t<2.50){
   const flatten=step(t,.1,1.9),dim=step(t,1.65,2.4)
   x.save();x.rotate(-.028*(1-flatten))
   for(const q of tiles){
     if(!q.hot&&t>=2.316)continue
     const birth=step(t,.0019*q.d,.69+.0026*q.d)
     if(!birth)continue
     const pop=q.hot?step(t,1.57+q.idx*.142,1.90+q.idx*.142):0
     const sc=(.72+.28*birth)*(.91+.09*flatten)
     sprite(q,q.X,q.Y+(1-birth)*26,.19*(1-birth),sc,sc*(.35+.65*birth),birth*(.95-.28*dim)*(1-pop))
   }
   x.restore()
 }
 if(t<2.316)return
 crystal(t)
}
function frameStar(t){
 x.rotate(phase(t));x.scale(.84,.84)
}
function lineGlow(p,rgb,v,w){
 x.save();x.globalCompositeOperation='lighter';x.lineCap=x.lineJoin='round'
 x.strokeStyle='rgb('+rgb+')'
 for(const [size,fade] of [[12,.053],[4.5,.17],[1,.8]]){
   x.globalAlpha=clamp(v*fade);x.lineWidth=size*w;x.stroke(p)
 }
 x.restore()
}


// Cut the actual cubic silhouette into 113 contiguous facets. Each region
// is the portion closer to its seed than to any other seed.
function facets(){
 const rim=Array.from({length:320},(_,i)=>point(i/320).map(z=>z*.84))
 const halton=(n,b)=>{let v=0,j=1;while(n){v+=(n%b)/(j*=b);n=Math.floor(n/b)}return v}
 const centers=[[0,0]]
 for(let j=0;j<4;j++)for(const r of [103,78]){
   centers.push([r*k(j*PI/2),r*s(j*PI/2)])
 }
 for(let j=1;centers.length<ordinary.length;j++){
   const u=(halton(j,2)-.5)*183,v=(halton(j,3)-.5)*183
   const a=Math.abs(u),b=Math.abs(v)
   if((a/116)**.54+(b/116)**.54<1)centers.push([u,v])
 }
 let cells
 for(let pass=0;pass<4;pass++){
   cells=centers.map(([u,v],i)=>{
     let pts=rim
     for(let j=0;j<centers.length;j++){
       if(j===i)continue
       const [a,b]=centers[j],dx=a-u,dy=b-v,m=(a*a+b*b-u*u-v*v)*.5
       let out=[],p=pts[pts.length-1],s0=p[0]*dx+p[1]*dy-m
       for(const e of pts){
         const f=e[0]*dx+e[1]*dy-m
         if((s0>0)!==(f>0)){
           const r=s0/(s0-f)
           out.push([mix(p[0],e[0],r),mix(p[1],e[1],r)])
         }
         if(f<=0)out.push(e)
         p=e;s0=f
       }
       pts=out
     }
     let sum=0,X=0,Y=0
     for(let j=0;j<pts.length;j++){
       const a=pts[j],b=pts[(j+1)%pts.length],d=a[0]*b[1]-a[1]*b[0]
       sum+=d;X+=(a[0]+b[0])*d;Y+=(a[1]+b[1])*d
     }
     const cx=X/(3*sum),cy=Y/(3*sum)
     return {cx,cy,verts:pts.map(([a,b])=>[a-cx,b-cy])}
   })
   cells.forEach(({cx,cy},i)=>{centers[i]=[cx,cy]})
 }
 cells.sort((a,b)=>Math.atan2(a.cy,a.cx)-Math.atan2(b.cy,b.cx))
 // Pair nearby sources and destinations, minimizing unnecessary crossings.
 for(let p=0;p<14;p++){
   let same=true
   for(let i=0;i<cells.length;i++)for(let j=0;j<i;j++){
     const a=ordinary[i],b=ordinary[j],f=cells[i],g=cells[j]
     if((a.X-b.X)*(f.cx-g.cx)+(a.Y-b.Y)*(f.cy-g.cy)<0){
       cells[i]=g;cells[j]=f;same=false
     }
   }
   if(same)break
 }
 return cells.map(({cx,cy,verts},i)=>{
   const q=ordinary[i],seed=rand(17*i+3),p=rand(41*i+1),d=Math.hypot(cx,cy)/120
   const az0=Math.atan2(q.Y*1.46,q.X),az=mixAngle(az0,Math.atan2(cy,cx),.32)+(.16+seed*.16)
   const r=195+193*d+102*rand(i*8)
   const launch=2.36+.00050*q.d+seed*.044
   return {q,cx,cy,verts,seed,p,launch,apex:2.80+.19*rand(7*i)+d*.09,
     burst:3.035+.087*d+.066*p,flip:.45+.34*seed,spin:(p-.5)*2.25,
     ox:1.15*r*k(az),oy:r*s(az)*.777,oz:590*(rand(i*23)-.50)}
 })
}
// Cache the four local light falloffs once, including the white fracture core.
let haloAtlas
function cacheLights(){
 haloAtlas=document.createElement('canvas')
 haloAtlas.width=512;haloAtlas.height=128
 const b=haloAtlas.getContext('2d')
 function light(l,r,rgb,a){
   const mid=l*128+64
   const grad=b.createRadialGradient(mid,64,0,mid,64,r)
   for(const [pos,f] of [[0,1],[.45,.51],[.78,.1],[1,0]])grad.addColorStop(pos,'rgba('+rgb+','+a*f+')')
   b.fillStyle=grad;b.fillRect(mid-64,0,128,128)
 }
 light(0,64,'90,121,255',1);light(1,64,'75,178,255',1)
 light(2,64,'199,237,255',1);light(3,64,'141,200,255',.62)
 b.globalCompositeOperation='lighter';light(3,19,'237,248,255',.95)
}
function chipLight(u,v,r,slot,a){
 if(a<.001)return
 x.save();x.globalAlpha=a;x.globalCompositeOperation='lighter'
 x.drawImage(haloAtlas,128*slot,0,128,128,u-r,v-r,r*2,r*2)
 x.restore()
}
// Bake each face in material coordinates. The runtime projects three texture
// layers per chip instead of clipping and shading every polygon on every frame.
let faceAtlas
const cell=96
function bakeFaces(){
 faceAtlas=document.createElement('canvas')
 faceAtlas.width=16*cell;faceAtlas.height=24*cell
 const b=faceAtlas.getContext('2d')
 shards.forEach((o,i)=>{
   const {verts,seed}=o
   const half=Math.max(...verts.flatMap(([a,b])=>[Math.abs(a),Math.abs(b)]))+1.3
   const col=i%16*cell,row=Math.floor(i/16)*cell
   o.texture={col,row,half}
   const face=new Path2D()
   for(const [a,b] of verts)face.lineTo(a,b)
   face.closePath()
   for(let l=0;l<3;l++){
     b.save();b.translate(col+.5*cell,row+cell*(.5+l*8));b.scale(.5*cell/half,.5*cell/half)
     b.lineJoin='round'
     if(l===0){
       const g=b.createLinearGradient(-8,-12,9,8),blue=seed<.37
       g.addColorStop(0,blue?'#6e96ea':'#b4f2fe');g.addColorStop(.36,blue?'#494d9b':'#336299')
       g.addColorStop(.53,blue?'#232460':'#142955');g.addColorStop(.91,blue?'#999cf4':'#82dfff');g.addColorStop(1,'#dce8ff')
       b.fillStyle=g;b.fill(face)
       b.save();b.clip(face)
       const h=b.createLinearGradient(-9,-3.1,6,1.9)
       for(const [offset,color] of [[0,'#8dfaff00'],[.41,'#ccf6ff44'],[.52,'#fffaffda'],[.59,'#ecfaff1a'],[.69,'#89c5ff66'],[1,'#787ffe00']])h.addColorStop(offset,color)
       b.fillStyle=h;b.fill(face)
       b.lineWidth=1.7;b.strokeStyle='rgba(139,207,255,.41)';b.stroke(face)
       b.restore()
       b.lineWidth=.64;b.strokeStyle='rgba(202,245,255,.88)';b.stroke(face)
     }else if(l===1){
       b.fillStyle='#dbf0ff';b.fill(face)
     }else{
       b.clip(face);b.strokeStyle='#f4fdff';b.lineWidth=.42;b.beginPath()
       for(let j=0;j<4;j++){
         const a=j*PI/2+seed*T
         b.moveTo(0,0);b.lineTo(2.45*k(a+.22),2.45*s(a+.22));b.lineTo(half*1.5*k(a),half*1.5*s(a))
       }
       b.stroke()
     }
     b.restore()
   }
 })
}
// Keep the front-face launch. At the top of the flight let the face keep
// rolling, but brake its translation before it can return as a solid.
function shardPose(o,t){
 const up=step(t,o.launch,o.apex)
 const spinTime=Math.max(0,t-2.925)
 const inertia=t-spinTime+.062*(1-Math.exp(-spinTime/.062))
 const dock=step(inertia,o.apex-.105,3.43+.50*Math.hypot(o.cx,o.cy)/120+.093*o.p)
 const z=up*(1-dock)*o.oz
 const phi=.4*dock-.14*(1-up)+.34*spinTime*step(t,2.925,3.07)
 const az=o.ox*k(phi)-o.oy*s(phi),bz=o.ox*s(phi)+o.oy*k(phi)
 const angle=phase(t),sn=s(angle),cs=k(angle)
 const u=mix(mix(o.q.X,az,up),o.cx*cs-o.cy*sn,dock)
 const v=mix(mix(o.q.Y,bz,up),o.cy*cs+o.cx*sn,dock)
 const turn=PI*(o.flip*up+(1-o.flip)*mix(dock,.83,step(t,2.926,o.burst)))
 const pitch=(o.seed-.5)*1.61*(1-dock)*up
 const spin=o.spin*up*(1-dock)+angle*dock+.44*spinTime
 const perspective=880/(880-z),sc=(1.90-.90*dock)*perspective
 return {o,up,dock,z,u,v,spin,pitch,turn,perspective,sc,px:(u*k(spin)+v*s(spin))/880}
}
function projectChip(p,a,b){
 const dx=a*p.sc,dz=dx*s(p.turn)+b*p.sc*s(p.pitch),ratio=880/(880-dz),side=k(p.turn)
 return [(-dx*side+p.px*dz*(1+side))*ratio,b*p.sc*k(p.pitch)*ratio]
}
function crystal(t){
 pulse(t,'162,204,255',.84)
 if(t<3.34){
   const field=shards.filter(o=>t<o.burst+.056).map(o=>shardPose(o,t)).sort((a,b)=>a.z-b.z)
   for(const frame of field){
     const {o,up,dock,u,v,spin,pitch,turn,perspective}=frame
     const {q,p}=o
     const dt=t-o.burst,charge=step(dt,-.076,.008),erode=step(dt,0,.056)
     const light=s(turn)**5,side=k(turn)
     if(side>0){
       const scale=(1-.28*up)*perspective
       sprite(q,u,v,spin,scale*side,scale*k(pitch),.95-.28*step(t,1.65,2.40)+.24*up,.83*up)
       if(light>.075)chipLight(u,v,21*perspective,3,.32*light)
       continue
     }
     const spec=Math.max(0,k(p*4+turn*4+spin*1.4))**10
     const alpha=Math.min(1,.76+.34*dock)*(1-erode)
     const {col,row,half}=o.texture
     const [ax,ay]=projectChip(frame,1,0),[bx,by]=projectChip(frame,0,1)
     const paint=(layer,a)=>{
       if(a<.005)return
       x.globalAlpha=alpha*a
       x.drawImage(faceAtlas,col,row+layer*8*cell,cell,cell,-half,-half,2*half,2*half)
     }
     x.save();x.translate(u,v);x.rotate(spin)
     x.transform(Math.max(.038,ax),ay,bx,by,0,0)
     paint(0,1)
     paint(1,clamp(.24*spec+.4*light+.76*charge))
     paint(2,charge*.84)
     x.restore()
     if(light>.05||spec>.15)chipLight(u,v,20*perspective,3,(.29*light+.31*spec)*(1-erode))
   }
 }
 if(t>2.99)drawGrains(t)
}
// Freeze a chip's actual camera projection at fracture. Triangulate its face
// so every spark has both a material source and a place in the rotating star.
let shards, grains, flecks
function prepareGrains(){
 shards=facets()
 bakeFaces();cacheLights()
 grains=[]
 flecks=document.createElement('canvas')
 flecks.width=4*64;flecks.height=64
 const brush=flecks.getContext('2d')
 ;['48,100,255','68,201,255','145,132,255','192,230,255'].forEach((rgb,i)=>{
   const u=i*64+32
   const light=brush.createRadialGradient(u,32,0,u,32,32)
   for(const [r,color] of [[0,'#fff'],[.05,i>=2?'#f2fbff':'rgb('+rgb+')'],[.147,'rgb('+rgb+')'],[.235,'rgba('+rgb+',.33)'],[.46,'rgba('+rgb+',.067)'],[1,'rgba('+rgb+',0)']])light.addColorStop(r,color)
   brush.fillStyle=light;brush.fillRect(i*64,0,64,64)
 })
 for(const o of shards){
   const frame=shardPose(o,o.burst),sn=s(frame.spin),cs=k(frame.spin)
   let area=0
   const fans=o.verts.map(([x1,y1],j)=>{
     const [x2,y2]=o.verts[(j+1)%o.verts.length]
     area+=.5*Math.abs(x1*y2-y1*x2)
     return {x1,y1,x2,y2,limit:area}
   })
   const count=Math.round(14+.32*area)
   for(let j=0;j<count;j++){
     let seed=15000*o.q.n+j*32
     const random=()=>rand(++seed)
     const pick=(j+random())*area/count
     const {x1,y1,x2,y2}=fans.find(f=>f.limit>=pick)
     const edge=random(),d=Math.sqrt(random())
     const a=mix(x1,x2,edge)*d,b=mix(y1,y2,edge)*d
     const [du,dv]=projectChip(frame,a,b)
     const dx=cs*du-sn*dv,dy=sn*du+cs*dv
     const gx=o.cx+a,gy=o.cy+b,rad=Math.hypot(gx,gy)/126
     const phi=Math.atan2(dy,dx)+(random()-.5)*1.41
     const energy=random(),vz=(random()-.5)*.61
     const dist=(14+106*energy**1.7)*frame.perspective
     const born=o.burst+.024*random(),start=born+.122+.118*random()
     const arrival=3.626+.287*rad+.168*random()
     const size=.64+random()**3*1.82
     grains.push({
       u:frame.u+dx,v:frame.v+dy,gx,gy,
       vx:dist*k(phi)+frame.u*.075-frame.v*.061,
       vy:dist*s(phi)+frame.v*.075+frame.u*.061,
       vz,born,start,arrival,size,turn:.153+.18*random(),
       sprite:Math.floor(4*random())*64,twinkle:random()*T,
       trail:size>1.55||energy>.91
     })
   }
 }
 try{submitDust=particleLayer()}catch(err){console.warn("Particle renderer",err)}
}
// Submit the same dot atlas and motion trails in two batches. A separate,
// prewarmed layer keeps thousands of additive draws out of the UI canvas.
let submitDust
function particleLayer(){
 const layer=document.createElement('canvas')
 const gl=layer.getContext('webgl2',{alpha:true,antialias:false,depth:false,premultipliedAlpha:true})
 if(!gl)return null
 const program=gl.createProgram()
 const vs=`#version 300 es
 layout(location=0) in vec4 data;
 uniform vec3 view;
 flat out float tex;
 void main(){
   gl_Position=vec4(data.x*view.x,-data.y*view.y,0.,1.);
   gl_PointSize=max(1.,data.z*view.z);
   tex=data.w;
 }`
 const fs=`#version 300 es
 precision highp float;
 flat in float tex;
 uniform sampler2D atlas;
 uniform float streak;
 out vec4 color;
 void main(){
   if(tex<0.)color=vec4(vec3(.424,.69,1.)*streak,1.);
   else color=texture(atlas,vec2((tex+gl_PointCoord.x)*.25,gl_PointCoord.y));
 }`
 for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const shader=gl.createShader(type)
   gl.shaderSource(shader,source);gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader))
   gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const view=gl.getUniformLocation(program,'view'),streak=gl.getUniformLocation(program,'streak')
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,flecks)
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0)
 layer.addEventListener('webglcontextlost',()=>{submitDust=null},{once:true})
 const vertices=new Float32Array(12*grains.length)
 const lineStart=grains.length*4
 let n=0,m=lineStart
 function send(warm=false){
   if(n===0)return
   const w=c.width,h=c.height,z=Math.min(w/1090,h/697)
   if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;gl.viewport(0,0,w,h)}
   gl.clear(gl.COLOR_BUFFER_BIT)
   gl.uniform3f(view,2*z/w,2*z/h,2*z);gl.uniform1f(streak,.29*z)
   gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STREAM_DRAW)
   gl.drawArrays(gl.POINTS,0,n/4)
   gl.drawArrays(gl.LINES,lineStart/4,(m-lineStart)/4)
   n=0;m=lineStart
   if(!warm){x.save();x.resetTransform();x.drawImage(layer,0,0);x.restore()}
 }
 const dot=(u,v,r,i)=>{vertices[n++]=u;vertices[n++]=v;vertices[n++]=r;vertices[n++]=i/64}
 const line=(u,v)=>{vertices[m++]=u;vertices[m++]=v;vertices[m++]=0;vertices[m++]=-1}
 dot(0,0,4,0);line(0,0);line(4,4);send(true)
 return {dot,line,send}
}
function drawGrains(t){
 const fade=1-step(t,3.952,4.15)
 if(fade<=0)return
 x.save();x.globalCompositeOperation='lighter'
 for(const o of shards){
   const dt=t-o.burst
   if(dt<-.046||dt>.202)continue
   const f=shardPose(o,o.burst)
   const a=step(dt,-.046,.014)*(1-step(dt,.014,.202))
   chipLight(f.u,f.v,47,o.seed<.41?0:1,.225*a)
   chipLight(f.u,f.v,11,2,.68*a*a)
 }
 const sn=s(phase(t)),cs=k(phase(t))
 const coalesce=step(t,3.48,3.968)
 glow(0,0,247,221,'67,134,255',.23*coalesce*fade)
 x.globalAlpha=fade
 x.beginPath()
 for(const g of grains){
   const age=t-g.born
   if(age<=0)continue
   // A ballistic impulse with drag. The material drifts before the field pulls
   // it inward. The transverse component decays to zero at both endpoints.
   const impulse=1-Math.exp(-13.3*age)
   const q=clamp((t-g.start)/(g.arrival-g.start)),pull=q*q*(3-2*q)
   const gx=g.gx*cs-g.gy*sn,gy=g.gy*cs+g.gx*sn
   const dx=g.u+impulse*g.vx-gx,dy=g.v+impulse*g.vy-gy
   const arc=g.turn*s(PI*pull)
   const u=gx+dx*(1-pull)-dy*arc,v=gy+dy*(1-pull)+dx*arc
   const scale=1+g.vz*impulse*(1-pull)
   const shimmer=1+.154*s(age*21+g.twinkle)
   const r=g.size*scale*shimmer*(5.55-3.10*pull)*Math.min(1,age*54)
   if(submitDust)submitDust.dot(u,v,r,g.sprite)
   else x.drawImage(flecks,g.sprite,0,64,64,u-r,v-r,r*2,r*2)
   if(g.trail&&pull<.999){
     const f=.017*6*q*(1-q)/(g.arrival-g.start)
     const b=.014*13.3*(1-impulse)
     const z=PI*g.turn*k(PI*pull)
     const a=u+f*(dx+z*dy)-b*g.vx,h=v+f*(dy-z*dx)-b*g.vy
     if(submitDust){submitDust.line(u,v);submitDust.line(a,h)}
     else{x.moveTo(u,v);x.lineTo(a,h)}
   }
 }
 if(submitDust)submitDust.send()
 else{x.lineWidth=.82;x.strokeStyle='rgba(108,176,255,.37)';x.stroke()}
 if(coalesce>0){
   x.save();frameStar(t)
   lineGlow(silver,'165,219,255',.6*step(t,3.845,4.03)*fade,1.1)
   x.clip(silver)
   glow(0,0,184,184,'126,193,255',.36*step(t,3.675,3.98)*fade)
   x.restore()
 }
 x.restore()
}

function joinPoint(i,t){
 const [turn,lift,tilt,lens,,size]=transform(t)
 const phi=[PI/4,0,PI*.75,PI*1.25,-.54][i]+turn
 const foot=i!==1&&i!==4
 const r=foot?mix(131,178*size,lift):i===4?48:7
 const z=(foot?-116:i===4?109:138)*lift
 const d=1-lens*(r*s(phi)*s(tilt)+z*k(tilt))
 const sizeOnScreen=.84+.16*lift+.064*step(t,6.12,6.9)
 return [r*k(phi)/d*sizeOnScreen,((r*s(phi)*k(tilt)-z*s(tilt))/d+12*s(PI*lift))*sizeOnScreen]
}
function hero(i,t){
 const {X,Y}=keys[i],h=1.62+i*.142,pop=step(t,h-.05,h+.28)
 const u=step(t,2.47+.018*i,3.63+.053*i)
 const dt=t-3.96
 const theta=PI*.89+i*T/5+.91*dt+.074*dt*dt
 const rad=286+8*step(t,4,6.3)+8*s(t*4+i)
 const ax=rad*k(theta),ay=rad*(.805+.058*rise(t))*s(theta)-4*rise(t)
 const swing=s(PI*u)
 let px=mix(X,ax,u)+[-68,-66,-3,64,78][i]*swing
 let py=mix(Y+[0,0,-17,0,19][i]*pop,ay,u)+[-125,-98,-80,82,224][i]*swing
 const q=Math.max(0,Math.min(1,(t-hits[i]+.38)/.38))
 const pull=q*q*(1.9-.9*q)
 const spin=u*(.13*s(theta*2)+.07*s(i+3*t))+.67*pull
 if(q>0){
   const [a,b]=joinPoint(i,t)
   const dx=a-px,dy=b-py,bow=s(PI*pull)*.12
   px+=dx*pull+dy*bow;py+=dy*pull-dx*bow
 }
 const size=(1+.095*pop+.13*step(t,2.38,2.87)+(.24+.1*s(theta))*u+.11*s(PI*pop))*(1-pull**2)
 return {px,py,size,spin,pull,pop,h}
}
function infall(t){
 for(let i=0;i<5;i++){
   const hit=hits[i],dt=t-hit
   if(dt<-.77||dt>.34)continue
   const col=tint[i],[a,b]=joinPoint(i,t),force=step(dt,-.75,-.10)*(1-step(dt,.0,.17))
   x.save();x.globalCompositeOperation='lighter';x.lineCap='round'
   if(force>0){
     const lead=Math.min(t,hit),p=hero(i,lead),o=hero(i,lead-.25)
     const g=x.createLinearGradient(p.px,p.py,o.px,o.py)
     g.addColorStop(0,'rgb('+col+')');g.addColorStop(1,'rgba('+col+',0)')
     x.strokeStyle=g;x.beginPath()
     for(let j=0;j<=20;j++){
       const h=hero(i,lead-.25*j/20);x.lineTo(h.px,h.py)
     }
     for(const [w,v] of [[13,.07],[5,.16],[1.45,.83]]){x.globalAlpha=force*v;x.lineWidth=w;x.stroke()}
   }
   if(dt>-.035){
     const f=step(dt,-.035,.03)*(1-step(dt,.03,.32)),q=Math.max(0,dt/.33)
     x.globalAlpha=1;spark(a,b,60,col,f*.82)
     x.strokeStyle='rgb('+col+')';x.globalAlpha=f*.84;x.lineWidth=1.1
     x.beginPath();x.arc(a,b,7+48*(1-(1-Math.min(1,q))**3),0,T);x.stroke()
     for(let j=0;j<22;j++){
       const phi=T*rand(i*37+j),r=(10+95*rand(117+j))*q**.66
       const d=(1-.6*q)*(1+2.2*rand(j+50))
       x.fillStyle=j%3?'rgb('+col+')':'#ecf7ff'
       x.fillRect(a+r*k(phi),b+r*s(phi),d,d)
     }
   }
   x.restore()
 }
}

function card(i,t){
 if(t>=hits[i])return
 const {n,sym,hot}=keys[i],{px,py,size,spin,pull,pop,h}=hero(i,t)
 if(!pop||size<.04)return
 const col=tint[i],pulse=s(PI*pop)
 x.save();x.translate(px,py)
 glow(0,0,62*size,62*size,col,(.19+.18*pulse+.30*pull)*pop)
 x.rotate(spin);x.scale(size,size)
 x.globalAlpha=pop
 x.beginPath();x.roundRect(-21,-21,42,42,5.6)
 const bg=x.createLinearGradient(-14,-22,14,24)
 bg.addColorStop(0,'rgba('+col+',.74)');bg.addColorStop(.45,'rgba('+col+',.21)');bg.addColorStop(.72,'rgba('+col+',.16)');bg.addColorStop(1,'rgba('+col+',.49)')
 x.fillStyle='#11182e';x.fill();x.fillStyle=bg;x.fill()
 x.lineWidth=1.25;x.strokeStyle='rgb('+col+')';x.stroke()
 const hi=x.createLinearGradient(-20,-20,20,20);hi.addColorStop(0,'#ffffffcc');hi.addColorStop(.5,'#ffffff00');hi.addColorStop(1,'#ffffff94')
 x.strokeStyle=hi;x.lineWidth=.9;x.stroke()
 x.save();x.clip()
 const sweep=100*step(t,h+.05,h+.67)-48
 const g=x.createLinearGradient(sweep-10,8,sweep+9,-2)
 g.addColorStop(0,'#ffffff00');g.addColorStop(.55,'#ffffff47');g.addColorStop(1,'#ffffff00')
 x.fillStyle=g;x.fillRect(-24,-24,48,48)
 x.fillStyle='rgba(255,255,255,'+(.32*pulse+.79*pull**2)+')';x.fillRect(-24,-24,48,48)
 x.restore()
 x.globalAlpha*=1-step(pull,.56,.9)
 x.fillStyle='#fff';x.font='600 7.6px monospace';x.fillText(n,-17,-10)
 x.font='550 16px system-ui';x.textAlign='center';x.fillText(sym,0,8)
 x.restore()
 const label=pop*(1-step(t,2.42,2.78))
 if(label>0){
   x.save();x.globalAlpha=label;x.font='500 11px system-ui';x.textAlign=i===0?'left':'right'
   const edge=px+(i===0?1:-1)*(23*size+7)
   glow(edge+(i===0?48:-43),py,80,26,'3,8,20',.98)
   x.fillStyle='#f3f6ff';x.fillText('Gemini '+hot,edge,py+3);x.restore()
 }
}


// A section at a given Z is circular above the arch, then splits into four
// arcs. Their end points are (inner,outer) and (outer,inner). This makes
// their final orthographic silhouette coincide with the neon path.
function geometry(){
 const boundary=[]
 for(let j=0;j<15;j+=3)for(let n=0;n<=200;n++){
   const u=n/200,v=1-u
   boundary.push([0,1].map(i=>v*v*v*finalA[j][i]+3*v*v*u*finalA[j+1][i]+3*v*u*u*finalA[j+2][i]+u*u*u*finalA[j+3][i]))
 }
 const bottom=boundary.reduce((i,p,j)=>p[1]>boundary[i][1]?j:i,0)
 const outer=boundary.slice(0,bottom+1),inner=boundary.slice(bottom).reverse()
 function radius(arr,y){
   if(y<arr[0][1])return 0
   let i=1;while(i<arr.length-1&&arr[i][1]<y)i++
   let a=arr[i-1],b=arr[i];return mix(a[0],b[0],(y-a[1])/Math.max(.000001,b[1]-a[1]))
 }
 function starRadius(phi){
   let l=0,r=.125
   for(let i=0;i<20;i++){const h=(l+r)/2,[u,v]=point(h);if(Math.atan2(u,-v)<phi)l=h;else r=h}
   return Math.hypot(...point(l))
 }
 const crown=starRadius(PI/4),arc=40,rows=[]
 for(let i=0;i<=72;i++){
   const f=i/72
   const y=-143+157*s(PI/2*f)**2
   const r=radius(outer,y)
   rows.push({y,r,phi:0,flat:crown*r/radius(outer,14)})
 }
 for(let i=1;i<=88;i++){
   const y=14+(boundary[bottom][1]-14)*s(PI/2*i/88)**2
   const a=radius(inner,y),b=radius(outer,y),phi=Math.atan2(a,b)
   rows.push({y,r:Math.hypot(a,b),phi,flat:starRadius(PI/4-phi)})
 }
 // Smooth the curvature across the foot roots without changing the end silhouette.
 for(const v of rows){
   let total=0,weight=0
   for(let n=0;n<rows.length-1;n++){
     const w=rows[n],g=Math.exp(-((v.y-w.y)**2)/270)*(rows[n+1].y-w.y)
     weight+=g;total+=g*w.r
   }
   v.rounded=mix(v.r,total/weight,step(v.y,-43,-4)*(1-step(v.y,34,74)))
 }
 for(let i=0;i<rows.length;i++){
   const a=rows[Math.max(i-2,0)],b=rows[Math.min(rows.length-1,i+2)]
   rows[i].slope=Math.atan2(b.y-a.y,b.rounded-a.rounded)
   const l=rows[Math.max(i-1,72)],h=rows[Math.min(i+1,rows.length-1)]
   rows[i].edge=i<=72||i===rows.length-1?PI/2:Math.atan2(rows[i].rounded*(h.phi-l.phi),Math.hypot(h.rounded-l.rounded,h.y-l.y))
 }
 const vertices=[],indices=[],facets=10
 function quad(b,w){indices.push(b-w-1,b-w,b,b-w-1,b,b-1)}
 function emit(j,i,n,lip){
   const {r,phi,y,flat,slope,edge,rounded}=rows[i]
   const a=PI/2*j+phi+(PI/2-2*phi)*n/arc
   vertices.push(a,flat,r,-y,slope,rounded,edge*(n===0?1:-1),lip)
   return vertices.length/8-1
 }
 for(let j=0;j<4;j++){
   // Interior, exterior and the semicircular fillet joining them.
   for(let lip of [0,PI])for(let i=0;i<rows.length;i++)for(let n=0;n<=arc;n++){
     let b=emit(j,i,n,lip);if(i&&n)quad(b,arc+1)
   }
   for(let n of [0,arc])for(let i=72;i<rows.length;i++)for(let f=0;f<=facets;f++){
     let b=emit(j,i,n,PI*f/facets);if(i>72&&f)quad(b,facets+1)
   }
 }
 return {rows,vertices:new Float32Array(vertices),indices:new Uint16Array(indices)}
}
const vs=`#version 300 es
precision highp float;
layout(location=0) in vec4 vert;
layout(location=1) in vec4 attrib;
uniform float angle,lift,tilt,lens,blendView,scaleXY,easeIn,finish;
out vec3 position,normal;
out vec2 local;
out float margin;
void main(){
 float phi=vert.x,a=phi+angle;
 float r=mix(vert.y,mix(attrib.y,vert.z,finish)*scaleXY,lift);
 vec3 world=vec3(r*cos(a),-r*sin(a),vert.w*lift);
 float slope=atan(sin(attrib.x)*lift,max(.0001,cos(attrib.x)));
 vec3 er=vec3(cos(a),-sin(a),0.),ea=vec3(-sin(a),-cos(a),0.);
 vec3 N=er*sin(slope)+vec3(0.,0.,cos(slope));
 vec3 D=er*cos(slope)-vec3(0.,0.,sin(slope));
 vec3 B=sin(abs(attrib.z))*D-sign(attrib.z)*cos(attrib.z)*ea;
 vec3 edgeN=cos(attrib.w)*N+sin(attrib.w)*B;
 float thickness=8.4*lift*(1.-finish);
 world+=thickness*(edgeN-N);
 vec3 eye=vec3(world.x,-world.y*cos(tilt)-world.z*sin(tilt),-world.y*sin(tilt)+world.z*cos(tilt));
 // As the star tips toward the horizon, hand its camera to the Z-up view.
 float roll=easeIn;
 vec2 prior=vec2(cos(a-roll),sin(a-roll))*vert.y;
 vec3 old=vec3(prior.x,prior.y*cos(tilt)+6.*tilt/1.16,prior.y*sin(tilt));
 old.xy=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*old.xy;
 eye=mix(old,eye,blendView);
 float p=1.-eye.z*lens;
 eye.y+=p*12.*sin(lift*3.14159265);
 gl_Position=vec4(eye.x/268.,-eye.y/268.,-eye.z/510.,p);
 normal=N+0.64*(edgeN-N);
 position=world;local=vert.y*vec2(cos(phi-.78539816),sin(phi-.78539816));
 margin=attrib.w;
}`
const fs=`#version 300 es
precision highp float;
in vec3 position,normal;
in vec2 local;
in float margin;
uniform float lift,tilt,lens,finish,time;
out vec4 rgba;
vec3 patchColor(vec3 base,vec2 p,vec3 color,float r){
 float a=length(local-p)/r;
 return mix(base,color,1.-smoothstep(.02,1.,a));
}
void main(){
 vec3 flatColor=mix(vec3(.86,.92,1.),vec3(.26,.55,.995),smoothstep(4.97,5.55,time)*.61+.39*smoothstep(5.74,6.,time));
 flatColor=mix(flatColor,patchColor(flatColor,vec2(150.,0.),vec3(1.,.72,.075),190.),smoothstep(4.515,4.68,time));
 flatColor=mix(flatColor,patchColor(flatColor,vec2(0.,150.),vec3(1.,.24,.27),165.),smoothstep(5.395,5.55,time));
 flatColor=mix(flatColor,patchColor(flatColor,vec2(-150.,0.),vec3(.17,.43,.97),166.),smoothstep(5.83,6.,time));
 flatColor=mix(flatColor,patchColor(flatColor,vec2(0.,-150.),vec3(.19,.81,.49),162.),smoothstep(6.16,6.31,time));
 vec3 N=normalize(normal),V=normalize(vec3(0.,-sin(tilt),cos(tilt))-position*lens);
 float lit=dot(N,V);
 float h=clamp((position.z+143.)/286.,0.,1.);
 vec3 body=mix(vec3(.12,.37,.93),vec3(.28,.63,1.),smoothstep(.0,.80,h));
 body=mix(body,vec3(.38,.82,.89),smoothstep(.55,.89,h)*.77);
 body=mix(body,vec3(1.,.725,.13),smoothstep(.74,1.,h));
 float dx=position.x/100.+.014*local.x*(1.-finish);
 float tint=exp(-36.*(h-.79)*(h-.79));
 body=mix(body,vec3(1.,.38,.39),tint*smoothstep(-.55,.84,dx)*.77);
 body=mix(body,vec3(.28,.84,.54),tint*smoothstep(-.5,.78,-dx)*.75);
 body+=vec3(.065,-.024,.028)*clamp(local.x/150.,-1.,1.)*(1.-finish);
 vec3 L=normalize(vec3(-.5,-.62,.75));
 float key=max(dot(N,L),0.);
 float back=1.-smoothstep(.55,2.85,margin);
 float facing=1.-abs(lit);
 float rim=pow(max(0.,facing),3.5);
 float gleam=pow(max(0.,dot(N,normalize(L+V))),19.);
 vec3 shade=body*(.86+.16*key)+vec3(.065,.116,.18)*rim+vec3(.14,.119,.069)*gleam;
 shade=mix(shade*vec3(.54,.64,.79),shade,back);
 float rimBand=exp(-3.*(margin-.93)*(margin-.93));
 shade+=vec3(.18,.22,.34)*rimBand*(.58+.42*key)*(1.-finish);
 float thread=smoothstep(16.,138.,local.y);
 shade+=vec3(.04,.23,.08)*thread*(1.-finish);
 shade+=vec3(.12,.005,.073)*smoothstep(30.,145.,local.x)*(1.-finish);
 float gleam2=pow(max(0.,dot(N,normalize(vec3(-.77,-.51,.33)))),18.);
 shade+=vec3(.07,.15,.17)*gleam2*(1.-finish)*back;
 shade=mix(shade,body,.36*finish);
 vec3 surface=mix(flatColor*(1.+lift*(.29*rim+.15*gleam)),shade,smoothstep(.21,1.,lift));
 float at=clamp(floor((time-4.56)/.44+.17),0.,4.);
 float age=time-(4.56+at*.44);
 float band=exp(-pow(abs(h-clamp(.03+age*3.7,.0,1.0))/.129,2.));
 surface+=vec3(.25,.31,.38)*band*smoothstep(-.016,.036,age)*(1.-smoothstep(.06,.29,age));
 if(time>8.41){
   vec3 cell=floor(vec3(local,position.z)*.41);
   vec3 r=fract(cell*.1031);
   r+=dot(r,r.yzx+33.33);
   float grit=fract((r.x+r.y)*r.z);
   float sweep=1.67*smoothstep(8.41,9.24,time)-.64*h;
   if(grit<sweep)discard;
   surface+=vec3(.31,.54,.88)*(1.-smoothstep(0.,.08,grit-sweep));
 }
 rgba=vec4(surface,1.);
}`
// Canvas-only fallback for hosts without a GPU context. Project the same four
// sectors and paint the farther pair first.
function software(){
 const {rows}=geometry()
 return ([angle,lift,tilt,lens,view,size,roll,end])=>{
   const zones=[0,1,2,3].map(j=>({j,z:s(j*PI/2+PI/4+angle)})).sort((a,b)=>a.z-b.z)
   for(const {j,z} of zones){
     const arc=j*PI/2+angle
     function vertex(row,f){
       const {y,phi,r,flat,rounded}=row,a=arc+phi+(PI/2-2*phi)*f
       const radius=mix(flat,mix(rounded,r,end)*size,lift)
       const depth=radius*s(a)*s(tilt)-y*lift*k(tilt)
       const cx=radius*k(a),cy=radius*s(a)*k(tilt)+y*lift*s(tilt)
       const uu=flat*k(a-roll),vv=flat*s(a-roll)*k(tilt)+6*tilt/1.16
       const d=1-lens*mix(flat*s(a-roll)*s(tilt),depth,view)
       return [mix(uu*k(roll)-vv*s(roll),cx,view)/d,mix(uu*s(roll)+vv*k(roll),cy,view)/d+12*s(PI*lift)]
     }
     let rim=new Path2D()
     rim.moveTo(...vertex(rows[0],0))
     for(let row of rows)rim.lineTo(...vertex(row,0))
     for(let i=rows.length-1;i>=0;i--)rim.lineTo(...vertex(rows[i],1))
     rim.closePath()
     const base=x.createLinearGradient(0,-143*lift,0,143*lift+1)
     base.addColorStop(0,'#ffbb32');base.addColorStop(.23,'#75d5bd');base.addColorStop(.53,'#4e9aff')
     base.addColorStop(1,z<0?'#2856bc':['#7461ed','#43bcff','#276af3','#408aff'][j])
     x.save();x.fillStyle=base;x.strokeStyle=base;x.lineWidth=1+lift*9*(1-end);x.lineJoin='round'
     x.fill(rim);x.stroke(rim);x.restore()
   }
 }
}
let drawCanopy
function warmup(){
 try{drawCanopy=prepare();drawCanopy(transform(6),false)}
 catch(err){console.warn('3D renderer',err);drawCanopy=software()}
}
function prepare(){
 const surface=document.createElement('canvas')
 surface.width=surface.height=896
 const gl=surface.getContext('webgl2',{alpha:true,antialias:true,depth:true,premultipliedAlpha:true})
 if(!gl)return software()
 surface.addEventListener('webglcontextlost',()=>{drawCanopy=software()},{once:true})
 const program=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const shader=gl.createShader(type)
   gl.shaderSource(shader,src);gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader))
   gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const {vertices,indices}=geometry()
 for(const [type,buf] of [[gl.ARRAY_BUFFER,vertices],[gl.ELEMENT_ARRAY_BUFFER,indices]]){
   gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,buf,gl.STATIC_DRAW)
 }
 gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(0)
 gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16);gl.enableVertexAttribArray(1)
 const uniforms=['angle','lift','tilt','lens','blendView','scaleXY','easeIn','finish','time'].map(n=>gl.getUniformLocation(program,n))
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0)
 return (pose,show=true)=>{
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   uniforms.forEach((l,i)=>gl.uniform1f(l,pose[i]))
   gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
   if(show)x.drawImage(surface,-268,-268,536,536)
 }
}
function logo(t){
 const pose=transform(t),[angle,lift,tilt,lens,,size]=pose
 const show=step(t,3.87,4.14)
 const solid=1-step(t,8.76,9.29)
 if(solid<=0)return
 x.save();x.globalAlpha=solid*show
 glow(0,3,321,302,'55,117,249',.08+.14*lift)
 glow(0,-117,196,158,'255,163,74',.13*lift)
 if(lift>0){
   const baseY=167*lift*s(tilt)+40*(1-lift)
   glow(0,baseY,192,24,'60,129,255',.26*lift)
   for(let i=0;i<4;i++){
     const start=angle+PI/4+i*PI*.5,r=mix(150,206*size,lift)
     const tip=f=>{
       const q=start-f*(.53+.42*step(t,6.32,7.7)),v=r+14*f
       const d=1-lens*(v*s(q)*s(tilt)-147*lift*k(tilt))
       return [v*k(q)/d,(v*s(q)*k(tilt)+147*lift*s(tilt))/d+12*s(PI*lift)]
     }
     const [a,b]=tip(0)
     glow(a,b+19,49,6,'68,165,255',.25*lift)
     const g=x.createLinearGradient(a,b,...tip(1))
     g.addColorStop(0,'rgba(102,183,255,.64)');g.addColorStop(1,'rgba(79,158,255,0)')
     x.beginPath();for(let j=0;j<=24;j++)x.lineTo(...tip(j/24))
     x.save();x.strokeStyle=g;x.globalAlpha*=lift
     x.lineWidth=1.36;x.stroke();x.lineWidth=7;x.globalAlpha*=.18;x.stroke();x.restore()
   }
 }
 drawCanopy(pose)
 x.restore()
}
// Each seed records a real point on one of the four rotating mesh sectors
// at release. It carries angular momentum into a widening, rising spiral.
function seeds(count){
 const rows=geometry().rows
 const acc=new Float32Array(count*12)
 for(let i=0;i<count;i++){
   const a=rand(i*18+1),b=rand(i*18+2),j=rand(i*18+3),f=rand(i*18+4)
   const t=split+2.64*a**.60
   const tip=b<.66
   const ribbon=tip&&i%7<2&&t<8.56
   const row=rows[ribbon?157:tip?Math.round(160-33*j**3):Math.round(147*j)]
   const end=step(t,8.25,9.31)
   const r=row.rounded*.90*(1-.78*end)
   const phi=orbit(t)+(i%4)*PI*.5+row.phi+(PI*.5-2*row.phi)*f
   const z=-row.y*(1-.83*end)
   const color=ribbon?[.13,.59,.99]:rand(i*18+11)<.22?[.60,.88,1]:z>58?[1,.68,.25]:z>0?[.21,.81,.99]:i%4===3?[.30,.29,1]:[.055,.35,1]
   acc.set([t,r,phi,z,ribbon?.29+.032*f:rand(i*18+5),ribbon?.11+.05*j:rand(i*18+6),ribbon?.46+.055*f:rand(i*18+7),ribbon?.37:rand(i*18+8),...color,rand(i*18+9)],12*i)
 }
 return acc
}
function makePlume(){
 const layer=document.createElement('canvas'),gl=layer.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false})
 if(!gl)return cpuPlume()
 const vertex=`#version 300 es
 precision highp float;
 layout(location=0) in vec4 base;
 layout(location=1) in vec4 rnd;
 layout(location=2) in vec4 pigment;
 uniform vec2 bounds;
 uniform float now,zoom,ratio;
 out vec4 ink;
 out vec3 axis;
 const float tau=6.2831853;
 vec3 track(float dt){
   float spin=base.x-6.9;
   float omega=6.139+1.24*spin+1.38*spin*spin;
   float spread=smoothstep(6.94,8.82,base.x);
   float free=smoothstep(8.12,9.43,base.x);
   float speed=62.+180.*rnd.y+235.*spread;
   float w=omega*(.46+.21*rnd.z);
   float r=base.y+dt*speed*(.61+.85*rnd.w)+dt*dt*(208.+295.*rnd.x);
   float a=base.z+w*(1.-exp(-1.85*dt))/1.85;
   float lift=dt*(.7+.6*spread);
   float v=(rnd.x-.5)*(196.+379.*spread);
   float z=base.w+lift*(v+147.)+dt*dt*(rnd.w-.72)*220.;
   float pitch=1.27-.31*smoothstep(7.22,9.12,base.x);
   float depth=r*sin(a)*sin(pitch)+z*cos(pitch);
   float k=1./max(.42,1.-depth/1440.);
   vec2 pos=k*vec2(r*cos(a),r*sin(a)*cos(pitch)-z*sin(pitch));
   // The last material leaves the axis as a nearly spherical spray.
   float angle=base.z+6.2831853*rnd.z+w*dt/(1.+2.8*dt);
   float rad=base.y+dt*(153.+754.*rnd.x+350.*dt)*(.45+1.1*rnd.w);
   vec2 bloom=vec2(cos(angle),sin(angle)*.81)*rad;
   pos=mix(pos,bloom,free*smoothstep(.0,.33,dt));
   float flight=smoothstep(9.29,10.02,now);
   float hole=880.*pow(flight,3.);
   pos*=1.+.48*flight+hole/(18.+length(pos));
   return vec3(pos*zoom,k);
 }
 void main(){
   float dt=now-base.x;
   if(dt<0.||dt>1.53){gl_Position=vec4(3.,3.,0.,1.);gl_PointSize=1.;return;}
   vec3 p=track(dt);
   vec2 d=p.xy-track(dt-.008).xy;
   float v=length(d);
   float rise=smoothstep(7.1,9.52,now);
   float fill=smoothstep(8.58,9.68,now);
   float size=(.75+3.5*pow(rnd.z,4.))*(1.+.37*rise+1.15*fill)*clamp(p.z,.68,1.55);
   float hot=smoothstep(.965,1.,pigment.w);
   size*=1.+.84*hot;
   float stretch=1.+min(4.,.31*v/max(size,1.))*(1.-.83*fill);
   float energy=smoothstep(.0,.055,dt)*(1.-smoothstep(.79,1.48,dt))*(.26+.62*rnd.y+.5*hot);
   energy*=.52+.49*rise;
   if(abs(rnd.w-.37)<.00001){
     energy*=(1.-smoothstep(.25,.74,dt))*1.55;
     stretch*=1.52;
   }
   axis=vec3(d/max(.001,v),stretch);
   ink=vec4(pigment.rgb,energy);
   gl_Position=vec4(p.x/bounds.x,-p.y/bounds.y,0.,1.);
   gl_PointSize=clamp(ratio*size*stretch*2.55,1.,84.);
 }`
 const fragment=`#version 300 es
 precision highp float;
 in vec4 ink;
 in vec3 axis;
 out vec4 rgba;
 void main(){
   vec2 q=(gl_PointCoord-.5)*2.;
   float u=dot(q,axis.xy),v=dot(q,vec2(-axis.y,axis.x));
   float r2=u*u+v*v*axis.z*axis.z;
   if(r2>1.)discard;
   float core=exp(-12.*r2);
   float haze=exp(-3.8*r2);
   vec3 col=ink.rgb*(.88*core+.165*haze)+vec3(.53,.68,.86)*pow(core,4.)*.53;
   rgba=vec4(col*ink.a,1.);
 }`
 const prog=gl.createProgram()
 for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh)
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh))
   gl.attachShader(prog,sh);gl.deleteShader(sh)
 }
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog))
 gl.useProgram(prog)
 const N=34800
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,seeds(N),gl.STATIC_DRAW)
 for(let j=0;j<3;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,4,gl.FLOAT,false,48,j*16)}
 const loc=name=>gl.getUniformLocation(prog,name),bounds=loc('bounds'),now=loc('now'),zoom=loc('zoom'),ratio=loc('ratio')
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.clearColor(0,0,0,0)
 return (t,push)=>{
   const w=c.width,h=c.height,z=Math.min(w/1090,h/697)
   if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;gl.viewport(0,0,w,h)}
   gl.clear(gl.COLOR_BUFFER_BIT)
   gl.uniform2f(bounds,.5*w/z,.5*h/z);gl.uniform1f(now,t);gl.uniform1f(zoom,push);gl.uniform1f(ratio,z)
   gl.drawArrays(gl.POINTS,0,N)
   x.save();x.resetTransform();x.globalCompositeOperation='lighter';x.drawImage(layer,0,0);x.restore()
 }
}
function cpuPlume(){
 const points=seeds(7800)
 return (t,push)=>{
   const fill=step(t,8.5,9.7)
   x.save();x.globalCompositeOperation='lighter';x.scale(push,push)
   for(let i=0;i<points.length;i+=12){
     const age=t-points[i];if(age<=0||age>1.4)continue
     const r=points[i+1]+age*(200+730*points[i+4]),a=points[i+2]+age*(3+points[i+6]*4)
     const size=(1+2*points[i+5])*(1+2*fill)
     x.fillStyle=points[i+8]>.9?'#ffbe66':points[i+9]>.67?'#8ae1ff':'#3582ff'
     x.globalAlpha=step(age,0,.1)*(1-step(age,.75,1.4))*.68
     x.fillRect(r*k(a),r*s(a)*(.31+fill*.46)-points[i+3]+(points[i+7]-.5)*age*478,size,size)
   }
   x.restore()
 }
}
let particles
function plume(t,push){
 const u=step(t,6.90,9.26),out=step(t,8.7,9.6)
 x.save();x.globalCompositeOperation='lighter'
 glow(0,22,348+535*out,193+361*out,'25,85,238',.32*u+.22*out)
 glow(0,30,149+185*out,127+146*out,'52,160,255',.42*step(t,8.2,9.08))
 particles(t,push)
 x.restore()
}

let bgCanvas
function draw(t){
 let w=c.width,h=c.height;x.resetTransform()
 if(!bgCanvas||bgCanvas.width!==w||bgCanvas.height!==h){
 bgCanvas=document.createElement('canvas');bgCanvas.width=w;bgCanvas.height=h
 const ctx=bgCanvas.getContext('2d'),g=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.hypot(w,h)*.53)
 g.addColorStop(0,'#101b2e');g.addColorStop(.43,'#0a101d');g.addColorStop(1,'#05070d');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 }
 // Trigger the first texture uploads behind the initial background, before
 // the playback clock starts. Keep the main canvas optimized for display.
 if(!shards){
   prepareGrains()
   x.drawImage(faceAtlas,0,0,96,96,0,0,96,96)
   x.drawImage(haloAtlas,0,0)
 }
 x.drawImage(bgCanvas,0,0);x.translate(w/2,h/2);let z=Math.min(w/1090,h/697);x.scale(z,z)
 if(!drawCanopy)warmup()
 if(!particles){
   try{particles=makePlume();particles(0,1)}catch(e){console.warn(e);particles=cpuPlume()}
 }
 if(t<4.185)table(t)
 const push=.84+.16*rise(t)+.064*step(t,6.12,6.9)+.17*step(t,7,8.97)
 x.save();x.scale(push,push)
 if(t>3.7)logo(t)

 x.restore()
 if(t>=3.76&&t<6.67)infall(t)
 if(t>1.54&&t<hits[4])for(let i=0;i<keys.length;i++)card(i,t)
 if(t>split)plume(t,push)
 // Rendered comparisons show an offline empty session. At runtime the
 // identical dissolve reveals the actual app beneath the overlay instead.
 const exit=exitBlend(t)
 if(landing&&exit){x.resetTransform();x.globalAlpha=exit;x.drawImage(landing,0,0,w,h);x.globalAlpha=1}
}
function exitBlend(t){
 return step(t,9.64,9.96)
}

let frame,ctx=null,release=null,active=false,start=0,muted=false
const audioButton=document.createElement('button')
audioButton.id='audio';audioButton.textContent='静音';cover.append(audioButton)
let tailTimer
function quiet(){clearTimeout(tailTimer);release?.();release=null}
function dismiss(){
 active=false;cancelAnimationFrame(frame)
 cover.style.opacity=0;cover.style.pointerEvents='none';document.removeEventListener('keydown',esc,true)
}
function stop(){dismiss();quiet()}
function finish(){
 // The menu takes input immediately. Only natural completion can ring out.
 dismiss()
 release?.onMenu()
 if(release)tailTimer=setTimeout(quiet,Math.max(0,release.endTime-ctx.currentTime)*1000+50)
}
function esc(e){if(e.key==='Escape'){e.stopPropagation();stop()}}
function sound(){
 if(muted||!active||release)return
 try{
   if(!ctx||ctx.state==='closed')ctx=new AudioContext({latencyHint:'interactive'})
   function launch(){
     if(!active||muted||release||ctx.state!=='running')return
     const delta=(performance.now()-start)/1000
     if(delta>.35)return
     release=score(ctx,ctx.currentTime+.018,hits,'B')
     audioButton.textContent='静音'
   }
   if(ctx.state==='running')launch()
   else{audioButton.textContent='开启声音';ctx.resume().then(launch).catch(()=>{})}
 }catch{audioButton.textContent='开启声音'}
}
audioButton.onclick=()=>{
 if(release){muted=!muted;release.mute(muted);audioButton.textContent=muted?'开启声音':'静音'}
 else{muted=false;play()}
}
function play(){
 stop();document.addEventListener('keydown',esc,true)
 cover.style.transition=''
 cover.style.opacity=1;cover.style.pointerEvents='auto'
 let d=Math.min(2,devicePixelRatio,Math.sqrt(2800000/(innerWidth*innerHeight)))
 c.width=innerWidth*d;c.height=innerHeight*d
 if(!cards)atlas()
 draw(0);active=true;start=performance.now();sound()
 function loop(now){if(!active)return
 let t=Math.max(0,(now-start)/1000)
 draw(t)
 if(t>=9.6&&!landing){
   cover.style.transition='none';cover.style.opacity=1-exitBlend(t)
 }
 if(t<10)frame=requestAnimationFrame(loop);else finish()}
 frame=requestAnimationFrame(loop)
}
skip.onclick=stop;return {play,stop,draw,c}
}
