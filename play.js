// Artwork coordinates are independent of screen resolution. Each sequence owns
// its hit regions, motion paths, progress and final action.
const tips=[
 '在枝叶间找一双金色的眼睛','跟着小爪印，依次点亮它们','接住五滴慢慢飘落的星光雨',
 '轻点表盘上三处闪烁的刻度','点亮三滴慢慢落下的雨','追上列车，点亮三扇车窗',
 '按住扇心，让波纹渐渐平稳','按住游走的灵感，在雨中来回拖动','轻触车窗里的三束光',
 '沿小猫的脚印滑动，或依次轻点','来回擦拭路灯下的水洼，找回灯影','点亮街道尽头的三扇车窗',
 '点击播放，看看发给妈妈的校园雨夜','点亮三扇窗，看看家乡','在月光下的树冠里寻找猫头鹰',
 '按住钟摆，左右摆动三个来回','点亮两扇窗，看看旧日的风景','沿着窗台的小爪印滑动，或依次轻点',
 '把列车向右拖，送它驶向远处的平房','把三滴发光的雨拖进水坑','拖住窗帘的内沿，把两片窗帘合上',
 '把三滴雨送到窗台上的花盆里','按下监护仪的电源键','按住列车，让它加速驶向黎明'
];
function Adventure(m,canvas,complete){
 const g=canvas.getContext('2d'),K=m.code,{sin,cos,PI,max,min,hypot}=Math,T=2*PI,clamp=x=>min(1,max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
 const all=(...a)=>a.includes(K),need=[1,5,5,3,3,3,1,1,3,5,1,3,2,3,1,6,2,5,1,3,1,3,1,1][K];
 let w,h,scale,X,Y,points=[],t=0,age=0,dt=0,then=0,wonAt=-1,end=0,drag=null,q=0,count=0,used=new Map(),path=[],swing=0,side=0,angle=0,walk=0,free=0,goal,seed=Math.random()*99;
 let hitTime=-5;
 // Pigment and loose contour passes are held for several animation frames.
 const artwork=new Image(),sceneName="forest room vista wall street city paper vista city street street street bed hills forest wall hills vista hamlet road room vista paper hills".split(' ')[K];
 artwork.onload=()=>{if(canvas.isConnected)draw()};
 artwork.src=K===10?'art/rain-lane.webp':'art/c-'+sceneName+'.webp';
 let rng=387;
 function rand(){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296}
 function hatching(){
   const c=document.createElement('canvas');c.width=c.height=384;
   const b=c.getContext('2d');b.lineCap='round';
   for(let i=0;i<1300;i++){
     let x=rand()*384,y=rand()*384,l=3+rand()*57,a=rand()*.64-.94+(i%4===0?1.19:0);
     b.strokeStyle=i%3?'#fff3dc':'#000619';
     for(let j=0;j<5;j++){
       b.globalAlpha=rand()*.34;b.lineWidth=rand()*1.9+.3;
       const dx=x+rand()*6,dy=y+rand()*6;
       b.beginPath();b.moveTo(dx,dy);b.lineTo(dx+l*cos(a),dy+l*sin(a)+rand()*3);b.stroke()
     }
   }
   for(let i=0;i<17000;i++){b.fillStyle=i%2?'white':'black';b.globalAlpha=rand()*.68;b.fillRect(rand()*384,rand()*384,1+rand()*2,1)}
   return g.createPattern(c,'repeat')
 }
 const wax=[hatching(),hatching(),hatching(),hatching()];
 function texture(){
   g.save();g.resetTransform();g.globalCompositeOperation='soft-light';
   for(let i=0;i<2;i++){
     g.globalAlpha=all(5,8,11,13,16,18,23)?(i?.06:.19):(i?.24:.58);g.fillStyle=wax[i?1+Math.floor(t*6)%3:0];
     g.fillRect(0,0,canvas.width,canvas.height)
   }
   
   pop()
 }
 function plate(){
   if(!artwork.naturalWidth)return false;
   const cw=w/scale,ch=h/scale,ratio=artwork.naturalWidth/artwork.naturalHeight;
   const width=max(cw,1130,all(18,19)?min(765,ch)*ratio:ch*ratio),height=width/ratio;
   if(K===19&&height<ch){
     rect(-2600,-3000,6600,6500,'#152344');
     
     g.save();g.translate(0,350-height/2);g.scale(1,-1);
     g.drawImage(artwork,600-width/2,0,width,height);pop();
     g.save();g.translate(0,350+height*1.5);g.scale(1,-1);
     g.drawImage(artwork,600-width/2,0,width,height);pop();
     rect(-2600,-3200,6400,6600,'#14203dcc')
   }
   if(K===18&&height<ch)rect(-2600,-3100,6700,6100,'#172942');
   g.drawImage(artwork,600-width/2,350-height/2,width,height);
   if(all(18,19)&&height<ch){
     const top=350-height*.5,bottom=350+height*.5;
     line('#e1cf955c',4,0,top,1200,top);
     line('#e1cf955c',4,0,bottom,1200,bottom)
   }
   return K===19?height:true
 }
 
 function traces(){
   if(all(0,10,18))return;
   for(let p of used.values()){
     const u=smooth((age-p.when)/.83);if(u>=1)continue;
     g.save();g.globalAlpha=1-u;
     ring(p.x,p.y,18+u*76,cream,3.5,all(19,21)?.47:1);
     for(let i=0;i<7;i++)star(p.x+cos(i*T/7)*91*u,p.y+sin(i*T/7)*91*u,8*(1-u),cream);pop()
   }
   if(m.won&&!pref.reduced&&end<2.38){
     g.save();g.globalAlpha=.8*sin(PI*end/2.38);
     for(let j=0;j<20;j++){
       let a=j*2.4,r=265+86*sin(j*13)+end*67;
       star(600+r*cos(a),350+r*.62*sin(a),5+6*sin(j)**2,j%2?cream:gold)
     }pop()
   }
 }
function leaves(x,y,z,flip){
   save(x,y,0,z);g.scale(flip,1);
   for(let i=0;i<7;i++){
     const a=-1.4+i*.21,l=128+i%3*61;
     save(0,0,a);line('#172f39',4,0,0,0,-l);
     for(let j=0;j<7;j++){
       let c=['#336365','#44807c','#254451','#275464'][i%4],u=j%2?1:-1;
       E(13*u,-l+j*16,14+j%2*6,32,c,u*.68);
       line('#8eafa64d',1,0,-l+j*16+14,26*u,-l+j*16-16)
     }pop()
   }pop()
 }
 if(all(0,10,18))canvas.closest('.journey').classList.add('revised');
 const info=stage.querySelector('.guide span'),counter=stage.querySelector('.guide b');
 function meter(){
   if(need>1)counter.textContent=K===15?Math.floor(count/2)+' / 3':count+' / '+need;
   else if(all(6,7,10,18,20,23))counter.textContent=Math.round(q*100)+'%';
 }
 function win(){if(wonAt>=0)return;wonAt=age;q=1;complete()}
 function collect(p){
   if(wonAt>=0||used.has(p.i))return;
   if(all(1,9,17)&&p.i!==count){info.textContent='从最亮的小爪印开始，顺着走';return}
   used.set(p.i,{...p,when:age});count++;hitTime=age;
   if(K===12&&count===1){info.textContent='再点一次暂停，留下这一小段雨声';used.clear();AudioGarden.play('rain')}
   meter();if(count>=need)win()
 }
 const midnight='#152744',ink='#0c1d35',blue='#294967',sea='#427586',light='#add5d6',wood='#b77658',gold='#efbb72',cream='#fff0c7',shine='#fffddd',mint='#71b8ac',red='#cd654c',plum='#765475';
 // Overlapping blunt oil pastel lines with a broken graphite edge.
 function nib(v,closed,shake){
   const path=new Path2D();path.moveTo(v[0],v[1]);
   for(let i=2;i<v.length+(closed?2:0);i+=2){
     let x=v[i-2],y=v[i-1],dx=v[i%v.length]-x,dy=v[(i+1)%v.length]-y;
     const n=min(70,Math.ceil(hypot(dx,dy)/8)),phase=x*.618+y*.132+Math.floor(t*6)*.51;
     for(let j=1;j<n;j++)path.lineTo(x+dx*j/n+shake*(sin(phase+3.3*j)+.5*cos(.83*j)),y+dy*j/n+shake*cos(phase+2.05*j))
     path.lineTo(x+dx,y+dy)
   }
   if(closed)path.closePath();return path
 }
 function pigment(path,c,dim){
   g.fillStyle=c;g.fill(path);
   if(dim<13||typeof c!=='string'||c.length!==7)return;
   const z=min(1,dim/62);g.save();
   g.globalAlpha*=.6;g.strokeStyle=c;g.lineWidth=5*z;g.stroke(path);
   g.translate(.75,-.72);g.strokeStyle='#241d2a';g.lineWidth=(2.9+sin(dim)*.5)*z;g.stroke(path);
   g.translate(-2,1.6);g.globalAlpha*=.7;g.lineWidth=1.6*z;g.stroke(path);
   g.globalAlpha*=.49;
   g.fillStyle=wax[2];g.fill(path);pop()
 }
 function paint(c){g.fillStyle=c}
 function save(x,y,a=0,z=1){g.save();g.translate(x,y);g.rotate(a);g.scale(z,z)}
 function pop(){g.restore()}
 function rect(x,y,w,h,c,r=0){
   if(max(w,h)>1720||min(w,h)<4){paint(c);g.fillRect(x,y,w,h);return}
   let d=min(r,w*.4,h*.4);
   pigment(nib([x+d,y,x+w-d,y,x+w,y+d,x+w,y+h-d,x+w-d,y+h,x+d,y+h,x,y+h-d,x,y+d],true,min(1.85,min(w,h)/18)),c,max(w,h))
 }
 function E(x,y,w,h,c,a=0){
   w=max(.01,w);h=max(.01,h);
   if(w+h<21){paint(c);g.beginPath();g.ellipse(x,y,w,h,a,0,T);g.fill();return}
   let p=[],n=min(62,16+Math.floor((w+h)/8)),wiggle=min(2.4,(w+h)*.036);
   for(let i=0;i<n;i++){
     let b=i*T/n,d=wiggle*(sin(5*b+x)+.32*cos(11*b+Math.floor(t*6)));
     let dx=(w+d)*cos(b),dy=(h+d)*sin(b);
     p.push(x+dx*cos(a)-dy*sin(a),y+dx*sin(a)+dy*cos(a))
   }
   pigment(nib(p,true,.74),c,w+h)
 }
 function P(c,...v){pigment(nib(v,true,1.46),c,hypot(v[2]-v[0],v[3]-v[1]))}
 function line(c,width,...v){
   let p=nib(v,false,min(1.55,width*.41));
   g.strokeStyle=c;g.lineWidth=width;g.stroke(p);
   if(width>=2){g.save();g.translate(-1.2,1.5);g.globalAlpha*=.48;g.lineWidth=width*.54;g.stroke(p);pop()}
 }
 function text(s,x,y,n,c=cream){paint(c);g.textAlign='center';g.font='bold '+n+'px "KaiTi","Microsoft YaHei",sans-serif';g.fillText(s,x,y)}
 function shade(y,z,...colors){return colors[Math.floor((colors.length-1)/2)]}
 function glow(x,y,r,c='#ffda89',a=.6){
   const f=Math.floor(t*6);
   g.save();g.translate(x,y);g.strokeStyle=c;g.globalAlpha*=a*.41;
   g.lineWidth=min(6,max(1.7,r*.044));g.beginPath();
   for(let i=0;i<32;i++){
     const u=sin(i*79.21+f*.17)*r*.52,v=cos(i*7.28+f*.2)*r*.61;
     g.moveTo(u-r*.16,v+r*.1);g.lineTo(u+r*.18,v-r*.16)
   }
   g.stroke();g.globalAlpha*=1.6;
   for(let i=0;i<9;i++){
     let b=i*T/9+.08*sin(i*3+f);
     line(c,min(4,max(1.4,r*.04)),cos(b)*r*.64,sin(b)*r*.64,cos(b)*r*.88,sin(b)*r*.88)
   }pop()
 }
 function ring(x,y,r,c,wide=2,ratio=1){
   let v=[];for(let i=0;i<=54;i++){
     let a=i*T/54,q=r+min(2.9,r*.04)*(sin(4*a+t)+.55*cos(a*9+t*3));v.push(x+q*cos(a),y+q*ratio*sin(a))
   }line(c,wide,...v)
 }
 function paper(draw){g.save();g.translate(2,1);draw();pop()}
 const sheets={};
 function sprite(name,x,y,width,height,angle=0,alpha=1){
   if(!sheets[name]){
     let pic=sheets[name]=new Image();pic.onload=()=>{if(canvas.isConnected)draw()};pic.src='art/wax-'+name+'.webp'
   }
   let pic=sheets[name];
   if(!pic.naturalWidth)return false;
   let z=min(width/pic.naturalWidth,height/pic.naturalHeight);
   save(x,y,angle);g.globalAlpha*=alpha;
   g.drawImage(pic,-pic.naturalWidth*z/2,-pic.naturalHeight*z/2,pic.naturalWidth*z,pic.naturalHeight*z);
   pop();return true
 }

 function star(x,y,r,c=shine){save(x,y);let pt=[];for(let i=0;i<10;i++){let a=PI*i/5,s=i%2?r*.45:r;pt.push(s*sin(a),-s*cos(a))}P(c,...pt);pop()}
 function beacon(x,y,r=10){if(K===3){let d=20+2.5*sin(t*4+x);ring(x,y,d+4,'#633325',3.3);star(x,y,d+1,'#ab3528');star(x,y,d*.61,'#ffdf60');return}const p=.5+.5*cos(t*4.5+x);glow(x,y,r*(4+p), '#ffd477',.82);E(x,y,r,r,shine);ring(x,y,r*(1.5+.52*p),'#fff4ca9a',2)}
 function spot(x,y,i=0,r=36,show=true){
   if(used.has(i)||m.won)return;
   points.push({x,y,i,r:max(r,min(57,20/scale))});if(show)beacon(x,y,9)
 }
 function sky(dawn=false){if(plate())return;
   rect(-2400,-3000,6000,6000,dawn?shade(-80,600,'#254068','#a69cb0','#ffd59b'):shade(-150,610,ink,'#274465','#55909a'));
   for(let i=0;i<94;i++){
     let x=(i*177.61)%1930-320,y=i*98.6%890-350;
     E(x,y,i%3+1,i%3+1,'#e7fbfcaa');if(i%9===0)line('#fff6df77',1,x,y-5,x,y+5)
   }
   glow(834,190,175,'#ffebaa',.34);paper(()=>E(834,190,53,53,cream))
 }
 function hills(y,dawn=false){if(artwork.naturalWidth){return}
   for(let j=0;j<3;j++){
     let arr=[-2300,3000];
     for(let i=-11;i<24;i++)arr.push(i*157,y+j*70-55*cos(i*2.4+j));
     P((dawn?['#c48676','#84647a','#444967']:['#396277','#264658','#192f42'])[j],...arr,3600,2900)
   }
 }
 function city(y){if(artwork.naturalWidth){return}
   for(let j=0;j<2;j++)for(let i=-18;i<36;i++){
     let x=i*77-43*j,h=47+((i+30)*137+j*53)%179;
     rect(x,y-h,68,h,j?'#203852':'#385674');
     P(j?midnight:blue,x+50,y-h,x+68,y-h,x+68,y,x+50,y);
     P(j?'#324e63':'#4f7084',x,y-h,x+16,y-h-8,x+68,y-h-8,x+50,y-h);
     P(j?'#102638':'#223c55',x+50,y-h,x+68,y-h-8,x+68,y-3,x+50,y);
     if(i%4===0){rect(x+13,y-h-26,3,27,blue);E(x+15,y-h-26,2,2,gold)}
     for(let n=0;n<5;n++)if(n*31<h-10&&((i+n+j)*5)%3)rect(x+9+n%2*22,y-h+n*31+9,13,8,n%2?'#e8bc81':'#9ac0be')
   }
   rect(-2400,y,5000,3000,shade(y,y+420,ink,"#091629"));for(let k=0;k<3;k++){let p=y+20+k*90;P(["#183349","#13263c","#0e2134"][k],-1900,p+220,145,p+15,510,p+92,1164,p,2400,p+220,2400,2300,-1900,2300)}
 }
 function tree(x,y,z,c=sea){
   save(x,y,0,z);rect(-10,-129,19,130,ink);
   for(let j=0;j<3;j++){let u=-54-j*52,r=82-j*16;
     P(c,-r,u,0,u-134,r,u);P('#071d3740',0,u-134,r,u,0,u)}
   pop()
 }
 function lamp(x,y,size=1){
   save(x,y,0,size);rect(-7,-249,14,249,ink);
   rect(-16,-24,32,24,midnight,4);P('#ffe29428',-22,-230,22,-230,159,4,-158,4);
   P(cream,-25,-272,25,-272,17,-224,-17,-224);P(ink,-37,-272,0,-302,37,-272);
   glow(0,-249,129,'#ffbd64',.72);E(0,0,141,18,'#ffc77a4d');pop()
 }
 function streets(){if(artwork.naturalWidth){plate();return}
   sky(K===19);city(434);
   rect(-2200,434,4800,3100,shade(434,810,blue,ink));
   P(shade(434,790,'#528093','#1c3450'),310,434,750,434,1290,790);for(let i=0;i<16;i++){let x=310+((i*113)%507);rect(x,440+i*12,27+i%4*19,2,'#cbe4d733')}
   for(let i=0;i<5;i++)line('#2f5165',3,250-i*99,471+50*i,820+i*76,471+50*i);
   lamp(284,470,.72);lamp(912,523,1.19);
   for(let i=0;i<4;i++){tree(140-i*80,493,1+i*.3,blue);tree(1070+i*86,488,1.12+i*.15,midnight)}
 }
 function rain(x0=-280,y0=-160,W=1800,H=1020){
   g.save();g.beginPath();g.rect(x0,y0,W,H);g.clip();
   for(let j=0;j<152;j++){
     let y=y0+(j*49.78+t*(196+31*(j%7)))%H,x=x0+(j*237.436-y*.067+W)%W;
     line(j%3?'#d9efff70':'#addced5c',1.5,x,y,x-1.7,y+11+j%5)
   }pop()
 }
 function frame(){
   rect(-2900,-2400,6000,2440,ink);rect(-2500,623,5400,2300,ink);
   rect(-2250,-2200,2395,5000,midnight);rect(1055,-2200,2440,5000,midnight);
   for(let x of [135,1040]){rect(x,35,25,620,blue);rect(x+8,35,5,620,sea)}
   rect(145,40,912,15,blue);rect(95,612,1020,32,'#8a6359',5);rect(95,612,1020,10,gold);
   for(let x of [179,984]){rect(x,70,28,10,wood);rect(x+14,70,2,153,wood);E(x+15,224,6,8,gold)}
 }
 function person(x,y,z,c,run=0,hood=false,lift=0){
   const pupil=K===3,h=pupil?164:148;
   E(x,y,49*z,7*z,'#191f305e');
   sprite(pupil?'pupil':'walker',x,y-h*z/2-3*run,160*z,h*z,run*.057-lift*.011)
 }
 // Frame order is identical for both directions. Reflect the entire cast,
 // including the lantern anchors, so neither child swaps places mid-turn.
 const poses=['sisters','sisters-front','sisters-profile','sisters-turn','sisters-lift','sisters-raise'];
 function readyCast(){
   if(K!==0)return;
   for(const name of poses){
     const pic=sheets[name]=new Image();
     pic.onload=()=>{if(canvas.isConnected)draw()};
     pic.src='art/wax-'+name+'.webp'
   }
 }
 function lookForOwl(bx,by){
   // All six drawings face local -X after turning. Mirror the whole rig once.
   const mirror=bx<600?1:-1,cx=600+mirror*85,ground=567;
   const beat=pref.reduced?end*3.2:end;
   let frame=beat<.16?0:beat<.38?1:beat<.59?2:beat<.93?3:beat<1.19?4:5;
   while(frame&&!sheets[poses[frame]].naturalWidth)frame--;
   const height=frame===5?246:222,pic=sheets[poses[frame]];
   const width=pic.naturalWidth?height*pic.naturalWidth/pic.naturalHeight:205;
   save(cx,ground);g.scale(mirror,1);
   E(-45,-3,56,7,'#10152756');E(48,-2,51,7,'#10152756');
   sprite(poses[frame],0,-height/2,400,height);
   // Lantern centres measured relative to each drawing, in units of its height.
   const anchors=[[-.17,.235,.64],[-.20,.237,.69],[-.358,.077,.64],[-.417,.013,.64],[-.415,.026,.383],[-.388,.015,.14]];
   const [left,right,drop]=anchors[frame];
   const target=(bx-cx)*mirror,level=by-ground-8;
   const lift=[0,0,0,.16,.59,1][frame],light=lift*(1-smooth((beat-2.34)/.24));
   for(const hand of [left,right]){
     const u=hand*height,v=(drop-1)*height;
     if(light>0){
       // Swing out from the turned side and raise both beams together.
       const x=u+(target-u)*lift,y=v+(level-v)*lift;
       const len=hypot(x-u,y-v);
       g.save();g.globalAlpha*=light;
       save(u,v,Math.atan2(y-v,x-u));
       for(let k=0;k<3;k++){
         const r=(46-k*12)*lift;
         P(['#ffde7832','#ffe7a024','#fff3ac23'][k],0,-4,len,-r,len,r,0,4)
       }
       for(let k=-2;k<=2;k++)line('#ffe2876b',1.35,5,k,len,k*16*lift);
       pop();E(x,y,49*lift,48*lift,'#ffd87348');E(x,y,35*lift,34*lift,'#fff2bd46');pop()
     }
     glow(u,v,14+11*light,'#ffdb63',.35+light*.45)
   }
   pop()
 }

 function owl(){
   if(!plate()){sky();hills(322);
   for(let i=0;i<17;i++)tree(i*111-220,503+32*cos(i),1.05+.30*cos(i*3),i%2?sea:'#285c65');
   if(K===0){E(525,629,640,150,'#417667');E(527,578,345,82,'#799480')}
   for(let side of [-1,1]){
     let x=600+side*440;rect(x-34,-1400,68,2006,"#152838");rect(x-31,-1400,14,2006,"#27414c");
     for(let i=0;i<4;i++){
       let y=116+i*104;
       line('#152d40',16,x,y+48,x-211*side,y);
       for(let j=0;j<6;j++){
        let u=x-side*j*41+sin(j*23+i)*16,v=y+22*sin(j+i);
        line('#142d3b',8,x,y+42,u,v-16);
        E(u,v,44+12*sin(i+j),32+10*cos(i-j),['#235465','#204558','#37666d'][j%3],.3*sin(j));
        for(let k=0;k<4;k++)E(u-22+13*k,v-16+11*sin(k*2.1),6,12,'#83b4a433',k)
       }
     }
   }
   }
   const bx=seed%2>1?359:841,by=162+Math.floor(seed%3)*(K===0?71:101);
   const beat=pref.reduced?end*3.2:end;
   const f=K===0?smooth((beat-2.42)/1.28):smooth(end/2.2);
   let x=bx+(600-bx)*2*f,y=by-(by+150)*f;
   if(K===0)lookForOwl(bx,by);
   for(let j=0;j<24;j++){
     let a=200+j*37,b=442+90*sin(j*7+t*.34);
     glow(a,b,13,'#ffe481',.4);E(a,b,2,2,cream)
   }
   if(!K||K===14){
     const sign=bx>600?1:-1;
     line('#172337',15,bx+sign*250,by-25,bx+sign*90,by+21,bx-sign*42,by+41);
     line('#84946b',3,bx+sign*235,by-24,bx+sign*86,by+17,bx-sign*40,by+36);
     for(let i=0;i<6;i++)E(bx+sign*(64+i*26),by+10-i*6,12,23,i%2?sea:mint,-sign*.63+sin(t*2+i)*.12);
     save(x,y,0,1-.55*f);
     if(m.won&&(K===14||f>0))for(let j of [-1,1])P(blue,j*19,5,j*84,-16+sin(end*16)*42,j*67,16+sin(end*16)*28,j*19,27);
     sprite('owl',0,-8,99,99,.09*sin(Math.floor(t*5)/3));pop();
 spot(bx,by,0,55,false);
     if(m.won&&(K===14||f>0))for(let j=0;j<7;j++){
       const drift=K===0?beat-2.42:end;
       save(bx+sin(j*5+drift)*63+j*8,by+drift*(70+j*13),j+drift);
       E(0,0,6,21,cream);line(wood,1,0,-17,0,26);pop()
     }
   }
   if(K===14)frame();
   leaves(70,694,.94,-1);leaves(1130,694,1.17,1)
 }
 function absSin(v){return Math.abs(sin(v))}
 function paw(x,y,a,z,c){
   save(x,y,a,z);E(0,4,11,9,c);
   for(let j of [-1.5,-.5,.5,1.5])E(j*7,-8+Math.abs(j)*3,3.4,4.5,c,j*.26);
   pop()
 }
 function cat(){
   let Y=K===17?507:520;
   if(K===1){if(!plate()){
     rect(-2400,-2500,5200,5600,midnight);rect(673,47,320,410,wood);rect(687,59,293,397,shade(59,462,'#b97958','#ffdc85'));
     P(blue,688,60,889,135,889,474,688,460);E(855,292,9,9,gold);
     rect(-2400,456,5200,3000,shade(456,839,'#38506a','#101b31'));
     for(let i=-8;i<10;i++)line('#1c354c',2,600+i*109,456,600+i*254,910);
     P('#ffd78791',889,456,979,456,803,819,416,819);glow(902,433,175);
     rect(183,322,249,133,ink,5);rect(169,302,277,25,sea);E(324,266,40,40,wood);leaves(326,236,.44,1);rect(286,240,76,16,gold,5);rect(184,351,245,3,blue);E(308,338,5,5,gold);for(let x of [200,400])rect(x,402,15,75,ink);for(let i=0;i<6;i++)line("#f5d28e25",2,-1200,461+i*63,2700,461+i*63)
   }}else if(K===9)streets();
   else{sky();city(490);frame();rect(71,483,1058,91,wood);rect(71,497,1058,75,shade(499,577,'#e2b988','#967765'));rect(71,574,1058,48,midnight)}
   for(let i=0;i<5;i++){
     let x=300+i*132,y=Y+(K===17?19:31)*sin(i*1.35)+16;
     let active=i===count;
     if(active){glow(x,y,53,'#ffd067',.8);ring(x,y,31+3*cos(t*4),'#ffeaac',2.6)}
     paw(x+1,y+2,1.5+cos(i*1.35)*.23,1.82,used.has(i)?'#512f2844':'#321e23');
     paw(x,y,1.5+cos(i*1.35)*.23,1.5,used.has(i)?'#ffce836b':active?'#fff8c6':'#fff5d299');
     spot(x,y,i,53,false)
   }
   if(K===9||m.won){
     let a=m.won?smooth(end/1.75):0,rest=smooth((end-1.68)/.52),x=K===9?392+(count-1+smooth((age-hitTime)/.42))*83+85*a+10*sin(t):210+618*a;
     save(x,Y+4-(K===17?-18:0),0,K===17?1.24:1);
     if(K!==9)g.globalAlpha*=smooth(end/.48);E(0,2,79,10,'#13152966');
     const nap=K===1?rest:0;
     if(nap<1)sprite('catwalk',0,-59-3*absSin(t*9),170,136,.033*sin(t*9),1-nap);
     if(nap>0)sprite('catnap',0,-44,153,98,0,nap);
     pop()
   }
 }
 function clock(){
   if(!plate())rect(-3000,-3000,6500,6200,shade(-100,800,K===3?'#517d82':'#633e43',midnight));
   for(let i=-18;i<=18;i++)rect(600+i*112,-1100,3,3300,'#ffe4bf0b');
   if(K===3){
     paper(()=>rect(712,174,302,283,cream,9));rect(712,174,302,55,red,8);
     for(let i=0;i<7;i++)rect(739+i*41,157,7,31,ink,2);
     text('高考倒计时',862,274,32,ink);text('100',861,394,105,red);
     for(let i=0;i<4;i++)rect(734-i*13,556-i*22,215+i*17,19,[wood,mint,gold,ink][i]);
     rect(-1800,576,5400,31,wood);
   }else{
     paper(()=>rect(442,158,316,452,'#945847',16));rect(474,252,252,328,ink,24);
     for(let j of [411,751])rect(j,106,37,486,wood,7);
     rect(388,580,418,32,wood,7);rect(417,605,368,31,'#613741',8);
     swing=m.won?sin(end*4)*.41:swing;
     save(600,260,swing);rect(-6,0,12,260,gold);E(0,262,44,48,gold);E(-5,259,34,38,cream);
     if(!m.won)ring(0,262,51+3*cos(t*4),gold,3);
     pop();spot(600-sin(swing)*262,260+cos(swing)*262,0,69,false)
   }
   let x=K===3?433:600,y=K===3?338:232,r=K===3?203:155;
   paper(()=>E(x,y,r+19,r+19,K===3?ink:wood));ring(x,y,r+4,gold,7);E(x,y,r,r,'#ffebc9');
   for(let i=0;i<60;i++){
     let a=i*T/60;
     save(x,y,a);rect(-2,-r+7,i%5?2:5,i%5?10:20,blue);pop();
     if(!(i%5))text(String(i===0?12:i/5),x+(r-52)*sin(a),y-(r-52)*cos(a)+9,23,ink)
   }
   if(K===3&&!pref.reduced)angle+=dt*(m.won?0:1.36-count*.42);else angle=1.03;
   for(let [l,a,c] of [[.53,2.3,ink],[.8,angle,red]]){
     save(x,y,a);rect(-5,-r*l,10,r*l+26,c,4);pop()
   }
   E(x,y,12,12,gold);
   if(K===3){
     let a=angle-.52;
     save(x,y,a);person(0,-r,.72,blue,m.won?0:sin(t*19));pop();
     for(let i=0;i<3;i++){let b=(i*4+1)*T/12;spot(x+(r-17)*sin(b),y-(r-17)*cos(b),i,44)}
   }
 }
 function fan(){
   let s=K===6?smooth(end):0;
   if(!plate())rect(-2800,-2900,6300,6200,shade(-40,820,'#254361',ink));
   for(let j of [-1,1])for(let k of [-1,1])line('#426079',11,600+j*2300,350+k*1470,600,350);
   E(600,350,281,281,'#192e44');ring(600,350,278,mint,4);ring(600,350,254,blue,11);
   if(!pref.reduced)angle+=dt*(1.65-q*1.27);
   sprite('fanblade',600,350,491,491,angle);
 for(let i=0;i<5;i++){
     g.beginPath();g.strokeStyle='#a8dcccaa';g.lineWidth=2;
     for(let j=0;j<=160;j++){let a=j*T/160,r=84+37*i+(1-q)*sin(a*8+t*5+i)*17;g.lineTo(600+r*cos(a),350+r*sin(a))}
     g.stroke()
   }
   ring(600,350,63,cream,3);glow(600,350,149+190*q,'#ffcc82',.55+s*.4);
   rect(-2400,-1800,6200,4200,'rgba(255,183,92,'+s*.36+')');spot(600,350,0,74,false);
 }
 function shineRain(){
   if(K===4){
     streets();g.save();g.globalAlpha=pref.reduced?1:smooth(t/1.4);rain();pop();
     walk+=dt*(t<1?40:m.won?11:83);let x=305+425*(.5-.5*cos(walk/169));
     person(x,541,1.34,blue,sin(t*(m.won?2:11)),false,m.won?6:0)
   }else{sky();city(491);rain();frame()}
   if(K===7){
     let x=drag?drag.x:600+204*sin(t*1.34+seed)+67*sin(t*3.2);
     let y=drag?drag.y:341+103*cos(t*1.55)+32*cos(t*3.75+seed);
     if(m.won){x=path.at(-1)?.[0]||600;y=path.at(-1)?.[1]||350}
     if(!m.won)path.push([x,y]);if(path.length>31)path.shift();
     path.forEach(([a,b],i)=>E(a,b,(i+1)*.25,(i+1)*.25,'#fff0ba66'));
     if(!m.won){beacon(x,y,19);spot(x,y,0,69,false)}
     else for(let i=1;i<56;i++){let u=end*107*(i%6+1);star(x+u*sin(i*8),y+u*cos(i*8),max(.1,11-4*end))}
     return
   }
   for(let i=0;i<need;i++){
     let v=used.get(i),x=295+i*620/(need-1)+22*sin(i*4+t),y=171+(t*47+128*i+seed)%294;
     if(v&&K===2){
       let f=smooth((age-v.when)*1.56),a=T*i/5;
       x=v.x+(600+74*sin(a)-v.x)*f;y=v.y+(549-74*cos(a)-v.y)*f;
       glow(x,y,28);star(x,y,14);
     }else if(!v)drop(x,y,i)
   }
   if(m.won&&K===2){g.save();g.globalAlpha=smooth(end/.8);let p=[];for(let i=0;i<=5;i++)p.push(600+74*sin(i*2*T/5),549-74*cos(i*2*T/5));line(cream,3,...p);glow(600,546,144);pop()}
 }
 function drop(x,y,i){
   if(used.has(i))return;
   if(drag?.i===i){x=drag.x;y=drag.y}
   glow(x,y,59,'#a4eaff',.81);P(cream,x-16,y-6,x,y-37,x+16,y-6);E(x,y,17,19,cream);E(x-6,y-5,6,8,'#fff');
   spot(x,y,i,54,false)
 }
 // The lane and its reflection share a coordinate system measured on the drawing.
 const pool={x:1031,y:736,rx:318,ry:115},cells=[];
 let shore,veil,cover,submerged=0;
 const reflection=K===19?document.createElement('canvas'):null;
 if(reflection){reflection.width=564;reflection.height=160}
 function reservoir(){
   const outline=[];
   for(let j=0;j<100;j++){
     const a=T*j/100,d=1+.052*sin(7*a)+.032*cos(13*a)+.016*cos(29*a);
     outline.push(pool.x+pool.rx*cos(a)*d,pool.y+pool.ry*sin(a)*d)
   }
   shore=nib(outline,true,2);
   veil=document.createElement('canvas');veil.width=720;veil.height=296;
   cover=veil.getContext('2d');cover.translate(-675,-588);
   cover.fillStyle='#172d4afc';cover.fillRect(675,588,720,296);
   cover.lineCap='round';
   for(let i=0;i<1740;i++){
     const x=675+rand()*720,y=588+rand()*296;
     cover.strokeStyle=['#5c7e9546','#10204e9e','#95adbc46','#2e4672a3'][i%4];cover.lineWidth=1+rand()*6;
     cover.beginPath();cover.moveTo(x,y);cover.lineTo(x+rand()*71,y-4+rand()*7);cover.stroke()
   }
   cover.globalCompositeOperation='destination-out';cover.strokeStyle='#000';cover.lineWidth=98;
   for(let x=695;x<1375;x+=12)for(let y=600;y<872;y+=10){
     if(hypot((x-pool.x)/pool.rx,(y-pool.y)/pool.ry)<.98)cells.push({x,y})
   }
 }
 function inPool(x,y){
   return goal&&hypot((x-goal.x)/goal.rx,(y-goal.y)/goal.ry)<1.12
 }
 function clean(x0,y0,x1,y1){
   if(!cover||!goal)return;
   const z=goal.rx/pool.rx,ax=pool.x+(x0-goal.x)/z,ay=pool.y+(y0-goal.y)/z;
   const dx=(x1-x0)/z,dy=(y1-y0)/z;
   if(!dx&&!dy)return;
   cover.beginPath();cover.moveTo(ax,ay);cover.lineTo(ax+dx,ay+dy);cover.stroke();
   for(let cell of cells){
     if(cell.done)continue;
     const u=cell.x-ax,v=cell.y-ay,s=clamp((u*dx+v*dy)/(dx*dx+dy*dy));
     if(hypot(u-s*dx,v-s*dy)<49){cell.done=true;submerged++}
   }
   progress(submerged/(cells.length*.70))
 }
 function rainLane(){
   if(!shore)reservoir();
   const cw=w/scale,ch=h/scale,z=min(1370,max(1258,cw))/1672;
   const dx=600-836*z,dy=350-470*z;
   goal={x:dx+pool.x*z,y:dy+pool.y*z,rx:pool.rx*z,ry:pool.ry*z};
   rect(600-cw/2-2,350-ch/2-2,cw+4,ch+4,'#0d1a36');
   if(!artwork.naturalWidth)return;
   save(dx,dy,0,z);
   const W=artwork.naturalWidth,H=artwork.naturalHeight;
   // Frame the full street on tall screens without moving the curb or the light.
   const pad=max(0,(cw/z-1672)*.5+1);
   if(pad>0){
     g.drawImage(artwork,0,0,W*.16,H,-pad,0,pad+1,941);
     g.drawImage(artwork,W*.84,0,W*.16,H,1671,0,pad+1,941)
   }
   if(ch>941*z+3){
     rect(-pad,-2200,1672+pad*2,2201,'#132747');
     rect(-pad,940,1672+pad*2,2200,'#0e203a');
     line('#987c5e',4,-pad,-2,1672+pad,-2);
     line('#987c5e',4,-pad,943,1672+pad,943)
   }
   g.drawImage(artwork,0,0,1672,941);
   g.save();g.clip(shore);
   // Mirror about the foot of the lamp. Compress vertically on the road,
   // with a few pixels of lateral displacement from the rain.
   g.save();g.translate(0,545*1.65);g.scale(1,-.65);
   for(let sy=36;sy<474;sy+=5){
     const offset=2.5*sin(sy*.102+t*3)+1.5*cos(sy*.34-t*4)+1.2*sin(sy*.91+t);
     g.drawImage(artwork,0,H*sy/941,W,H*5.55/941,offset,sy,1672,5.55)
   }
   pop();
   rect(670,580,725,320,'#26426529');
   for(let i=0;i<25;i++){
     const y=644+i*8.5,x=1035+77*sin(i*23+t*.7);
     line(i%2?'#ffd28073':'#ffe5a049',2+i%3,x-24,y,x+39+28*cos(i*17),y+1)
   }
   g.save();g.globalAlpha=1-smooth(end/(pref.reduced?.35:.85));g.drawImage(veil,675,588);pop();
   for(let j=0;j<12;j++){
     const u=(j*.43+t*.59)%1;
     g.save();g.globalAlpha=.74*sin(PI*u);
     ring(751+(j*193)%558,650+(j*71)%171,6+51*u,'#a2cce5a3',2.8,.23);pop()
   }
   pop();
   g.lineWidth=3;g.strokeStyle='#92b1c7ac';g.stroke(shore);
   for(let i=0;i<10;i++){
     const a=1.27+i*.54;
     const x=pool.x+pool.rx*cos(a),y=pool.y+pool.ry*sin(a);
     line('#fdcc7d96',2.6,x-9,y+5,x+26,y+3)
   }
   pop();rain()
 }

 function puddle(){
   if(K===10){rainLane();return}
   if(K===21){
     const growth=count-1+smooth((age-hitTime)/.7);sky();city(528);rain();frame();goal={x:622,y:545,rx:122,ry:97};
     const height=138+growth*62;
     sprite('plant',617,610-height/2,height*.96,height,.018*sin(t*2));
 glow(618,518,72,'#ffe58b',.35)
   }else{
     const height=plate();
     if(!height)streets();
     const horizon=height?350+.06*height:434;
     const x=646,y=horizon-101,mirror=2*horizon-y;
     glow(x,y,98,'#ffad59',.83);
     E(x,y,38,38,'#ffbb5ce0');E(x,y,35,35,'#fff3baff');
     for(let i=0;i<4;i++)line('#ffcf9677',3,x-52,y+17+5*i,x+49,y+17+5*i);
     goal={x,y:mirror+13,rx:246,ry:65};
     const outline=[];
     for(let i=0;i<96;i++){
       const a=i*T/96,r=1+.045*sin(7*a)+.034*cos(13*a);
       outline.push(x+goal.rx*r*cos(a),goal.y+goal.ry*r*sin(a))
     }
     const bank=nib(outline,true,1.2);
     g.save();g.clip(bank);
     // Reflect the painted sky about the road's vanishing line, in rippling strips.
     const reveal=(count-1+smooth((age-hitTime)/.8))/3,d=canvas.width/w;
     reflection.getContext('2d').drawImage(canvas,(X+(x-282)*scale)*d,(Y+(y-94)*scale)*d,564*scale*d,160*scale*d,0,0,564,160);
     g.globalAlpha=.18+.76*reveal;
     save(x,mirror);g.scale(1,-1);
     for(let j=-64;j<90;j+=4){
       const u=2*sin(j*.22+t*3)+1.5*sin(j*.71-t*2);
       g.drawImage(reflection,0,90-j,564,4.4,-282+u,-j-4,564,4.4)
     }
     pop();g.globalAlpha=1;
     rect(x-282,mirror-66,564,160,'rgba(26,48,77,'+(.53-.42*reveal)+')');
     for(let i=0;i<10;i++){
       const v=(t*.62+i*.43)%1;
       ring(x+203*sin(i*2.8),goal.y+41*cos(i*5.3),5+46*v,'#c7e4f77d',1.8,.22)
     }
     pop();
     g.lineWidth=2;g.strokeStyle='#a4bcd28c';g.stroke(bank);
     rain()
   }
   for(let i=0;i<3;i++)drop(K===19?[293,505,927][i]:322+i*283,190+(i*74+t*22)%122,i)
 }
 function curtains(){
   plate();rect(-2400,-2400,5400,5400,'#6d878b63');rect(-2200,570,5100,2900,midnight);
   rect(287,92,638,413,shade(100,520,'#accadd','#fff0bf'));
   for(let i=0;i<7;i++)rect(311+i*86,356-38*cos(i),81,138+38*cos(i),'#71949f');
   for(let i=0;i<4;i++)rect(287+207*i,92,17,419,wood);
   rect(259,494,685,22,cream);rect(225,80,758,17,ink);
   for(let j of [-1,1]){
     let x=606+j*234*(1-q);
     save(x,94);g.scale(j,1);
     let len=42+q*240;
     for(let k=0;k<9;k++){
       P(k%2?'#396880':'#549296',k*len/9,0,(k+1)*len/9+4,0,(k+1)*(len+64)/9+2,425+7*cos(k),k*(len+64)/9,430)
     }pop();
     spot(x,307,j===1?1:0,58)
   }
   rect(960,193,119,369,'#d8dfce',13);rect(973,207,92,79,midnight,5);
   for(let i=0;i<5;i++)rect(978,216+i*14,84,4,sea);
   E(1023,306,6,6,mint);
   rect(-2100,-2600,5900,5300,'rgba(10,22,52,'+(.66*q)+')');
   if(m.won)for(let i=0;i<3;i++)ring(1007,251,(t*33+i*37)%119,'#99e0da77',2)
 }
 function monitor(){
   if(!plate())rect(-2700,-2800,6700,5900,shade(0,750,blue,ink));
   rect(-2200,553,5800,37,sea);rect(559,441,82,112,light);rect(440,520,320,33,blue);
   paper(()=>rect(263,130,674,379,'#b4cfd0',22));rect(279,149,640,333,midnight,16);rect(303,170,486,282,'#031016',5);
   E(849,360,43,43,blue);ring(849,360,26,m.won?mint:cream,5);rect(839,327,20,27,blue);line(cream,6,849,324,849,351);
   for(let i=0;i<3;i++)rect(822,192+33*i,60,13,sea,3);
   if(!m.won){glow(849,360,62,'#ffe295',.27+.25*cos(t*5));spot(849,360,0,60,false)}
   else{
     g.save();g.globalAlpha=smooth(end/.6);for(let j=0;j<13;j++)line('#154444',1,314,188+20*j,776,188+20*j);
     for(let j=0;j<23;j++)line('#154444',1,326+20*j,180,326+20*j,438);
     g.beginPath();
     for(let x=0;x<min(395,end*382);x++){
       let u=(x/113+end*.9)%1,y=310+1.38*sin(x*3+Math.floor(t*6))+8*cos(u*T)-68*Math.exp(-((u-.5)**2)*630)+28*Math.exp(-((u-.57)**2)*470)-16*Math.exp(-((u-.72)**2)*170);
       g.lineTo(321+x,y)
     }
     g.strokeStyle='#91eeaf';g.lineWidth=4;g.stroke();text('72',747,230,33,mint);E(848,415,5,5,mint);pop()
   }
 }
 function phone(){
   if(!plate())rect(-2900,-2700,6300,5900,shade(20,700,'#846c8a','#454663',ink));
   for(let i=-6;i<12;i++)P(i%2?'#1c2a451a':'#ffffff0d',-2600+i*305,1100,-790+i*305,-1200,-590+i*305,-1190,-2360+i*305,1100);
   paper(()=>rect(432,69,336,551,'#15263d',40));rect(444,82,312,519,'#ede7d9',30);
   rect(541,82,118,12,ink,6);text('妈妈',600,131,21,ink);text('‹',472,133,30,ink);text('···',711,129,18,ink);
   E(481,190,22,22,red);rect(517,170,150,43,'#fffdf8',9);text('早点休息呀',592,198,19,ink);
   E(720,257,21,21,sea);rect(467,232,221,201,midnight,10);
   save(468,233);g.beginPath();g.roundRect(0,0,219,199,10);g.clip();
   rect(0,0,220,200,shade(0,200,ink,sea));E(160,41,21,21,cream);
   rect(31,97,166,120,blue);P(wood,21,97,109,61,202,97);rect(96,148,27,52,ink);
   for(let i=0;i<5;i++)rect(46+i*28,112,15,15,gold);
   tree(24,205,.53,mint);tree(199,202,.61,sea);if(count>0){g.save();g.globalAlpha=m.won?1:smooth((age-hitTime)*2);rain(0,0,221,200);pop()}
   pop();E(577,335,36,36,'#051c32a6');
   if(count===1){rect(564,318,9,34,cream);rect(581,318,9,34,cream)}else P(cream,567,315,594,335,567,355);
   spot(577,335,0,66,false);
   rect(478,515,248,48,'#fffcf2',23);rect(545,582,110,5,blue,2);text('＋',696,547,22,blue)
 }

// The bed, sleepers, axles and couplers use the same projected route.
 const bend=390,depth=846;
 function station(x){return x<=bend?x:bend-depth*Math.log(1-(x-bend)/depth)}
 function railAt(s){
   const z=Math.exp(-max(0,s-bend)/depth);
   const x=s<=bend?s:bend+depth*(1-z);
   const y=535-170*smooth((x-318)/708);
   return {x,y,z}
 }
 function bogies(s){
   const rear=railAt(s-73),front=railAt(s+73);
   const dx=front.x-rear.x,dy=front.y-rear.y;
   return {x:(rear.x+front.x)/2,y:(rear.y+front.y)/2,a:Math.atan2(dy,dx),size:hypot(dx,dy)/146}
 }
 function carPoint(car,u,v){
   return {x:car.x+car.size*(u*cos(car.a)-v*sin(car.a)),y:car.y+car.size*(u*sin(car.a)+v*cos(car.a))}
 }
 function dawnTrain(){
   sky(true);
   const edge=station(1102),rail=[],far=[],bed=[];
   for(let s=min(-230,586-w/(2*scale));s<edge+10;s+=10){
     const {x,y,z}=railAt(min(s,edge));
     rail.push(x,y);far.push(x-6*z,y+18*z);bed.unshift(x-8*z,y+24*z)
   }
   P('#30374a',...rail,...bed);
   for(let s=-220;s<=edge;s+=26){
     const {x,y,z}=railAt(s);
     line('#694639',10*z,x+1*z,y-2*z,x-9*z,y+23*z);
     line('#bf8558',6*z,x,y-2*z,x-10*z,y+22*z)
   }
   line('#343242',6,...far);line('#b9a994',2,...far);
   // No pencil jitter at the running surface. The wheel contact must stay on it.
   const track=nib(rail,false,0);
   g.strokeStyle='#252539';g.lineWidth=7;g.stroke(track);
   g.strokeStyle='#f8dfac';g.lineWidth=3;g.stroke(track);
   const terminal=station(961),release=station(666);
   const run=smooth(end/(pref.reduced?.72:2.18));
   const lead=m.won?release+(terminal-release)*run:station(343+323*q);
   const cars=Array.from({length:4},(_,i)=>bogies(lead-i*225));
   for(let i=1;i<cars.length;i++){
     const a=carPoint(cars[i-1],-94,-32),b=carPoint(cars[i],94,-32);
     line(ink,12*cars[i-1].size,a.x,a.y,b.x,b.y);
     line('#b8845d',4*cars[i-1].size,a.x,a.y,b.x,b.y)
   }
   for(let n=cars.length-1;n>=0;n--){
     const car=cars[n];
     save(car.x,car.y,car.a,car.size);
     for(let u of [-73,73]){
       const spin=lead/14;
       g.beginPath();g.arc(u,-14,14,0,T);paint('#191932');g.fill();
       ring(u,-14,9.5,'#e6ba84',2.4);
       line(cream,2,u-7*cos(spin),-14-7*sin(spin),u+7*cos(spin),-14+7*sin(spin))
     }
     PastelTrain.draw(g,0,-56,207,82,false,n===0,4,j=>j%3===1&&n?0:1,'',n);
     if(!n)glow(101,-46,24,'#ffda77',.71);
     pop()
   }
   if(!m.won){
     const c=carPoint(cars[0],0,-64);
     beacon(c.x,c.y,11);
     for(let i=0;i<cars.length;i++){
       const car=cars[i];
       for(let u of [0,66,-66]){
         let p=carPoint(car,u,-60);
         spot(p.x,p.y,i*3+(u===0?0:u>0?1:2),max(38,66*car.size),false)
       }
     }
     star(963,337,17+2*sin(t*3),cream)
   }
 }

 function train(){
   if(K===18){dawnTrain();return}
   const vintage=K===16,close=vintage||K===13;
   sky();if(K===11)streets();else if(close)hills(343);else city(462);
   let r=close?1.7:K===11?.74:K===23?.83:1;
   if(K===13)r=.83+.96*smooth(age/3.2);
   let x=close?600+sin(t*.43)*31:415+Math.sin(t*.52-.8)*165;
   let y=close?329:K===11?311:367;
   if(K===23)x+=q*232;
   if(!close&&m.won)x+=end*end*1490;
   if(K===23&&!m.won)x=min(880,x);
   const rail=y+r*74;
   {
     for(let i=-6;i<12;i++)rect(i*247,rail+10,25,K===11?109:805,ink);
     rect(-2500,rail,5400,22,ink);line(light,3,-2300,rail,3000,rail);
   }
   if(K===11&&!artwork.naturalWidth){lamp(179,564,1.08);lamp(1103,566,.94)}
   if(m.won&&!close){
     let z=K===11?max(0,820-end*400):max(-350,50-end*800);
     for(let i=0;i<3;i++)line(['#fff4bd','#f7a566','#9aefe8'][i],3,z,y+i*6,1700,y+i*6);
     if(K===23){g.save();g.globalAlpha=smooth(end/2);rect(-2600,-2100,5700,rail+2100,shade(40,rail,'#14294700','#ec9c8259','#ffe3ab'));pop()}
   }
   save(x,y,0,r);
   const n=vintage?2:3;
   for(let j=close?0:3;j>=0;j--){
     const cx=j?-405-(j-1)*327:0;
     save(cx,0);if(j)g.scale(.665,1);
     for(const wx of [-183,-129,129,183]){
       g.beginPath();g.arc(wx,59,15,0,T);paint(ink);g.fill();
       ring(wx,59,10,'#d2a265',2.5);
       line(cream,2,wx-6*cos(t*3),59-6*sin(t*3),wx+6*cos(t*3),59+6*sin(t*3))
     }
     if(j)rect(228,22,42,10,ink);
     PastelTrain.draw(g,0,0,474,135,vintage,!j,j?4:n,i=>j||K===23?(i+j)%3?1:0:used.has(i)?smooth((age-used.get(i).when)/.54):0,close?(vintage?'old':'home'):'',j);
     pop()
   }
   glow(231,15,58);
   if(K!==23)for(let i=0;i<n;i++)if(!used.has(i))beacon((i-(n-1)/2)*134,-10,9);
   pop();
   if(K===23)spot(x,y,0,65);else for(let i=0;i<n;i++)spot(x+(i-(n-1)/2)*134*r,y-10*r,i,50,false);
   if(m.won&&K===8){
     g.save();g.globalAlpha=smooth((end-.54)/1.12);
     rect(-2600,-2000,6000,5300,'#c49d7a');paper(()=>rect(206,95,788,524,'#ffe4a0'));
     rect(206,95,788,74,'#f4cf8e');
     for(let i=0;i<7;i++)line('#946b493b',1,238,215+i*51,962,215+i*51);
     let n=278+607*smooth((end-1)/2);
     line(ink,3,278,367,n,367);save(n,367,-.8);P(wood,0,0,32,-13,32,13);P(ink,0,0,12,-5,12,5);rect(32,-13,362,26,red);rect(32,-10,362,7,gold);pop();pop()
   }
 }

 function draw(){
   const W=innerWidth,H=innerHeight,d=min(devicePixelRatio||1.25,2,2048/max(W,H));
   if(W!==w||H!==h){
     w=W;h=H;canvas.width=Math.floor(w*d);canvas.height=Math.floor(h*d);
     scale=min(h/710,w/(K===12?510:K===15?600:K===6?700:K===22?846:1020));X=w*.5-600*scale;Y=h*.5-350*scale
   }
   points=[];g.setTransform(scale*d,0,0,scale*d,X*d,Y*d);g.lineCap='round';g.lineJoin='round';
   if(all(0,14))owl();
   if(all(1,9,17))cat();
   if(all(2,4,7))shineRain();
   if(all(3,15))clock();
   if(all(5,8,11,13,16,18,23))train();
   if(all(10,19,21))puddle();
   if(K===6)fan();
   if(K===12)phone();
   if(all(3,6,15,22)){leaves(130,765,1.11,-1);leaves(1080,784,.86,1)}
   if(K===20)curtains();
   if(K===22)monitor();traces();texture();
   m.points=points;m.goal=goal;m.transform=[X,Y,scale]
 }
 function progress(amount){q=clamp(amount);meter();if(q>=.999)win()}
 function move(x,y){
   if(!drag||m.won)return;
   let dx=x-drag.x,dy=y-drag.y;Object.assign(drag,{x,y});
   if(K===7){
     if(age-drag.start>.12)progress(q+hypot(dx,dy)/1050)
   }else if(K===10){
     clean(x-dx,y-dy,x,y);
   }else if(K===15){
     swing=max(-.66,min(.66,(600-x)/270));
     if(Math.abs(swing)>.27&&Math.sign(swing)!==side){
       side=Math.sign(swing);count++;meter();if(count===6)win()
     }
   }else if(K===18)progress(q+dx/323);
   else if(K===20)progress(q+(drag.i===0?dx:-dx)/233);
   else if(all(1,9,17)){
     const p=points.find(p=>p.i===count);if(p&&hypot(x-p.x,y-p.y)<p.r)collect(p)
   }
 }
 function coords(e){return [(e.clientX-X)/scale,(e.clientY-Y)/scale]}
 function nearest(x,y){
   return points.filter(o=>hypot(x-o.x,y-o.y)<o.r).sort((a,b)=>hypot(x-a.x,y-a.y)-hypot(x-b.x,y-b.y))[0]
 }
 canvas.onpointerdown=e=>{
   if(m.won||drag||sheet.open)return;
   let [x,y]=coords(e),p=nearest(x,y);
   if(K===10&&inPool(x,y))p={i:0};
   if(K===20&&y>78&&y<533&&(x<370+240*q||x>841-240*q))p={i:x<604?0:1};
   if(K===23&&points[0]&&Math.abs(y-points[0].y)<72&&Math.abs(x-points[0].x)<185)p=points[0];
   if(!p)return;
   AudioGarden.unlock();canvas.setPointerCapture(e.pointerId);
   drag={x,y,i:p.i,pointer:e.pointerId,start:age};
   if(!all(6,7,10,15,18,19,20,21,23))collect(p);
   draw()
 };
 canvas.onpointermove=e=>{
   const [x,y]=coords(e);
   if(drag&&drag.pointer===e.pointerId)move(x,y);
   canvas.style.cursor=drag?'grabbing':(nearest(x,y)||K===10&&inPool(x,y)?'pointer':'default')
 };
 canvas.onpointerup=e=>{
   if(!drag||drag.pointer!==e.pointerId)return;
   const [x,y]=coords(e);move(x,y);
   if(all(19,21)&&hypot((x-goal.x)/goal.rx,(y-goal.y)/goal.ry)<1.16)collect(drag);
   drag=null;draw()
 };
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.pointer===e.pointerId)drag=null};
 function tick(ms){
   if(!canvas.isConnected)return;requestAnimationFrame(tick);
   if(document.hidden||sheet.open){then=ms;drag=null;return}
   if(ms-then<45)return;
   dt=then?min(.075,(ms-then)/1000):.02;then=ms;age+=dt;
   if(!pref.reduced)t+=dt;
   if(m.won)end=age-wonAt;

   if(!m.won&&drag&&all(6,23))progress(q+dt/1.6);
   if(!m.won&&all(6,23)&&!drag&&q>0)progress(q-dt*.35);
   if(!pref.reduced||drag||m.won||w!==innerWidth||h!==innerHeight||q>0)draw()
 }
 readyCast();meter();draw();requestAnimationFrame(tick)
}

