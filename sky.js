// Shared space, with depth-dependent parallax, perspective and meteor trails.
const Space=(()=>{
 const cv=document.createElement('canvas'),g=cv.getContext('2d');
 cv.id='space';cv.setAttribute('aria-hidden','true');document.querySelector('#wash').after(cv);
 let x=0,y=0,dx=0,dy=0,zoom=1,turn=0,was='',last=-200;
 const stars=Array.from({length:790},()=>[Math.random(),Math.random(),Math.random()**2,Math.random()*7]);
 window.addEventListener('pointermove',e=>{dx=e.clientX/innerWidth-.5;dy=e.clientY/innerHeight-.5},{passive:true});
 const wrap=(x,w)=>((x%w)+w)%w;
 function skyFrame(ms){
   if(!cv.isConnected)return;
   requestAnimationFrame(skyFrame);
   if(document.hidden||ms-last<33)return;
   const w=innerWidth,h=innerHeight;
   if(!['explore','home','end'].includes(page)){if(was!=='off')g.clearRect(0,0,cv.width,cv.height);was='off';return}
   if(pref.reduced&&was===page&&cv.width===w&&cv.height===h)return;
   if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
   was=page;last=ms;const t=pref.reduced?0:ms*.001;
   x+=((pref.reduced?0:dx)-x)*.045;y+=((pref.reduced?0:dy)-y)*.045;
   const z=['home','explore'].includes(page)?zoom:1;
   $('#sea').style.transform='translate('+(-x*26+Math.sin(turn)*13)+'px,'+(-y*20)+'px) scale('+(1.125+(z-1)*.065)+')';
   g.clearRect(0,0,w,h);
   for(let [u,v,d,r] of stars){
     let speed=9+95*d,scale=1+(z-1)*d*.32;
     let a=wrap((u-.5)*w*scale+w*.5+speed*(.025*t-x+turn*.26),w),
         b=wrap((v-.5)*h*scale+h*.5-speed*y+3*Math.sin(t*.34+r),h);
     g.globalAlpha=.37+.22*Math.sin(t*(1+d)+r)+d*.25;
     g.fillStyle=r>5?'#ffe6c2':'#d3ecff';
     g.beginPath();g.arc(a,b,.36+d**4*1.13,0,7);g.fill();
     if(d>.96&&r>3){
       g.globalAlpha*=.39;g.fillRect(a-.5,b-4,1,8);g.fillRect(a-3,b-.5,6,1)
     }
   }
   if(!pref.reduced)for(let j=0;j<3;j++){
     const s=(t+j*4.77+.31)%14,e=Math.floor((t+j*4.77+.31)/14);
     if(s>1.34)continue;
     const a=w*(.32+((e*.62+j*.38)% .68))-s*w*.31,b=h*(.046+j*.12+s*.24);
     const l=Math.min(177,w*.157),end=b-l*.49;
     const f=g.createLinearGradient(a,b,a+l,end);f.addColorStop(0,'#effbff');f.addColorStop(.16,'#bddcff99');f.addColorStop(1,'#ccdfff00');
     g.globalAlpha=Math.sin(s*2.34);g.strokeStyle=f;g.lineWidth=1.4;g.beginPath();g.moveTo(a,b);g.lineTo(a+l,end);g.stroke();
     g.fillStyle='#fff';g.beginPath();g.arc(a,b,1.6,0,7);g.fill()
   }
   g.globalAlpha=1
 }
 requestAnimationFrame(skyFrame);
 function cloud(el,i){
   const canvas=document.createElement('canvas');canvas.width=canvas.height=216;canvas.className='dust';el.prepend(canvas);
   const c=canvas.getContext('2d'),seed=i*1.76,clr=['171,220,255','255,210,165','175,244,223','219,201,255','255,224,192'][i%5];
   const mini=el.classList.contains('pearl');const particles=Array.from({length:mini?84:235},(_,n)=>[Math.random()*6.28,mini?56+Math.random()*39:Math.random()**1.65*92,Math.random()-.5,n%3]);
   let prev=-100,mode='';
   function spin(ms){
     if(!canvas.isConnected)return;
     requestAnimationFrame(spin);
     const state=el.className;
     if(el.hidden||document.hidden||(ms-prev<50&&mode===state)||(pref.reduced&&mode===state))return;
     mode=state;prev=ms;
     const t=pref.reduced?0:ms*.00064,sel=el.matches('.on,.fav,:hover,:focus-visible');
     c.clearRect(0,0,216,216);c.save();c.translate(108,108);c.rotate(Math.sin(seed+t*.33)*.58);c.globalCompositeOperation='lighter';
     if(!mini){const fog=c.createRadialGradient(0,0,1,0,0,99);
     for(let [at,alpha] of [[0,.95],[.105,.68],[.32,.27],[.62,.10],[1,0]])fog.addColorStop(at,'rgba('+clr+','+alpha+')');
     c.fillStyle=fog;c.fillRect(-108,-108,216,216);}
     c.fillStyle='rgb('+clr+')';
     for(let [a,r,h,m] of particles){
       let b=a+t*(.43+17/(19+r))+seed,z=Math.sin(b)*r;
       let u=Math.cos(b)*r,v=z*(.4+.14*Math.sin(seed+t*.45))+h*(18+r*.32);
       c.globalAlpha=Math.min(1,(sel?.92:.7)*(.64+.26*Math.cos(a*9+t*3)+.12*Math.sin(b)));
       c.beginPath();c.arc(u,v,(mini?.48+m*.27:.68+m*.51)*(1+z*.004),0,7);c.fill()
     }
     if(mini){c.restore();return}c.globalAlpha=.85;c.fillStyle='white';c.rotate(-Math.sin(seed+t*.33)*.58);
     c.fill(new Path2D('M0 -29 Q1 -2 23 0 Q1 2 0 29 Q-1 2 -23 0 Q-1 -2 0 -29'));c.restore()
   }
   spin(0)
 }
 function controls(root,rotate,home){
   let scale=1,dist=0,moved=false;
   const area=root.parentElement,points=new Map();
   const set=n=>{
     scale=Math.min(home?1.36:1.84,Math.max(.65,n));zoom=scale;
     root.style.setProperty('--zoom',scale);
     area.querySelector('.zread').textContent=Math.round(scale*100)+'%';
     rotate(0,0,scale)
   };
   const group=document.createElement('div');group.className='zoombar';
   group.innerHTML='<button aria-label="缩小">−</button><button class="zread" aria-label="还原缩放">100%</button><button aria-label="放大">＋</button>';
   area.append(group);
   [...group.children].forEach((b,i)=>b.onclick=()=>set(i===1?1:scale*(i?1.17:1/1.17)));
   set(1);
   area.onwheel=e=>{if(e.target.closest('.pick'))return;e.preventDefault();set(scale*Math.exp(-Math.sign(e.deltaY)*.092))};
   const distance=()=>Math.hypot(...[0,1].map(k=>[...points.values()][0][k]-[...points.values()][1][k]));
   area.addEventListener('pointerdown',e=>{
     if(e.target.closest('button:not(.pin),.pick')||points.size>=2)return;
     if(!points.size)moved=false;
     points.set(e.pointerId,[e.clientX,e.clientY]);
     if(points.size===2)dist=distance();
     if(!e.target.closest('.pin'))area.setPointerCapture(e.pointerId);
   });
   area.addEventListener('pointermove',e=>{
     const p=points.get(e.pointerId);if(!p)return;
     const mx=e.clientX-p[0],my=e.clientY-p[1];
     if(points.size===1&&!moved&&Math.hypot(mx,my)<4)return;
     moved=true;points.set(e.pointerId,[e.clientX,e.clientY]);
     if(points.size===2){let d=distance();if(dist>5)set(scale*d/dist);dist=d}
     else{turn+=mx*.005;rotate(mx*.008/scale,my*.008/scale,scale)}
   });
   for(let name of ['pointerup','pointercancel','lostpointercapture'])area.addEventListener(name,e=>points.delete(e.pointerId));
   area.addEventListener('click',e=>{if(moved&&e.detail&&e.target.closest('.pin')){e.stopPropagation();e.preventDefault()}},true)
 }
 return {cloud,controls};
})();

// Keep the previous picture while the next screen comes into focus.
function dissolve(to){
 document.querySelector(".relic")?.remove();
 const old=stage.firstElementChild;if(pref.reduced||!old)return;
 document.querySelector('.relic')?.remove();
 const relic=document.createElement('div');relic.className='relic';
 const clone=old.cloneNode(true);
 const sources=old.querySelectorAll('canvas');
 clone.querySelectorAll('canvas').forEach((el,i)=>el.getContext('2d').drawImage(sources[i],0,0));
 clone.querySelectorAll('[data-a]').forEach(b=>b.removeAttribute('data-a'));
 if(page==='story'){
   const pose=clone.querySelector('.exposure');
   if(pose){pose.style.opacity=getComputedStyle(old.querySelector('.exposure')).opacity;pose.style.animation='none'}
 }
 relic.append(clone);relic.inert=true;document.body.append(relic);
 let slow=to==='fade'||page==='fade',duration=slow?1000:page===to?300:to==='end'?1150:810;
 const frames=page==='story'&&to==='story';
 const anim=relic.animate(frames?[{opacity:1,offset:0},{opacity:1,offset:.22},{opacity:0}]:[{opacity:1},{opacity:0}],{duration,easing:frames?'steps(4,end)':'ease-in-out',fill:'forwards'});
 anim.onfinish=()=>relic.remove();setTimeout(()=>relic.remove(),duration+100)
}
