// Local WAV loops continue across view changes. Keep music separate from each collected track.
const AudioGarden=(()=>{
 let muted=false,volume=.65,bed=.44,started=false,current='',raf=0,last=0;
 const players=new Map(),steps=[];
 let leaves=0;
 function syncFeet(stop=false){
   for(const foot of steps){
     if(stop||muted||!volume||document.hidden)foot.pause();
     else foot.volume=volume*foot.level
   }
 }
 function walk(indoor,trees){
   if(!steps.length)for(let i=0;i<6;i++){
     const foot=new Audio('sounds/step'+i+'.wav');
     foot.preload='auto';foot.level=0;foot.volume=0;steps.push(foot)
   }
   const outside=!indoor&&trees.length>0;
   if(outside)get('leaves');
   let remaining=.255,still=0,side=0,played=[-1,-1],ended=false;
   function breeze(value){
     if(Math.abs(leaves-value)<.002&&value>0)return;
     if(value===leaves)return;
     leaves=value;update()
   }
   function move(x,z,delta,dt,gust=1){
     if(ended)return;
     if(outside){
       let proximity=0;
       for(const [tx,tz,k] of trees){
         const r=Math.hypot(x-tx,z-tz)/(4.5*k);
         proximity=Math.max(proximity,1/(1+r*r))
       }
       breeze((.037+.214*proximity)*(.486+.59*gust))
     }
     if(delta<.0001){
       still+=dt;
       if(still>.246)remaining=.255;
       return
     }
     still=0;remaining-=delta;
     if(remaining>0)return;
     remaining+=1.233+Math.random()*.059;
     side=1-side;
     const variant=(played[side]+1+Math.floor(Math.random()*2))%3;
     played[side]=variant;
     if(muted||!started||!volume||document.hidden)return;
     const foot=steps[variant*2+side];
     foot.level=(indoor?.302:.402)*(.924+.12*Math.random())*Math.min(1,.59+delta/Math.max(.001,dt)*.157);
     foot.volume=volume*foot.level;
     foot.playbackRate=(indoor?.952:1)+Math.random()*.068-.034;
     foot.currentTime=0;
     foot.play().catch(()=>{})
   }
   return {move,dispose(){if(ended)return;ended=true;breeze(0);syncFeet(true)}}
 }
 function get(id){
   if(!players.has(id)){
     const a=new Audio('sounds/'+id+'.mp3');
     a.preload='auto';a.loop=true;a.volume=0;
     players.set(id,a)
   }
   return players.get(id)
 }
 function target(id){
   if(!started||muted||document.hidden)return 0;
   if(id==='leaves')return volume*leaves;
   if(id==='night')return volume*bed*(current ? .47 : .89);
   if(id!==current)return 0;
   return volume*({cat:.82,owl:.41,hum:.43,clock:.92,train:.58,rain:.55}[id]||.6)
 }
 function ramp(ms){
   const dt=last?Math.min(.12,(ms-last)/1000):.016;last=ms;
   let busy=false;
   for(const [id,a] of players){
     const dest=target(id),delta=dest-a.volume;
     if(Math.abs(delta)<.0004){
       a.volume=dest;
       if(!dest&&!a.paused){a.pause();if(id!=='night'&&id!==current)a.currentTime=0}
     }else{
       const tau=id==='leaves'?(delta>0?.68:.165):id==='night'?(delta>0?.56:.19):.12;
       a.volume=Math.max(0,Math.min(1,a.volume+delta*(1-Math.exp(-dt/tau))));busy=true
     }
   }
   raf=busy?requestAnimationFrame(ramp):0;
   if(!busy)last=0
 }
 function update(){
   syncFeet();
   for(const [id,a] of players){
     if(target(id)>0&&a.paused)a.play().catch(()=>{});
     if(muted||document.hidden){a.volume=0;a.pause()}
   }
   if(!raf)raf=requestAnimationFrame(ramp)
 }
 function unlock(){started=true;get('night');update()}
 function play(id){if(!started)unlock();current=id;get(id);update()}
 function stopAll(){current='';update()}
 function setMute(v){muted=!!v;update()}
 function setVolume(v){volume=v;update()}
 function setMusic(v){bed=v;update()}
 for(const kind of ['pointerdown','keydown','click'])document.addEventListener(kind,()=>{
   if(!started||!muted&&get('night').paused)unlock()
 },true);
 document.addEventListener('visibilitychange',update);
 window.addEventListener('pageshow',update);
 return {walk,unlock,play,stopAll,setMute,setVolume,setMusic};
})();
