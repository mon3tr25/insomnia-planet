// Orthographic projection of a textured sphere. All labels share its rotation.
const Globe=(()=>{
 const PI=Math.PI,TAU=PI*2,{sin,cos,atan2,asin,sqrt}=Math;
 const tmp=document.createElement('canvas'),g=tmp.getContext('2d',{willReadFrequently:true});
 const picture=new Image(), N=576, mid=N/2,body=document.createElement('canvas');
 body.width=body.height=N;
 const b=body.getContext('2d'),frame=b.createImageData(N,N);
 let tex,W,H,ready=false;
 picture.onload=()=>{
   W=tmp.width=picture.naturalWidth;H=tmp.height=picture.naturalHeight;g.drawImage(picture,0,0);
   tex=g.getImageData(0,0,W,H).data;
   // Feather the longitude seam into the neighboring band.
   const seam=Math.floor(W*.085);
   for(let j=0;j<H;j++)for(let i=0;i<seam;i++){
    let a=(j*W+i)*4,z=(j*W+W-seam+i)*4;
    for(let k=0;k<3;k++)tex[a+k]=tex[z+k]+(tex[a+k]-tex[z+k])*i/seam;
   }
   W-=seam;
   // The data stride remains the original image width.
   ready=true;
 };picture.src=STRATA;
// The following projection uses unit radii. Camera faces the XY plane from +Z.
// Apply the same axial tilt and spin to the map, cloud belts and equatorial ring.
const roll=.285,cr=cos(roll),sr=sin(roll);
const lx=-.815, ly=.545, lz=.196;
const sat=x=>Math.max(0,Math.min(1,x));
const anchors=SCENES.map((_,i)=>{
  let y=.76-(i%4)*.445,t=(i<4?0:PI)+[-.48,.83,-.74,.5][i%4];
  return [sqrt(1-y*y)*sin(t),y,sqrt(1-y*y)*cos(t)];
});
// Column density over the inner, main and outer rings, including two divisions.
function density(r){
  if(r<1.145||r>1.83)return 0;
  let a=r<1.32?.23*sat((r-1.145)*8):r<1.57?.75+.15*sin(13*r):
        r<1.61?.07:r<1.758?.53:r<1.77?.10:r<1.805?.42:.15;
  return sat(a*(.99+.102*sin(r*339)+.06*sin(r*623)+.11*sin(r*101)+.08*cos(r*40)));
}
// Integrate bands across a projected pixel to soften the subpixel divisions.
const bands=new Float32Array(8193),lightBands=new Float32Array(8193);
for(let j=1;j<bands.length;j++){
  let rad=1+j/8192,a=density(rad);
  bands[j]=bands[j-1]+a;
  lightBands[j]=lightBands[j-1]+a*(.83+.085*sin(rad*66)+.06*sin(rad*485));
}
function average(rad,w){
  let at=((rad-1)*8192)|0;
  return (bands[at+w]-bands[at-w])/(2*w);
}
const topo=new Float32Array(N*N*6),uv=new Float32Array(N*N*4);
let n=0;
for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const X=(i+.5-mid)/mid,Y=(mid-j-.5)/mid,z2=1-X*X-Y*Y;
  if(z2<=0)continue;
  const x=X*cr+Y*sr,y=Y*cr-X*sr,z=sqrt(z2);
  topo[n++]=(j*N+i)*4;topo[n++]=x;topo[n++]=y;topo[n++]=z;
  topo[n++]=x*lx+y*ly+z*lz;topo[n++]=(1-z)**3;
  frame.data[(j*N+i)*4+3]=255*sat(z2*N*.29);
}
const rings=document.createElement('canvas');
rings.width=rings.height=N*2;
const rc=rings.getContext('2d'),ring=rc.createImageData(N*2,N*2);
let prev=NaN;
function tilt(pitch){
  if(prev===pitch)return;
  prev=pitch;
  const s=sin(pitch),c=cos(pitch),sun=c*ly+s*lz;
  let k=0;
  for(let i=0;i<n;i+=6){
    const x=topo[i+1],y=topo[i+2],z=topo[i+3],d=topo[i+4],rim=topo[i+5];
    const v=y*c+z*s,t=-v/sun;
    const reach=1+2*t*d+t*t;
    const shade=t>0&&reach>1.2&&reach<3.5?average(sqrt(reach),65)*sat((d+.05)*8):0;
    uv[k++]=(.5+atan2(x,z*c-y*s)/TAU)*W;
    uv[k++]=Math.min(H-1,Math.max(0,Math.floor((.5-asin(Math.min(1,Math.max(-1,v)))/PI)*H)))*tmp.width;
    const day=.5*(d+.03+sqrt((d+.03)**2+.012));
    uv[k++]=.08+Math.pow(day,.77)*(1-.74*shade)*1.02;
    uv[k++]=rim*(28+83*day)+day*day*13;
  }
  // Orthographic ray-plane intersection. Suppress far-side pixels behind
  // the globe, then test a ray to the light for the planet's shadow.
  const out=ring.data;out.fill(0);
  const open=Math.max(.003,Math.abs(s)),r2=1.83*1.83;
  for(let j=0;j<2*N;j++){
    const Y=(N-j-.5)/mid;
    let L=Math.max(0,Math.floor(N+mid*(Y*cr-1.83*open)/sr));
    let R=Math.min(N*2,Math.ceil(N+mid*(Y*cr+1.83*open)/sr));
    for(let i=L;i<R;i++){
      const X=(i+.5-N)/mid,x=X*cr+Y*sr,y=Y*cr-X*sr;
      const dz=-y/open*(s<0?-1:1),r=x*x+dz*dz;
      if(r>r2||r<1.145**2)continue;
      const z=dz*c;
      if(z<0&&X*X+Y*Y<1)continue;
      const q=lx*x+ly*y+lz*z;
      const shadow=q<0?sat((1.025-r+q*q)*20):0;
      const rad=sqrt(r),at=((rad-1)*8192)|0,p=(j*2*N+i)*4;
      const w=Math.min(380,Math.floor(16*(1/rad)*sqrt(x*x+dz*dz/(open*open))));
      const a=(bands[at+w]-bands[at-w])/(2*w);
      if(a<.005)continue;
      const lum=(lightBands[at+w]-lightBands[at-w])/(2*w*a)*(1-.89*shadow);
      out[p]=12+201*lum;out[p+1]=18+204*lum;out[p+2]=25+209*lum;
      out[p+3]=255*sat(a*(1.015-.27*open));
    }
  }
  rc.putImageData(ring,0,0);
}
function sphere(yaw,pitch){
  if(!tex)return;
  tilt(pitch);
  const shift=((yaw/TAU)%1+1)%1*W,pixels=frame.data;
  let k=0;
  for(let i=0;i<n;i+=6){
    let u=uv[k++]-shift;if(u<0)u+=W;
    const p=topo[i],x=u|0,t=(uv[k++]+x)*4,next=x>=W-1?t:t+4;
    const h=uv[k++],r=uv[k++],w=(u-x)*h,f=h-w;
    pixels[p]=tex[t]*f+tex[next]*w+r+3;
    pixels[p+1]=tex[t+1]*f+tex[next+1]*w+r*1.08+7;
    pixels[p+2]=tex[t+2]*f+tex[next+2]*w+r*1.15+14;
  }
  b.putImageData(frame,0,0);
}

 function attach(root,home,select,counts,completed,initial=0){
  const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d');
  const square=root.classList.contains('orb');
  canvas.width=2*N;canvas.height=square?2*N:N*4/3;
  const dialog=root.closest('dialog');
  const reduced=()=>document.body.classList.contains('still');
  let yaw=initial>=4?PI:0,pitch=home ? .345 : .19,drag=null,dirty=true,last=0, active=-1;
  let oldWidth=root.clientWidth;
  function rotate([x,y,z]){
    let a=x*cos(yaw)+z*sin(yaw),b=-x*sin(yaw)+z*cos(yaw);
    let h=y*cos(pitch)-b*sin(pitch);return [a*cr-h*sr,a*sr+h*cr,y*sin(pitch)+b*cos(pitch)];
  }
  let zoom=1,labels=[];
  if(!home)labels=SCENES.map((v,i)=>{
   let el=document.createElement('button');el.className='pin';el.hidden=true;el.setAttribute('aria-label',v.name);
   el.style.setProperty('--a',v.color);el.innerHTML='<i>'+icon('s'+i)+'</i><span>'+v.name+(completed.has(i)?' · ✓':'')+'</span>';
   el.onclick=()=>{select(i)};root.append(el);Space.cloud(el,i);return el;
  });
  function draw(){

    if(!tex)return;
    sphere(yaw,pitch);
    ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();
    ctx.translate(canvas.width/2,canvas.height/2);ctx.scale(mid/360,mid/360);
    ctx.drawImage(body,-360,-360,720,720);
    SOUNDS.forEach(({id},i)=>{
      if(!counts[id]||root.classList.contains("homeOrb"))return;let a=i*1.047-.16,s=.34*(i%2?1:-1),[x,y,z]=rotate([cos(s)*sin(a),sin(s),cos(s)*cos(a)]);
      if(z<.14)return;
      ctx.save();ctx.translate(x*360,-y*360);ctx.scale(1+Math.min(counts[id]-1,4)*.17,1+Math.min(counts[id]-1,4)*.17);
      ctx.fillStyle='#f7f0dd';ctx.shadowBlur=10;ctx.shadowColor='#a0b9cb';ctx.strokeStyle='#f7f0dd';ctx.lineWidth=2;
      if(i===0){ctx.beginPath();ctx.ellipse(0,0,15,5,0,0,TAU);ctx.fillStyle='#c8e2ed';ctx.fill();ctx.stroke()}
      if(i===1)ctx.fill(new Path2D('M-6 8V-7L0 -17L6 -7V8Z'));
      if(i===2)ctx.fill(new Path2D('M-9 8V-2L0 -9L9 -2V8Z'));
      if(i===3){ctx.stroke(new Path2D('M-24 2Q1 -8 27 0M-24 7Q1 -3 27 5'));ctx.fillRect(-8,-8,13,7)}
      if(i===4)for(let j=-1;j<=1;j++){ctx.translate(j*10,0);ctx.fill(new Path2D('M-7 6L0 -11L7 6Z'));ctx.translate(-j*10,0)}
      if(i===5)for(let j=-2;j<=2;j++){ctx.beginPath();ctx.arc(6*j,4*(j%2),3,0,TAU);ctx.fill()}
      ctx.restore();
    });
    ctx.drawImage(rings,-720,-720,1440,1440);
    ctx.restore();
    const placed=[],ww=root.clientWidth*zoom;
    const ranked=labels.map((el,i)=>({el,i,p:rotate(anchors[i])})).sort((a,b)=>(b.i===active)-(a.i===active)||b.p[2]-a.p[2]);
    for(let {el,i,p:[x,y,z]} of ranked){
      el.style.setProperty("--depth",.76+.36*z);el.hidden=z<.13||placed.some(([a,b])=>Math.hypot(x-a,y-b)*ww/4<42);
      if(el.hidden)continue;
      el.style.left=(50+25*x*zoom)+'%';el.style.top=(50-37.5*y*zoom)+'%';
      el.classList.toggle('on',active===i);
      const tight=placed.some(([a,b])=>Math.abs(x-a)*ww/4<116&&Math.abs(y-b)*ww/4<76);
      el.classList.toggle('compact',tight);
      el.style.zIndex=tight?'1':'2';
      placed.push([x,y]);
    }
  }
  function tick(t){if(!canvas.isConnected||(dialog&&!dialog.open))return;
   if(!document.hidden&&(dialog||!document.querySelector('dialog[open]'))&&t-last>(drag?18:55)){
    if(home&&!reduced()&&!drag){yaw+=.0023;dirty=true}
    if(!home&&root.clientWidth!==oldWidth){oldWidth=root.clientWidth;dirty=true}
    if(dirty&&ready){draw();dirty=false}last=t;
   }requestAnimationFrame(tick)}
  if(ready){draw();dirty=false}requestAnimationFrame(tick);

  if(!dialog)Space.controls(root,(a,b,z)=>{yaw+=a;pitch+=b;zoom=z;dirty=true},home);
  return {face(i){if(i>=0){let [x,y,z]=anchors[i];yaw=-atan2(x,z);pitch=asin(y)}active=i;dirty=true},turn(d){yaw+=d*.84;dirty=true},pick(i){active=i;dirty=true}};
 }
 return {attach};
})();
