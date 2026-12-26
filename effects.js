// Stepped paper props are drawn above the story plates at eight frames per second.
let fxPage='',particles=[],origin=0;
const TAU5=Math.PI*2;
function breathe(ms){
 requestAnimationFrame(breathe);
 if(document.hidden||ms-lastFrame<32)return;lastFrame=ms;
 const g=pen,w=innerWidth,h=innerHeight,d=Math.min(2,devicePixelRatio||1);
 if(air.width!==Math.floor(w*d)||air.height!==Math.floor(h*d)){air.width=Math.floor(w*d);air.height=Math.floor(h*d)}
 g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
 let key=[page,idx,act,currentFX].join('.');
 if(key!==fxPage){particles=[];fxPage=key;origin=ms;air.style.opacity=page==='end'?'0':'1'}
 if(pref.reduced||sheet.open&&page!=='end')return;
 const t=(ms-origin)/1000;
 if(page==='story'){storyFx(g,Math.floor(t*8)/8);return}
 if(page!=='end'||!currentFX)return;
 const fadeIn=Math.min(1,Math.max(0,(t-.45)/2.6));
 air.style.opacity=String(.58*fadeIn*fadeIn*(3-2*fadeIn));
 g.shadowBlur=10*d;g.shadowColor='#b6e5ff';g.lineCap='round';
 // Keep each motif in the margins as it drifts behind the opaque paper.
 const landscape=w>h;
 function spawn(j){
   const side=j%2?.87:.13;
   const near=side+(Math.random()-.5)*.15,along=.19+.61*Math.random();
   return landscape?{x:near*w,y:along*h}:{x:along*w,y:near*h}
 }
 const owl=currentFX==='owl',r=Math.random;
 function loop(n,seconds,cb){
   for(let j=0;j<n;j++){
     let p=particles[j];
     if(!p||t>p.start+seconds){p=particles[j]={...spawn(j),a:r()*TAU5,start:t-(p?0:j/n*seconds),sign:r()>.5?1:-1}}
     const u=(t-p.start)/seconds;
     g.save();g.globalAlpha=.66*Math.sin(Math.PI*u);g.translate(p.x,p.y);g.strokeStyle=owl?'#ffe6aa':'#c5efff';g.fillStyle='#ffedbf';g.lineWidth=2;
     cb(p,u,j);g.restore()
   }
 }
 if(currentFX==='cat'||owl){
   loop(3,6.3,(p,u)=>{
     g.rotate(p.a);
     const z=Math.min(w,h)/830+.26;
     for(let k=0;k<11;k++){
       let v=u*15-k;if(v<=0||v>4)continue;
       g.save();g.globalAlpha*=Math.sin(v*Math.PI/4);
       g.translate((k-5)*35*z,p.sign*60*Math.sin(.4*k)+(k%2?10:-10));
       g.rotate(Math.PI*.5+.62*p.sign*Math.cos(.4*k));g.scale(z,z);g.lineCap='round';
       if(owl){for(let [x,y] of [[-11,-11],[0,-17],[11,-11],[3,8]]){
         g.beginPath();g.moveTo(0,1);g.quadraticCurveTo(x*.4,0,x,y);g.stroke()
       }}else for(let [x,y,a,b] of [[0,3,8,6],[-9,-4,2.7,3.7],[-3,-9,2.6,4],[3,-9,2.6,4],[9,-4,2.7,3.7]]){
         g.beginPath();g.ellipse(x,y,a,b,0,0,TAU5);g.fill()
       }
       g.restore()
     }
   })
 }
 if(currentFX==='rain'){
   for(let j=0;j<78;j++){
     let p=particles[j];if(!p||t-p.start>p.len)p=particles[j]={x:r()*w,y:(.28+.72*r())*h,start:t-(p?0:r()*1.9),len:1.95+.64*r()};
     let f=(t-p.start)/p.len;g.strokeStyle='#c5eeff';g.lineWidth=1.2;g.beginPath();
     if(f<.68){let y=p.y*f/.68,x=p.x+.09*(p.y-y);g.globalAlpha=.31*Math.sin(Math.PI*f/.68);g.moveTo(x,y);g.lineTo(x-2,y+17)}
     else{let u=(f-.68)/.32;g.globalAlpha=.4*Math.sin(u*Math.PI);g.ellipse(p.x,p.y,32*u,8*u,0,0,TAU5)}
     g.stroke()
   }g.globalAlpha=1
 }
 if(currentFX==='clock')loop(7,6,(p,u)=>{
   const s=26+16*Math.sin(u*Math.PI);g.lineWidth=1.1;g.beginPath();g.arc(0,0,s,0,TAU5);g.stroke();
   for(let j=0;j<12;j++){g.rotate(TAU5/12);g.fillRect(-1,-s+2,2,3)}
   for(let [a,l] of [[p.a+u*8,.58],[u*16,.88]]){g.save();g.rotate(a);g.beginPath();g.moveTo(0,0);g.lineTo(0,-s*l);g.lineWidth=2;g.stroke();g.restore()}
 });
 if(currentFX==='hum')loop(5,5.7,(p,u)=>{
   for(let k=0;k<4;k++){let a=u-k*.127;if(a<=0)continue;
     g.globalAlpha=.44*Math.sin(a*Math.PI)*Math.sin(u*Math.PI);g.lineWidth=1.2;g.beginPath();g.arc(0,0,a*187,0,TAU5);g.stroke()}
 });
 if(currentFX==='train')loop(3,5.8,(p,u)=>{
   g.rotate(.15*Math.sin(p.a));
   g.translate((u-.5)*w*1.7+w*.5-p.x,0);
   for(let k=0;k<65;k++){let y=(3+Math.abs(Math.sin(k*.48))*27)*(1-k/65);
     g.globalAlpha=.48*(1-k/65)*Math.sin(u*Math.PI);g.fillRect(-5*k,-y,2,2*y)}
 })
}
function storyFx(g,t){
 const frame=stage.querySelector('.cinema img');if(!frame)return;
 const b=frame.getBoundingClientRect(),w=b.width,h=b.height;
 g.save();g.translate(b.left,b.top);g.beginPath();g.rect(0,0,w,h);g.clip();
 const unit=Math.max(w/1600,h/900);g.translate(w/2-800*unit,(h-900*unit)*.42);g.scale(unit,unit);
 const {sin,cos}=Math;
 function paper(x,y,a,c,points){
   g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.shadowColor='#1f263677';g.shadowOffsetY=3;g.shadowBlur=3;
   g.beginPath();for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);g.fill();g.restore()
 }
 const lamp=[
 [[745,714],[745,714],[363,738]],
 [[410,215],[1050,161],[383,180]],
 [[330,247],[256,330],[1432,186]],
 [[1260,150],[1280,145],[1210,94]],
 [[389,487],[389,487],[1294,242]],
 [[1372,356],[1415,110],[1372,356]],
 [[190,277],[1332,180],[1424,330]],
 [[589,204],[1113,151],[589,204]]
 ][idx][act];
 g.save();g.translate(...lamp);
 const radius=210+16*sin(2*t)+10*cos(t*4);
 const pool=g.createRadialGradient(0,0,0,0,0,radius);
 pool.addColorStop(0,'#ffe299');pool.addColorStop(1,'#ffdca000');
 g.globalCompositeOperation='screen';g.globalAlpha=.17+.075*sin(t*2.5);g.fillStyle=pool;
 g.fillRect(-260,-260,520,520);
 for(let j=0;j<12;j++){let u=(j*.18+t*.10)%1;g.globalAlpha=.52*sin(Math.PI*u);
 paper(192*cos(j+t*.24),100-280*u,t+j,'#fff0bb',[-3,-1,1,-4,3,1,0,3])}
 g.restore();
 if(idx===6&&act===2){
   for(let j=0;j<4;j++)paper(1145+((j*173+t*103)%520),326+9*sin(j+t),.08,'#aab8a459',[0,0,24,-83,45,0])
 }
 if(idx===0||idx===4&&act===2){
   for(let j=0;j<13;j++){
     let p=(j*.37+t*.13)%1,r=sin(Math.PI*p)*(4+j%3*3),x=(act===2?1060:770)+sin(j*13+t)*213;
     let y=(act===2?258:664)-p*(act===2?270:465);
     paper(x,y,j+t*.4,'#ffe3a3',[0,-r,r*.3,-r*.2,r,0,r*.3,r*.2,0,r,-r*.3,r*.2,-r,0,-r*.3,-r*.2])
   }
 }
 if(idx===1&&act===2||idx===2&&act===2){
   let p=(t%7)/6,x=1650-p*1840,y=235-109*sin(3*p)+47*cos(p*12);
   paper(x,y,-.18,'#fff3cb',[-59,0,42,-26,17,3,32,26]);
   paper(x,y,-.18,'#c6aa85',[-59,0,33,-3,1,24]);paper(x,y,-.18,'#f4e2b8',[4,4,17,-34+18*sin(t*5),42,5])
 }
 if(idx===3||idx===7){
   for(let j=0;j<39;j++){
     let x=(idx===7?1315:0)+(j*213.4)%(idx===7?265:1600),y=(t*(54+j%5*16)+j*103)%(idx===7?338:679);
     if(idx===3&&x>328&&x<1218)continue;
     paper(x,y,.15,'#bbd8e791',[0,0,2,1,2,18,-1,20])
   }
 }
 if(idx===6&&act<2||idx===2&&act===0||idx===5&&act===1){
   const x=idx===6?(act===0?1330:839):idx===2?987:1417,y=idx===6?(act===0?335:454):idx===2?565:133;
   for(let j=0;j<3;j++){
     let u=(t*.44+j*.33)%1;g.globalAlpha=.76*(1-u);
     paper(x+21*sin(t*2+j),y-u*149,u*.5,'#fff4d8ad',[0,0,7,-13,0,-31,6,-43,4,-31,13,-15,7,-4])
   }
 }
 if(idx===4&&act===1){
   for(let n=0;n<13;n++){
     let z=Math.sin(n*.46+t*5)*9+13;
     g.fillStyle='#ffefce';g.fillRect(690+n*18,427-z,7,2*z);
   }
 }
 if(idx===3&&act===1||idx===4&&act===0){
   const u=t%4;
   if(u<1.3){
     let x=idx===3?934:971,y=idx===3?227:199;
     paper(x+u*30,y-52*u,u*.6,'#ffedaa',[0,-15,4,-4,14,0,4,3,0,15,-4,4,-13,0,-4,-4])
   }
 }
 if(idx===5&&act!==1){
   let x=act===2?1368:1270;
   paper(x,224,.24*sin(t*3),'#f4cb71',[0,0,4,0,4,57,12,65,8,76,-5,77,-9,66,0,58])
 }
 g.restore()
}
