// SPDX-License-Identifier: GPL-3.0-only
// One continuous, evolving stereo cue shared by the live and offline renderers.
// The picture runs for 10 seconds. The final chord rings over the live menu.
function score(ctx,at,arrivals,variant){
 const end=variant==='B'?11.2:9.98
 const impacts=arrivals||[4.56,5.00,5.44,5.88,6.32]
 const mix=ctx.createGain(),out=ctx.createGain(),cut=ctx.createGain(),dry=ctx.createGain()
 let bus=mix
 const voices=[],rate=ctx.sampleRate
 let seed=853
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223|0)/2147483648)
 const note=n=>440*2**((n-69)/12)
 const automate=(param,points,scale=1,time=0)=>{
   points.forEach(([t,value],i)=>param[i?'linearRampToValueAtTime':'setValueAtTime'](value*scale,at+time+t))
 }
 const link=(...chain)=>chain.slice(1).forEach((node,j)=>chain[j].connect(node))
 const filter=(type,hz,q=.7)=>{
   let f=ctx.createBiquadFilter();f.type=type;f.frequency.value=hz;f.Q.value=q;return f
 }
 // All voices share an airy room and a very soft stereo reflection.
 const hall=ctx.createConvolver(),room=ctx.createGain(),imp=ctx.createBuffer(2,Math.ceil(rate*1.88),rate)
 for(let j=0;j<2;j++){
   let data=imp.getChannelData(j),x=0,early=.037*rate,seed=853+j
   for(let i=0;i<data.length;i++){
     seed=Math.imul(seed,1664525)+1013904223|0
     x+=.49*(seed/2147483648-x)
     const fall=1-i/data.length;data[i]=x*Math.min(i/early,1)*fall*fall*fall*fall
   }
 }
 hall.buffer=imp;room.gain.value=.62
 link(mix,filter('highpass',105),hall,room,dry)
 for(let j of [-1,1]){
   let delay=ctx.createDelay(),pan=ctx.createStereoPanner(),vol=ctx.createGain()
   delay.delayTime.value=j>0?.426:.284;pan.pan.value=j*.82;vol.gain.value=.135
   link(mix,filter('highpass',370),filter('lowpass',4800),delay,pan,vol,dry)
 }
 link(mix,dry,filter('highpass',29),cut,out,ctx.destination)
 // Hold the original mix through 10 s, then fade the hum and its reflections together.
 const release=variant==='B'
   ? [[9.61,1.03],[9.96,.98],[10,.9776],[10.35,.86],[10.72,.49],[10.96,.145],[11.12,.019],[end,0]]
   : [[9.61,1.01],[9.83,.42],[end,0]]
 automate(cut.gain,[[0,0],[.16,1],[2.42,1],[3.26,.85],[4.22,.72],[6.41,.72],[6.9,.9],[7.43,.88],[8.55,1.00],[9.44,1.13],...release],1.81)
 function play(src,start,length,volume,shape,panning,fx=[]){
   let level=ctx.createGain(),pan=ctx.createStereoPanner()
   automate(level.gain,shape,volume,start)
   if(Array.isArray(panning))automate(pan.pan,panning,1,start)
   else pan.pan.value=panning
   link(src,...fx,level,pan,bus)
   src.start(at+start);src.stop(at+start+length+.01);voices.push(src)
 }
 function tone(type,pitch,t,shape,level,pan=0,fx=[]){
   let src=ctx.createOscillator();src.type=type
   if(Array.isArray(pitch))automate(src.frequency,pitch,1,t)
   else src.frequency.value=pitch
   play(src,t,shape.at(-1)[0],level,shape,pan,fx)
 }
 // Airy open voicings. Keep the glass cue above the same D and A as
 // the harmonies move from Dadd9 through G6 and Asus4 back to D.
 function pad(midi,t,end,peak,volume,position){
   let d=end-t,p=peak-t,f=note(midi)
   let env=[[0,0],[p*.42,.4],[p,1],[p+(d-p)*.38,.68],[d,0]]
   for(let side of [-1,1]){
     const hz=f*(1+side*.0019)
     tone('triangle',[[0,hz*.998],[p,hz],[d,hz*1.001]],t,env,volume*.78,position+.38*side,[filter('lowpass',1850)])
     tone('sine',hz*2,t,env,volume*.13,-position+.24*side)
   }
 }
 for(let phrase of [
   [50,0,5.09,1.43,.032,-.06],[57,.01,8.44,2.18,.027,.14],
   [66,.03,4.28,1.6,.019,.23],[76,.32,5.16,2.5,.011,-.35],
   [55,2.18,5.68,3.44,.024,-.1],[62,1.9,6.63,4.81,.024,-.33],
   [71,2.26,5.5,3.87,.014,.21],[69,3.01,8.69,5.62,.016,.22],
   [54,4.14,7.01,5.11,.02,.1],[66,4.04,7.58,5.98,.021,-.36],
   [64,5.01,8.76,6.68,.018,.24],[57,5.23,9.89,7.21,.021,-.11],
   [71,5.75,8.31,6.89,.014,-.14],[74,6.16,9.95,7.73,.012,.32],
   [62,6.41,9.91,8.96,.023,-.22],[66,7.12,9.86,9.24,.018,.17],
   [69,7.26,9.76,9.31,.016,-.17],[78,8.03,9.94,9.5,.011,.26]
 ])pad(...phrase)
 // Glass tones mark the five cells as they light up.
 function glass(m,t,v,pan,attack,d){
   let hz=note(m)
   const env=[[0,0],[attack,1],[attack+.18,.54],[d*.74,.085],[d,0]]
   tone('sine',[[0,hz*.985],[attack,hz],[d,hz*1.001]],t,env,v,pan)
   tone('sine',hz*2.006,t+.01,env,v*.22,-pan)
   tone('sine',hz*3.002,t+.017,env,v*.075,pan*.6)
 }
 const motif=[74,78,81,83,88]
 motif.forEach((m,i)=>glass(m,1.64+i*.142,.065-i*.005,[-.7,.01,.62,.52,.44][i],.095,2.1))
 // Tune each short, round impact to a D major pentatonic voicing.
 // Its soft body settles before the next card meets the star.
 function join(t,m,pan){
   const f=note(m)
   tone('sine',[[0,f*1.62],[.017,f*1.18],[.046,f*1.017],[.105,f],[.27,f*.997]],t,
     [[0,0],[.006,.57],[.014,1],[.036,.71],[.072,.39],[.145,.095],[.214,.023],[.27,0]],.205,pan)
   tone('sine',[[0,f*2.41],[.03,f*2.067],[.084,f*2.006],[.24,f*2]],t,
     [[0,0],[.009,.91],[.036,.43],[.094,.1],[.24,0]],.073,pan*.75)
   tone('sine',f*4.01,t,[[0,0],[.015,.93],[.072,.23],[.18,.035],[.27,0]],.027,pan*.5)
 }
 // On contact five the membrane opens into F#4. The upper partial
 // continues into the existing F#5 glass note instead of bending down.
 function crown(t){
   const f=note(66)
   const pitch=[[0,.942],[.016,.984],[.063,1],[.128,1.001],[.42,1.001]]
   const voice=(multiple,volume,env,pan)=>tone('sine',pitch.map(([dt,r])=>[dt,r*f*multiple]),t,env,volume,pan)
   voice(1,.221,[[0,0],[.006,.58],[.014,1],[.038,.715],[.084,.412],[.167,.14],[.294,.025],[.42,0]],-.12)
   voice(2,.073,[[0,0],[.009,1],[.042,.46],[.104,.19],[.228,.049],[.365,0]],.08)
   voice(4,.024,[[0,0],[.014,1],[.066,.24],[.18,.025],[.3,0]],-.05)
 }
 impacts.forEach((time,i)=>{
   if(i===4&&variant==='B')crown(time)
   else join(time,[50,54,57,59,62][i],[-.25,0,.14,.2,-.16][i])
 })
 // Bloom out of the final contact with a single right-to-left lift.
 glass(78,6.36,.024,.3,.28,1.6)
 glass(81,6.65,.016,-.16,.24,1.43)
 tone('sine',[[0,variant==='B'?note(66):293.66],[.41,440],[.81,587.33]],6.34,[[0,0],[.34,.67],[.64,1],[.81,0]],.013,[[0,.59],[.74,-.62],[.81,-.5]])
 function air(t,length,period,q,volume,env,frequencies,panning){
   const b=ctx.createBuffer(1,Math.floor(rate*period),rate),a=b.getChannelData(0)
   for(let i=0;i<a.length;i++)a[i]=noise()
   const src=ctx.createBufferSource(),f=filter('bandpass',400,q)
   src.buffer=b;src.loop=true
   automate(f.frequency,frequencies,1,t)
   play(src,t,length,volume,env,panning,[f])
 }
 // The same expanding then contracting stereo space surrounds the five
 // tile joins. All branch-specific voices begin at or after 6.90 seconds.
 for(let side of [-1,1]){
   air(0,7.43,.67,.73,.054,[[0,0],[1.6,.31],[2.91,.2],[3.95,.49],[4.23,.06],[6.3,.06],[6.61,.29],[7.06,.21],[7.42,0]],
     [[0,220],[1.66,1380],[2.72,740],[3.06,1570],[4.02,2640],[4.26,640],[6.34,760],[6.79,1720],[7.4,1080]].map(([t,h])=>[t,h*(1+side*.17)]),
     [[0,side*.83],[2.44,side*.83],[3.1,side*.94],[4.1,side*.08],[6.32,side*.16],[6.52,.58+side*.12],[7.08,-.54+side*.12],[7.41,side*.15]])
 }
 for(let side of [-1,1]){
   air(2.46,1.77,.59,1.2,.062,
     [[0,0],[.14,.45],[.38,.82],[.68,.27],[1.34,.58],[1.56,.78],[1.77,0]],
     [[0,445],[.37,2650],[.64,1130],[1.37,1740],[1.56,3220],[1.77,1030]],
     [[0,0],[.56,side*.9],[.8,side*.8],[1.66,0]])
 }
 glass(86,3.97,.016,0,.14,.74)
 // Isolate the variant sources from the common summing node.
 bus=ctx.createGain();bus.connect(mix)
 if(variant==='B'){
   // A rotating field speeds up while the partials leave at different
   // tangents. Alternating pitches keep the particles in the shared key.
   const angle=u=>2*Math.PI*(.3*u+.75*u*u+2.3*u*u*u)
   for(const side of [-1,1]){
     const pan=[],amp=[],freq=[]
     for(let k=0;k<=96;k++){
       const u=k/96,t=2.94*u,phi=angle(u)+side*1.15,r=Math.min(1,u*2.5)
       pan.push([t,.87*r*Math.cos(phi)])
       amp.push([t,Math.min(1,u*5,(1-u)*9)*(.17+.83*u)*(.73+.27*Math.sin(phi))])
       freq.push([t,(830+2690*u)*(1+.17*Math.sin(phi))])
     }
     air(6.90,2.94,.63,1.56,.084,amp,freq,pan)
   }
   for(let i=0;i<29;i++){
     let u=i/28,t=6.91+2.64*(1-(1-u)**1.66)
     let f=note([76,78,81,86,83,90,88,93][i%8])*(1+.003*noise())
     let d=.48-.21*u,theta=angle((t-6.90)/2.94),sign=i%2?1:-1
     tone('sine',[[0,f*1.009],[.46*d,f],[d,f*(1-.019*u)]],t,
       [[0,0],[.22*d,1],[.58*d,.43],[d,0]],.016-.005*u,
       [[0,.34*Math.cos(theta)],[.45*d,.72*Math.cos(theta+sign*.53)],[d,sign*.95]])
   }
   glass(74,9.26,.037,0,.28,.72)
   glass(86,9.38,.018,.32,.17,.60)
   // One continuous resonance from the particle rush through the handoff.
   // Tune the D harmonics together as the image clears. Upper partials
   // recede first, leaving a steady, centred hum and a softer stereo halo.
   const core=[[0,0],[.38,.15],[.93,.36],[1.24,.51],[1.43,.79],[1.56,1],
     [1.8,.98],[2.02,.91],[2.33,.71],[2.64,.46],[2.93,.227],[3.21,.071],[3.51,0]]
   const halo=[[0,0],[.65,.15],[1.17,.38],[1.4,.91],[1.55,1],
     [1.89,.83],[2.25,.72],[2.67,.36],[3.06,.096],[3.38,0]]
   function hum(ratio,amount,shape,pan,detune=0){
     const hz=note(50)*ratio
     const pitch=[[0,.945],[.61,.961],[1.24,.986],[1.55,1],[3.52,1]]
     tone('sine',pitch.map(([dt,v])=>[dt,hz*v+detune]),8.04,shape,amount,pan)
   }
   hum(.5,.024,core,0)
   hum(1,.051,core,0)
   hum(2,.016,core,0)
   hum(3,.012,halo,0)
   for(const side of [-1,1]){
     hum(1.5,.012,halo,-.62*side,.36*side)
     hum(2,.0055,halo,.82*side,.42*side)
     hum(4,.008,halo,.73*side,.61*side)
     hum(5,.005,halo,-.68*side,1.03*side)
     hum(6,.004,halo,.82*side,.88*side)
     const sheen=[[0,0],[.38,.46],[.71,1],[1.1,.72],[1.44,.35],[1.99,0]]
     tone('sine',note(81)+side*.54,9.28,sheen,.0068,.67*side)
     tone('sine',note(86)+side*.87,9.28,sheen,.0041,-.75*side)
     tone('sine',note(78)+side*.49,9.26,sheen,.007,.45*side)
     air(9.14,2.12,.67,.99,.034,[[0,0],[.41,.76],[.65,1],[1.26,.49],[1.76,.21],[2.12,0]],
       [[0,2250],[.48,1520],[1.07,980],[2.12,430]],[[0,side*.46],[.62,side*.96],[2.12,side*.5]])
   }
 }else{
   // The tunnel starts at the centre. Line pairs pass overhead at
   // increasing speed and fan out to the left and right.
   for(const side of [-1,1]){
     air(7.08,2.82,.63,1.05,.076,
       [[0,0],[.32,.19],[1.1,.33],[1.79,.55],[2.38,1],[2.53,.74],[2.82,0]],
       [[0,740],[.27,1590],[.67,962],[1.51,1800],[2.33,3650],[2.72,880]],
       [[0,0],[.6,.16*side],[2.19,.79*side],[2.55,.93*side],[2.82,0]])
   }
   const gates=[7.08,7.66,8.17,8.61,8.96,9.23,9.41]
   gates.forEach((t,i)=>{
     const d=.83-.055*i,f=note([69,74,76,78,81,83,86][i])
     const pan=i%2?1:-1
     tone('sine',[[0,f*.98],[.28*d,f],[d,f*.982]],t,
       [[0,0],[.28*d,1],[.56*d,.66],[d,0]],.021,
       [[0,0],[d*.44,pan*.39],[d,.82*pan]])
   })
   glass(86,7.12,.015,-.24,.27,1.48)
   tone('sine',[[0,293.66],[1.26,329.63],[2.12,440],[2.47,587.33],[2.84,588]],7.08,
     [[0,0],[1,.23],[1.9,.52],[2.38,1],[2.84,0]],.03,0)
 }
 let stopped=false
 const stop=()=>{
   if(stopped)return
   stopped=true
   out.gain.setTargetAtTime(0,ctx.currentTime,.011)
   setTimeout(()=>{for(const src of voices)src.stop();hall.disconnect();out.disconnect()},98)
 }
 stop.mute=on=>{if(!stopped)out.gain.setTargetAtTime(on?0:1,ctx.currentTime,.016)}
 stop.endTime=at+end
 // On cold start the audio device can start later than the animation.
 // Anchor the remaining fade to the menu without jumping in level.
 stop.onMenu=()=>{
   const now=ctx.currentTime
   if(stopped||variant!=='B'||now>=at+10)return
   cut.gain.cancelAndHoldAtTime(now)
   for(const [t,v] of release)if(t>10)cut.gain.linearRampToValueAtTime(1.81*v,now+(t-10))
   stop.endTime=now+(end-10)
 }
 return stop
}
