// Coordinates in metres. Local -Z is the illustrated front of a paper cutout.
const NightWalk=(()=>{
 const {PI,sin,cos,atan2,min,max,hypot,abs}=Math,T=2*PI;
 const tasks=['找到尖顶别墅里的一盏小夜灯','寻找庭院后亮灯的联排别墅','找到还亮着灯的办公室','找到站着低头看猫的上班族','走近宿舍楼一层的暖光','找到巷子里亮灯的老房子','找到早市里吃面的夜班工人','找到还透着微光的病房'];
 const limits=[9,9,8,8,9,6,8.5,8];
 const goals=[[6.57,17.91],[-7.17,17.9],[-5.68,15.86],[3.28,14.58],[-3.89,17.91],[-5.74,18.61],[5.179,15.62],[7.672,12]];
 const clamp=(x,a,b)=>min(b,max(a,x));
 // Shared by the leaves' audio envelope and both rendering paths.
 function wind(t){return .792+.187*sin(.68*t+.43)+.143*sin(1.119*t-.74)}
 function build(id){
   const A=[],trees=[],walls=[],lights=[],names=[],[gx,gz]=goals[id],W=limits[id],far=[17.8,17.8,15.76,18.48,17.8,20.55,18.61,15.97][id];
   const indoor=id===2||id===7,early=id===6,old=id===5,school=id===4;
   const night=0x1e304c,navy=0x263f56,slate=0x476880,stone=0x789197,ivory=0xf0d8ac,warm=0xffcf79,lit=0xffedab,ink=0x172539,wood=0x85504a,red=0xba5946,leaf=0x36716a;
   let seed=321+id,R=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   let ox=0,oy=0,oz=0,rot=0,sc=1,motion=0;
   const coord=(x,y,z)=>[ox+sc*(x*cos(rot)+z*sin(rot)),oy+y*sc,oz+sc*(z*cos(rot)-x*sin(rot))];
   function at(x,y,z,a,f,size=1){
     const state=[ox,oy,oz,rot,sc];[ox,oy,oz]=coord(x,y,z);rot+=a;sc*=size;f();[ox,oy,oz,rot,sc]=state
   }
   function block(x,z,w,d,opaque=true){
     const [u,,v]=coord(x,0,z),a=abs(cos(rot)),b=abs(sin(rot));
     walls.push([u,v,(a*w+b*d)*sc*.5+.22,(b*w+a*d)*sc*.5+.22,opaque])
   }
   function label(x,y,z,str,width,color='#f5dea9'){names.push([...coord(x,y,z),str,width*sc,rot,color])}
   function light(x,y,z,size=1){lights.push([...coord(x,y,z),size])}
   function face(pts,color,shade=1){
     const r=(color>>16&255)*shade/255,g=(color>>8&255)*shade/255,b=(color&255)*shade/255;
     for(let i=1;i<pts.length-1;i++)for(let p of [pts[0],pts[i],pts[i+1]])A.push(p[0],p[1],p[2],r,g,b,motion)
   }
   // Cut a polygon out of thick cardstock, with a darker back and exposed edges.
   function cut(path,z,d,c){
     const front=[],back=[];
     for(let i=0;i<path.length;i+=2){front.push(coord(path[i],path[i+1],z-d*.5));back.push(coord(path[i],path[i+1],z+d*.5))}
     face(front,c);face(back,c,.85);
     for(let i=0;i<front.length;i++){
       const j=(i+1)%front.length,dx=path[j*2]-path[i*2],dy=path[j*2+1]-path[i*2+1];
       face([front[i],front[j],back[j],back[i]],c,.72-.45*dx/(hypot(dx,dy)||1)+.06*Math.sign(dy))
     }
   }
   function box(x,y,z,w,h,d,c){
     const a=x-w/2,b=x+w/2,l=y-h/2,u=y+h/2;
     cut([a,l,b,l,b,u,a,u],z,d,c)
   }
   function disc(x,y,z,w,h,d,c,n=10,a=0){
     const path=[];
     for(let i=0;i<n;i++){
       const u=w*cos(T*i/n),v=h*sin(T*i/n);
       path.push(x+u*cos(a)-v*sin(a),y+v*cos(a)+u*sin(a))
     }
     cut(path,z,d,c)
   }
   function stick(x,y,u,v,z,w,d,c){
     const m=w*.5/hypot(u-x,v-y),a=(v-y)*m,b=(x-u)*m;
     cut([x+a,y+b,u+a,v+b,u-a,v-b,x-a,y-b],z,d,c)
   }
   function shade(x,z,w,d,c=0x1c2a3a,y=.019){
     let pts=[];for(let i=0;i<12;i++)pts.push(coord(x+w*cos(i*T/12),y,z+d*sin(i*T/12)));
     face(pts,c)
   }
   // Smooth the outline in the cutting plane only, preserving the thickness of the card.
   function shaped(p,z,d,c,soft=.23){
     const path=[];
     for(let j=0;j<p.length;j+=2){
       const i=(j+p.length-2)%p.length,k=(j+2)%p.length;
       for(let f of [0,.5,1]){
         const l=soft*(1-f)**2,r=soft*f*f;
         for(let n=0;n<2;n++)path.push(p[i+n]*l+p[j+n]*(1-l-r)+p[k+n]*r)
       }
     }
     cut(path,z,d,c)
   }
   function slat(x,y,z,w,h,d,c,r=.055){
     const a=x-w/2,b=x+w/2,l=y-h/2,u=y+h/2;
     r=min(r,w*.45,h*.45);
     cut([a+r,l,b-r,l,b,l+r,b,u-r,b-r,u,a+r,u,a,u-r,a,l+r],z,d,c)
   }
   // Both halves of each leaf have separate normals, a light fold and a cut rim.
   function petal(x,y,z,l,w,angle,c){
     const a=cos(angle),b=sin(angle),v=(u,t,d)=>coord(x+w*u*a+l*t*b,y-w*u*b+l*t*a,z+d);
     const bottom=v(0,0,0),tip=v(0,1,-.012),fold=v(0,.48,-w*.41);
     for(let s of [-1,1]){
       const p=v(s*.79,.232,.004),q=v(s,.49,.009),r=v(s*.66,.796,.016);
       face([bottom,p,fold],c,s<0?.82:1.05);face([fold,p,q,r],c,s<0?.9:1.11);face([fold,r,tip],c,s<0?.96:1.17);
       const outline=[bottom,p,q,r,tip];
       for(let i=0;i<4;i++){
         const a=outline[i],b=outline[i+1];
         face([a,b,[b[0],b[1]-.012,b[2]+.006],[a[0],a[1]-.012,a[2]+.006]],c,s===1?.62:1.27)
       }
     }
   }
   const foliage=[0x2e5350,0x456958,0x618051,0x90a565,0xb1ad69],autumn=[0x8a4943,0xab5b3e,0xc6854b,0xd7a15b,0xe2b66a];
   function spray(x,y,z,k,tone=foliage,count=9){
     for(let i=0;i<count;i++){
       const u=(i+.3)*2.39,l=(.214+R()*.19)*k;
       petal(x+l*.25*sin(u),y+l*.21*cos(u),z-i*.015,l,l*(.19+R()*.139),u,tone[1+Math.floor(R()*(tone.length-1))])
     }
   }
   function flower(x,y,z,k,c){
     for(let j=0;j<5;j++){
       let a=j*T/5;
       disc(x+k*.514*sin(a),y+k*.514*cos(a),z-.007*j,.428*k,.54*k,.016,c,7,-a)
     }
     disc(x,y,z-.06,.239*k,.239*k,.024,warm,8)
   }
   function pot(x,z,k=1){
     block(x,z,.36*k,.36*k);
     at(x,0,z,0,()=>{
       shade(0,0,.41,.32);
       shaped([-.153,0,.153,0,.19,.047,.246,.387,-.246,.387,-.19,.047],0,.356,0xa26450,.118);
       slat(0,.392,0,.55,.1,.413,0xc48462);box(0,.31,-.182,.46,.021,.023,0x76443c);
       for(let j=0;j<3;j++)at(0,.404,0,j*2.09,()=>{
         for(let n=-3;n<=3;n++)petal(n*.04,0,.035*n,.46+R()*.48,.083+R()*.045,n*.341,foliage[1+Math.floor(R()*4)]);
         if(!indoor)for(let n=-1;n<=1;n++)flower(n*.149,.46+R()*.23,-.063,.115,id===3?0xa599c9:0xecaa86)
       })
     },k)
   }
   // A surface carries its own per-vertex paper colour and soft shading.
   // Both the software renderer and WebGL use this same mesh.
   function surface(cols,rows,col,sample,tips=false){
     let prev;
     for(let j=0;j<=rows;j++){
       const row=[];
       for(let i=0;i<=cols;i++){
         const [x,y,z,v=1,c=col]=sample(i/cols,j/rows,i,j);
         const p=[...coord(x,y,z),(c>>16&255)*v/255,(c>>8&255)*v/255,(c&255)*v/255,motion===-3?-3-j/rows:motion||-1];
         row.push(p);
         if(i&&j){
           if(!tips||j!==1)A.push(...prev[i-1],...prev[i],...p);
           if(!tips||j!==rows)A.push(...prev[i-1],...p,...row[i-1])
         }
       }
       prev=row
     }
   }
   function round(x,y,z,w,h,d,c,n=10,tilt=0){
     surface(n,Math.max(4,Math.round(n*.52)),c,(u,v)=>{
       const a=u*T,b=(v-.5)*PI,X=sin(a)*cos(b),Y=sin(b),Z=-cos(a)*cos(b);
       return [x+X*w*cos(tilt)-Y*h*sin(tilt),y+Y*h*cos(tilt)+X*w*sin(tilt),z+Z*d,.91+.16*Y-.113*X-.127*Z]
     },true)
   }
   // Each row gives height, transverse and front-to-back radii and optional offset.
   function form(rows,c,n=12,pleats=0){
     surface(n,rows.length-1,c,(u,v,i,j)=>{
       const [y,w,d,x=0,z=0]=rows[j],a=u*T,fold=1+pleats*cos(8*a+v*.53);
       const above=rows[min(j+1,rows.length-1)],below=rows[max(0,j-1)];
       const slope=clamp((below[1]-above[1])/max(.001,above[0]-below[0]),-1,1);
       return [x+w*fold*sin(a),y,z-d*fold*cos(a),.882+.116*cos(a)-.17*sin(a)+slope*.127+.924*(fold-1)]
     })
   }
   // Sweep tapered sections along a bent centre line using a transported frame.
   function tube(points,c,n=7,flat=1){
     const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
     const unit=v=>{let l=hypot(...v)||1;return v.map(x=>x/l)};
     let front=[0,0,-1],side;
     surface(n,points.length-1,c,(u,v,i,j)=>{
       const [x,y,z,r]=points[j];
       if(i===0){
         const b=points[min(points.length-1,j+1)],a=points[max(0,j-1)];
         const tangent=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);
         side=cross(front,tangent);
         if(hypot(...side)<.01)side=cross([1,0,0],tangent);
         side=unit(side);front=unit(cross(tangent,side))
       }
       let a=cos(u*T),b=sin(u*T)*flat;
       const dx=side[0]*a+front[0]*b,dy=side[1]*a+front[1]*b,dz=side[2]*a+front[2]*b;
       return [x+dx*r,y+dy*r,z+dz*r,.893+.159*dy-.116*dx-.151*dz]
     })
   }
   const arc11=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n));
   function blend(a,b,f){
     let v=0;for(let k of [0,8,16])v|=Math.round(((a>>k)&255)*(1-f)+((b>>k)&255)*f)<<k;
     return v
   }

   const tones=[0xf4b38b,0xe5a179,0xe4af89,0xcd8860,0xf5bc91,0xd1936e,0xf8bf91,0xf3b38c,0xd9996b,0xd7976f];
   // A single continuous cranium. The jaw tapers under the cheeks; the bridge
   // and tip are part of the surface, as are the cheek colours.
   function portrait(style,key=style,actor){
     const [,,,W,H,jaw,spacing,ew,eh,slant,lip,cut]=portraits[key];
     const kid=key===6,grey=[2,8,14,17].includes(key),nurse=style===7;
     const cap=['hat','cap'].includes(cut),hat=cap||cut==='nurse',specs=[1,2,8,10,14,16].includes(key);
     const skin=tones[style];
     const hair=[0x723c2c,0x302335,0xcebbb0,0x412726,0x1f1d2d,0x442c25,0x63321f,0x392736,0x958880,0x35272b,0x8d4430,0x382127,0x342123,0x402b34,0x98857a,0x5a3027,0x48272a,0xb4a6a0][key];
     const dark=0x38222b,lighter=blend(hair,0xe0b797,.194),shadow=blend(hair,0x160f24,.325);
     const D=.178+(W-.166)*.35,eyeY=kid?-.033:grey?-.009:key===10?-.024:-.016;
     const jawCurve=t=>1+jaw*min(0,t+.136);
     function skinPoint(a,t,lift=0){
       const q=Math.sqrt(max(0,1-t*t)),j=jawCurve(t);
       const x=W*q*sin(a)*j,y=t*H;
       const exp=Math.exp,e=(p,d)=>exp(-((p/d)**2));
       const nose=(grey?1.32:kid?.63:1)*(.013*e(y+.016,.052)+.018*e(y+.046,.019))*e(x,.022);
       const cheek=e(abs(x)-.094,.04)*e(y+.063,.029);
       const z=-D*q*cos(a)+.019*t-.012-((nose+.014*cheek)*max(0,cos(a)))-lift;
       const c=blend(skin,0xdf644f,.68*cheek*max(0,cos(a)));
       return [x,y,z,.941+.138*t+.106*cos(a)-.146*sin(a)-.137*e(y+.067,.015)*e(x,.024)+.054*e(y+.036,.013)*e(x,.019),c]
     }
     surface(32,20,skin,(u,v)=>skinPoint(T*u,2*v-1),true);
     // Position the details by sampling the skull, not a plane in front of it.
     function onSkin(x,y,r=.005){
       const t=y/H,q=W*Math.sqrt(1-t*t)*jawCurve(t);
       const angle=Math.asin(clamp(x/q,-.99,.99));
       return [x,y,skinPoint(angle,t,r)[2]]
     }
     function inkLine(x,y,u,v,bow,r,col){
       tube(arc11(7,t=>[...onSkin(x+(u-x)*t,y+(v-y)*t+bow*sin(t*PI),.005),r*(.12+.88*sin(t*PI)**.53)]),col,5,.56)
     }
     for(let s of [-1,1]){
       const x=s*W*spacing,y=eyeY;
       round(s*W*.969,-.036,-.014,.033,.044,.026,skin,10);
       round(s*W*.982,-.039,-.034,.018,.026,.009,0xd77e62,9);
       const begin=A.length;
       if((!actor&&style!==8)||key===2||key===15){
         inkLine(x-.021,y,x+.02,y,actor?.011:-.007,.0051,dark)
       }else{
         const iris=[4,6,7,11,16].includes(key)?0x362133:0x29202a;
         round(...onSkin(x,y,.005),ew,eh,.009,iris,10,slant*s*13);
         if(eh>.012)round(...onSkin(x-.003,y+eh*.31,.013),.0036,.004,.0028,ivory,7);
         if([0,4,7,11,16].includes(key))inkLine(x-s*.013,y+.005,x+s*.024,y+.009,.007,.0038,shadow)
       }
       if(actor)actor.eyes.push([begin,A.length,1.565+y]);
       const browY=y+eh+.021,brow=key===5||key===3||key===8?.009:.0051;
       inkLine(x-s*.028,browY,x+s*.033,browY+slant,grey?.006:.009,brow,grey?0x6f5850:shadow);
       if(specs){
         const rx=W*spacing*.773,ry=key===1||key===14?.032:rx*.909,edge=-D-.034;
         const sq=t=>Math.sign(t)*abs(t)**(key===1||key===14?.5:1);
         tube(arc11(24,t=>[x+rx*sq(cos(T*t)),y+ry*sq(sin(T*t)),edge+s*.013*cos(T*t),key===1?.0055:.004]),key===10?0x8a3429:0x563632,6);
         tube([[x+s*rx,y,edge+.013,.004],[s*W*.88,y+.009,-.132,.004],[s*W,.003,0,.004]],wood,5)
       }
       if(kid||key===0||key===15)for(let i=0;i<3;i++)round(...onSkin(s*(.086+.012*i),-.061-.007*(i%2),.004),.0027,.003,.003,0xb76646,5);
       if(grey)inkLine(x+s*.016,y-.03,x+s*.042,y-.02,-.004,.002,0xb77459);
       if(key===5||key===14)tube(arc11(8,t=>[...onSkin(s*(.004+.055*t),-.075-.016*t,.008),.004+.012*sin(PI*(t+.1))]),shadow,7);
     }
     if(specs)tube([[-.023,eyeY,-D-.047,.004],[0,eyeY+.008,-D-.051,.004],[.023,eyeY,-D-.047,.004]],wood,6);
     const mouth=A.length,ly=-H*(key===5||key===14?.492:kid?.47:.429);
     inkLine(-lip,ly,lip,ly+.004*sin(key),key===8||key===1?-.004:key===6?-.016:-.011,key===0?.0055:.0043,0x8e3e39);
     if(actor){
       actor.lips=A.length;
       round(...onSkin(0,ly-.007,.006),lip*.56,.0017,.0032,0x8a4038,8);
       actor.mouth=[mouth,A.length,1.565+ly-.007]
     }
     const long=['waves','bob','tail','braids','puffs','roll','knot'].includes(cut);
     const bald=cut==='bald',short=['crop','silver','quiff','part'].includes(cut);
     surface(26,11,hair,(u,v)=>{
       const a=T*u,line=(short?.88:.764)*cos(a)-(short?.144:.249)+.063*sin(3*a+style);
       const start=bald?min(1.548,line+.986*max(0,cos(a))):line;
       const b=start+v*((bald?1.342-.27*cos(a):PI/2)-start);
       const q=cos(b)*(1+.032*sin(10*a+v*3));
       const shape=(short||bald)?.015:.029;
       return [(W+shape)*sin(a)*q,.012+(H+shape)*sin(b),.005-(D+shape+.013)*cos(a)*q,.884+.182*sin(b)-.124*sin(a)]
     });
     function tuft(x,y,z,r,c){
       round(x,y,z,r,r*.927,r*.922,c,9)
     }
     for(let s of [-1,1]){
       if(!bald)tube([[s*.027,.167,-.073,.011],[s*.08,.147,-.101,.046],[s*W*.802,.096,-.108,.045],[s*W*.923,.05,-.077,.03],[s*W*.927,-.024,-.063,.004]],hair,9,.62);
       if(long)for(let j=0;j<4;j++){
         const x=s*(W-.035+.012*j),wave=cut==='waves'||cut==='roll';
         const end=wave?-.195:cut==='bob'?-.201:-.13;
         tube([[x*.71,.142,.031,.021],[x,.105,.034,.056],[x*1.112,.021,.103-j*.046,.056],[x*1.127,-.096,.112-j*.043,.049],[x*1.062,end+.014,.11-.042*j,.038],[x*(wave?1.245:.836),end,.068-.041*j,.006]],j===1?lighter:j===3?hair:shadow,9);
         if(wave)tuft(x*1.1,end+.013,.103-j*.041,.051,j===3?hair:shadow)
       }
       if(cut==='braids'){
         for(let j=0;j<7;j++)tuft(s*(W+.012+.012*cos(j*PI)),-.084-j*.036,.083,.049-.002*j,j%2?hair:shadow);
         tuft(s*(W+.012),-.332,.083,.036,red)
       }
       if(cut==='puffs'){
         for(let j=0;j<7;j++)tuft(s*(W+.044)+.052*sin(j),.084+.052*cos(j),.073,.066,j%2?hair:shadow);
         tuft(s*W,.111,-.005,.031,warm)
       }
       if(bald||cut==='silver')tube([[s*W*.51,.092,.105,.03],[s*W*.912,.07,.018,.044],[s*W*.951,-.027,-.046,.009]],hair,8)
     }
     if(['curl','roll'].includes(cut)){
       for(let i=0;i<19;i++){
         const a=T*i/19;
         tuft(.178*sin(a),.113*cos(a)+.021,.002-.155*cos(a),.05+.018*(i%3),[hair,shadow,lighter][i%3])
       }
       for(let i=-2;i<=2;i++)tuft(i*.063,.216-.018*abs(i),-.059,.075,i%2?hair:shadow)
     }else if(['bob','braids','puffs'].includes(cut)||hat){
       const n=hat?4:8;
       for(let j=0;j<n;j++){
         const u=(j+.5)/n-.5,x=u*(hat?.252:.321);
         const z=-.195+.057*(x/.159)**2,y=.051+.012*sin(j*2+key)+.014*abs(u);
         tube([[x*.736,hat?.106:.166,z+.079,.024],[x,.103,z+.013,.033],[x+.011,y+.012,z,.025],[x+.017,y,z-.005,.0001]],j%3?hair:lighter,8,.67)
       }
     }else if(!bald&&cut!=='crop'){
       const side=['part','tail','knot'].includes(cut)?-1:1;
       for(let i=0;i<5;i++){
         const q=cut==='quiff'||cut==='part',x=-W+i*.041;
         const lock=arc11(9,t=>{
           const px=.061+(x-.061)*t,y=H*.79-(q?.082:.121)*t+.014*i+(q?.078:.038)*sin(PI*t);
           return [side*px,y,-.084-.088*sin(PI*t)-.021*t+.008*i,.003+(q?.045:.038)*sin(PI*t)**.63]
         });
         tube(lock,i%2?hair:lighter,9,.77)
       }
       tube([[side*.028,.166,-.082,.012],[side*.097,.136,-.138,.053],[side*W*.858,.077,-.11,.04],[side*W*.963,.016,-.071,.004]],hair,10)
     }else if(cut==='crop'){
       for(let j=-3;j<=3;j++)tuft(j*.044,.193-.003*j*j,-.038,.064-.003*abs(j),j%2?hair:shadow)
     }
     if(['bun','knot','nurse'].includes(cut)){
       const high=cut==='knot';
       round(0,high?.228:.087,high?.087:.192,.102,.101,.096,hair,12);
       if(high)round(0,.212,.079,.111,.022,.103,red,12)
     }
     if(cut==='tail'){
       round(0,.046,.222,.059,.052,.039,red,9);
       tube([[0,.042,.215,.059],[-.034,-.074,.226,.081],[-.023,-.201,.241,.064],[.017,-.263,.227,.033],[.034,-.282,.19,.003]],hair,9)
     }
     if(hat){
       const c=nurse?0xd6e9df:kid?0xe0993d:style===9?0x305c6e:0xb97132;
       form([[.095,.226,.232],[.142,.224,.233],[.18,.211,.215],[.231,.173,.182],[.27,.108,.118],[.291,.004,.007]],c,24);
       if(kid){form([[.087,.238,.237],[.115,.239,.239],[.151,.23,.235]],0xe29d46,24);round(0,.298,.004,.046,.048,.049,ivory)}
       else round(0,.1,-.141,.216,.018,nurse?.113:.177,nurse?teal:c,20)
     }
   }

   // Each leaf has two curved halves, folded at its central vein.
   function foldedLeaf(x,y,z,a,b,length,w,c){
     const dx=sin(a),dz=cos(a),s=sin(b),h=cos(b);
     // Static foliage uses the joint slot for flex. Roots stay planted and
     // the vertices of each folded blade bend more towards the tip.
     const old=motion;motion=-3;
     surface(2,4,c,(u,v)=>{
       const r=sin(v*PI)**.72*w,l=r*(u*2-1),bend=r*(u===.5?.74:.19);
       const p=length*v*h-bend*s;
       return [x+p*dx+l*dz,y+length*v*s+bend*h,z+p*dz-l*dx,.774+u*.195+v*.157]
     },true);motion=old
   }
   function crown(x,y,z,r,colors,tone,count){
     const k=R()*T,hy=r*(.673+.225*R());
     const old=motion;motion=-2;
     surface(13,7,colors[tone],(u,v)=>{
       const a=T*u,b=(v-.5)*PI;
       const f=cos(b)*(1+.106*cos(5*a+k+2*v)+.07*sin(3*a+5*v));
       return [x+r*f*sin(a),y+hy*(sin(b)+.124*cos(b)*sin(4*a+k)),z+r*f*cos(a),.678+.38*v-.152*sin(a)*cos(b)]
     },true);
     for(let j=0;j<count;j++){
       const a=j*2.4+k,b=Math.asin(.97*((2*j+1)/count-1));
       const c=colors[clamp(tone+Math.floor(R()*2.97)-1+(b>.56?1:0),0,4)];
       const base=.993+.077*cos(5*a+k+b+1);
       const angle=a+(j%2?1:-1)*(.842+R()*.504);
       foldedLeaf(x+base*r*cos(b)*sin(a),y+.961*hy*sin(b),z+base*r*cos(b)*cos(a),angle,.66*b+.586*R()-.566,r*(.427+.375*R()),r*(.155+R()*.088),c)
     }
     motion=old
   }
   function tree(x,z,k=1,pine=false){
     at(x,0,z,T*R(),()=>{
       trees.push([ox,oz,sc]);
       block(0,0,.4,.4);shade(0,0,.92,.647,0x283a45);
       motion=-2;
       const bark=0x644539,colors=(id===1||early)?autumn:foliage;
       tube([[0,-.06,0,.226],[0,.116,0,.177],[-.028,.343,0,.13],[-.059,.976,.018,.11],[0,1.47,.047,.097],[.063,1.94,0,.078],[.03,2.57,0,.067],[0,3.84,0,.017]],bark,13);
       for(let j=0;j<7;j++){
         const a=T*j/7,dx=cos(a),dz=sin(a);
         tube([[-.038,.532,.02,.047],[dx*.112,.138,dz*.108,.083],[dx*.232,.041,dz*.223,.047],[dx*.411,-.009,dz*.35,.01]],j%2?bark:0x754f3c,7);
         tube([[dx*.174,.123,dz*.17,.003],[dx*.126-.031,.398,dz*.129,.009],[dx*.112-.055,.968,dz*.114+.019,.009],[dx*.096,1.484,dz*.098+.046,.005],[dx*.079+.059,1.91,dz*.074,.002]],j%2?0x865842:0x4c3831,4)
       }
       if(pine){
         for(let j=0;j<6;j++){
           const h=1.019+j*.484,r=1.17-j*.136,c=[0x24554d,0x356559,0x417566,0x51846b,0x5e9379,0x79a689][j];
           // Overlapping radial sprays of needles. Lower branches sag at the tips.
           for(let q=0;q<13;q++){
             const a=q*T/13+j*2.401,d=r*(.89+R()*.172),b=h+.192*R();
             tube([[0,b+.533,0,.127],[d*.5*sin(a),b+.25,d*.5*cos(a),.177],[d*.888*sin(a),b+.151,d*.888*cos(a),.091],[d*sin(a),b,d*cos(a),.004]],c,7,.82);
             for(let n=-2;n<=2;n++){
               const l=.382+.05*abs(n);
               foldedLeaf(l*d*sin(a),b+.378,l*d*cos(a),a+n*.217,-.48-.054*abs(n),d*(.746-.074*abs(n))+.091,d*.125+.018,n%2?c:blend(c,ivory,.097))
             }
           }
         }
         for(let i=0;i<10;i++)foldedLeaf(0,3.78,0,T*i/10,1.23,.742,.113,0x80a785)
       }else{
         for(let j=0;j<8;j++){
           const a=j*2.4,d=(1.02-.052*j)*(.9+.31*R()),dx=sin(a)*d,dz=cos(a)*d;
           const h=2.633+.164*j+.22*R(),base=1.3+.173*j;
           tube([[0,base,.019,.083],[dx*.289,base+.273,dz*.289,.073],[dx*.653,h-.633,dz*.637,.055],[dx*.713,h-.353,dz*.819,.037],[dx,h,dz,.008]],j%2?bark:0x704532,8);
           const tx=dx*1.19+dz*.464,tz=dz*1.19-dx*.464;
           tube([[dx*.603,h-.656,dz*.605,.047],[dx*.858+dz*.27,h-.531,dz*.87-dx*.27,.032],[tx,h-.237,tz,.007]],bark);
           crown(tx,h-.218,tz,.367+.109*R(),colors,1+j%2,18);
           crown(dx,h,dz,.612+.135*R(),colors,j<3?1:2,41)
         }
         crown(0,4.073,0,.848,colors,3,34)
       }
       motion=0;
     },k)
   }
   function lamp(x,z,k=1){
     at(x,0,z,0,()=>{
       block(0,0,.29,.29);shade(0,0,.391,.311);
       for(let a=0;a<3;a++)at(0,0,0,a*PI/3,()=>{
         cut([-.077,0,.077,0,.043,2.682,-.043,2.682],0,.061,0x403438);
         cut([-.147,0,.147,0,.129,.274,.09,.425,-.09,.425,-.129,.274],0,.135,ink);
         cut([-.123,2.775,.123,2.775,.224,3.241,-.224,3.241],0,.16,lit);
         for(let s of [-1,1])stick(s*.132,2.766,s*.222,3.264,-.084,.023,.028,0x4d372b);
         cut([-.295,3.263,.295,3.263,0,3.486],0,.135,0x48373a)
       });
       for(let [y,w] of [[.074,.325],[.383,.236],[2.682,.191],[2.764,.324],[3.266,.482]])slat(0,y,0,w,.067,w,0x513938);
       disc(0,3.486,0,.058,.067,.098,wood);light(0,3.047,0,1.28)
     },k)
   }
   function pane(x,y,z,w,h,on,c=stone){
     box(x,y,z,w+.19,h+.18,.18,ink);
     box(x,y,z-.099,w+.1,h+.11,.07,c);
     box(x,y,z-.143,w,h,.041,on?warm:0x233d5a);
     box(x,y,z-.173,w*.89,h*.87,.027,on?lit:0x395977);
     if(!indoor&&h>1.12){
       for(let s of [-1,1])box(x+s*w*.454,y,z-.22,.063,h*.998,.094,c);
       for(let s of [-1,1])box(x,y+s*h*.488,z-.209,w*.984,.052,.065,c)
     }
     for(let s of [-1,1])cut([x+s*w*.5,y-h*.49,x+s*w*.31,y-h*.48,x+s*w*.22,y+h*.48,x+s*w*.5,y+h*.48],z-.205,.026,on?0xe89b58:navy);
     box(x,y,z-.24,.051,h,.054,c);box(x,y+h*.145,z-.248,w,.042,.05,c);box(x,y-h*.55,z-.16,w+.29,.077,.38,c);
   }
   function door(x,z,on,c=wood){
     box(x,1.19,z,1.48,2.4,.24,ink);
     box(x,1.139,z-.139,1.24,2.27,.071,c);
     box(x,1.517,z-.201,.94,1.19,.065,on?lit:navy);
     box(x,1.517,z-.249,.046,1.24,.054,c);box(x,1.64,z-.24,.97,.04,.04,c);
     box(x,.48,z-.201,.94,.58,.064,ink);box(x,.48,z-.25,.835,.485,.04,c);
     disc(x+.495,1.01,z-.28,.056,.056,.105,warm);
     box(x,.05,z-.32,1.62,.1,.7,stone);
     if(on)light(x,1.66,z-.33,1.36)
   }
   function house(on,i){
     const modern=id===1,top=old?2.97:modern?6.6:5.64,w=2.92;
     const c=old?[0x82615a,0x9b8271,0x705a57]:modern?[0x93a3ab,0x768f95,0xa1a099]:[0x905e60,0x607e91,0x778c98];
     const wall=c[i%3],frame=old?wood:ivory,roof=modern?navy:old?0x383e50:0x553646;
     box(0,top/2,2.14,5.96,top,4.28,wall);
     box(0,.27,-.04,5.97,.53,.15,0x475263);
     if(!old)box(0,2.95,-.12,5.99,.149,.28,frame);
     if(modern){
       box(0,top,1.36,6,.38,4.72,navy);
       box(-1.43,3.25,-.1,2.7,6.59,.26,0x4b676f);
       for(let j=0;j<9;j++)box(-2.62+j*.09,3.22,-.27,.047,6.52,.096,0xc2976e);
       pane(1.27,4.65,-.2,2.06,2.09,on,night);pane(-1.16,4.65,-.24,1.51,1.71,false,night);
       box(1.39,3.28,-.44,3,.095,.94,ivory);
       for(let j=0;j<12;j++)box(.082+j*.24,3.65,-.878,.044,.71,.04,navy);
       box(1.41,4,-.874,2.85,.058,.066,navy)
     }else{
       let rise=old?.93:2.15;
       cut([-w,top, w,top,0,top+rise],1.76,3.71,wall);
       for(let sign of [-1,1]){
         for(let j=0;j<13;j++){
           const x=(j+.5)/13;
           disc(sign*x*3.033,top+(1-x)*rise,-.709,.174,.099,.152,j%2?roof:0x4c4756,9,-sign*atan2(rise,3))
         }
         stick(sign*3.04,top-.03,0,top+rise,-.11,.268,1.22,roof);
         stick(sign*3.04,top-.03,0,top+rise,-.768,.084,.106,old?stone:ivory);
         box(sign*2.777,top/2,-.135,.152,top,.233,frame)
       }
       disc(0,top+.43,-.17,.34,.34,.13,roof);disc(0,top+.43,-.25,.224,.224,.05,on?warm:stone);
       if(!old){
         box(1.9,top+.72,.584,.52,2.25,.68,wood);box(1.9,top+1.87,.585,.669,.183,.805,red);
         for(let a of [-1.8,0,1.8])pane(a,4.19,-.095,1.02,1.48,on&&a===0,ivory)
       }else{
         for(let j=0;j<12;j++)box(-2.75+j*.495,2.78,-.36,.138,.171,.714,wood);
         for(let j=0;j<6;j++)box(1.96,2.66-j*.186,-.064,.87,.052,.066,0x655458);
         box(-2,2.38,-.39,.565,.253,.49,stone);
         for(let j=0;j<4;j++)box(-2,2.31+j*.045,-.645,.442,.019,.022,ink)
       }
     }
     door(modern?-1.18:.6,-.113,on,modern?0x905b44:old?0x784541:0x315366);
     pane(modern?1.45:-1.48,1.552,-.136,1.52,1.33,on,frame);
     box(modern?-1.18:.6,2.62,-.32,2.02,.121,.89,roof);
     if(on){label(modern?-1.18:.6,2.46,-.44,modern?'17':'08',.29);light(modern?1.47:-1.45,1.59,-.54,1)}
     if(i%2||on)pot(2.06,-.55,.72);
     if(old||on)for(let j=0;j<6;j++)spray(-2.48+.066*sin(j),2.76-j*.227,-.295,.872,foliage,6)
   }
   const streetParts=[];
   let catEyes;
   function streetPart(name,x,y,z,draw,axis=rot){
     const start=A.length;draw();
     streetParts.push({name,start,end:A.length,origin:coord(x,y,z),axis})
   }
   function person(x,z,a,style,k=1){
     const standing=style===8,skin=tones[style];
     at(x,0,z,a,()=>{
       block(0,0,.42,.36,false);shade(0,0,.38,.22);
       for(let s of [-1,1]){
         const dz=.114*s,fx=standing?.045*s:.297+.033*s;
         const leg=standing?[[0,.882,.088*s,.078],[.008,.754,.098*s,.092],[.017,.5,dz,.086],[fx,.12,dz,.06]]:
           [[-.06,.546,dz,.1],[.123,.55,dz,.103],[.292,.51,dz,.093],[.302,.41,dz,.079],[fx,.12,dz,.061]];
         tube(leg,night,12);round(fx+.043,.068,dz,.135,.066,.081,ink)
       }
       if(standing){
         form([[.794,.157,.218],[.84,.159,.214],[1.054,.127,.175,.025],[1.286,.154,.222,.063],[1.376,.116,.202,.083],[1.417,.086,.106,.085]],ivory,18);
         tube([[.115,1.408,0,.087],[.176,1.526,0,.08]],skin,12);
         tube([[.194,1.377,-.017,.036],[.218,1.316,-.019,.022],[.186,1.03,-.018,.046],[.177,.981,-.017,.004]],navy,8,.38);
         for(const s of [-1,1]){
           const bag=s<0,d=bag?-.294:.226,elbow=bag?.014:.121;
           tube([[.059,1.365,.196*s,.043],[.059,1.291,.221*s,.083],[elbow,1.066,d,.071],[elbow,1.017,d,.062]],ivory,12);
           round(elbow,1.018,d,.061,.058,.061,skin);
           streetPart(bag?'case':'wave',elbow,1.02,d,()=>{
             if(bag){
               tube([[elbow,1.02,d,.057],[.018,.808,-.34,.039]],skin,12);
               round(.018,.764,-.34,.061,.054,.048,skin,14);
               round(.062,.76,-.369,.023,.032,.022,skin);
               at(.018,.751,-.34,0,()=>{
                 tube([[-.083,-.105,0,.013],[-.077,-.026,0,.014],[-.055,0,0,.014],[.055,0,0,.014],[.077,-.026,0,.014],[.083,-.105,0,.013]],0x573f39,10);
                 slat(0,-.24,0,.416,.285,.12,0x553832,.028);
                 slat(0,-.229,0,.422,.25,.126,0x764435,.02);
                 slat(0,-.164,-.065,.413,.126,.018,wood,.022);
                 for(let i of [-1,1])slat(.083*i,-.103,0,.039,.011,.034,warm,.005);
                 slat(0,-.222,-.079,.057,.063,.012,0x573f39,.01);
                 slat(0,-.226,-.088,.039,.028,.009,warm,.005)
               })
             }else{
               tube([[elbow,1.02,d,.058],[.254,.844,d,.04]],skin,12);
               round(.284,.81,d,.045,.073,.035,skin,12,.68);
               round(.317,.828,d-.022,.019,.04,.018,skin,10,.88)
             }
           },rot-PI/2)
         }
       }else{
         const coat=0x2c5874;
         form([[.46,.082,.169,-.026],[.49,.151,.205],[.621,.16,.195],[.79,.144,.193,.024],[.954,.154,.217,.075],[1.04,.094,.144,.11]],coat,18);
         tube([[.096,1.012,0,.09],[.166,1.196,0,.081]],skin,12);
         for(let s of [-1,1]){
           tube([[.065,.999,.164*s,.069],[.092,.918,.22*s,.085],[.194,.757,.245*s,.069]],coat,12);
           round(.194,.757,.245*s,.071,.071,.07,coat)
         }
         tube([[.195,.763,.245,.059],[.39,.831,.176,.046]],skin,10);
         round(.429,.844,.16,.064,.049,.047,skin);
         // Hold the tips over the broth. Keep the elbow and submerged ends anchored.
         tube([[.193,.758,-.245,.06],[.342,.913,-.267,.055],[.492,1.068,-.227,.042]],skin,12);
         motion=2;
         round(.503,1.066,-.225,.063,.067,.058,skin);
         for(let s of [-1,1]){
           tube([[.46,1.108+s*.024,-.36,.01],[.576,1.003+s*.005,-.032,.006]],wood,9);
           tube(arc11(11,u=>[.576+s*.009+.012*sin(5*u),1.003-.144*u,-.032+.015*u,.006]),lit,7)
         }
         motion=0
       }
       const [cx,eyeY,cz]=coord(.171,standing?1.589:1.237,0);
       heroes.push({cx,cz,eyeY,yaw:rot-(standing?1.43:1.51),pitch:standing?-.81:-.35,style,size:sc})
     },k)
   }
   const teal=0x659992;
   function kitten(x,z){
     at(x,0,z,1.12,()=>{
       const fur=0xd78442,cream=0xffe3b5,stripe=0xa9522b;
       shade(0,.032,.174,.25);
       // Seated haunches, tucked back feet and a taper from chest to neck.
       form([[.038,.086,.104,0,.088],[.086,.132,.163,0,.078],[.19,.128,.159,0,.059],[.294,.103,.125,0,.019],[.362,.096,.101,0,-.025],[.442,.073,.076,0,-.061]],fur,24);
       round(0,.312,-.095,.079,.115,.056,cream,18);
       for(let s of [-1,1]){
         round(.091*s,.131,.086,.078,.116,.133,fur,18);
         round(.128*s,.046,-.004,.04,.034,.092,fur,14);
         tube([[.069*s,.305,-.063,.047],[.074*s,.21,-.094,.037],[.062*s,.066,-.128,.029]],fur,12);
         round(.062*s,.045,-.147,.04,.035,.059,cream,14);
         for(let k=0;k<2;k++)tube(arc11(9,u=>[s*(.164-.035*u*u),.14+.04*k+.012*sin(PI*u),.1-.1*u,.009*sin(PI*u)]),stripe)
       }
       streetPart('tail',0,.073,.177,()=>{
         const tail=u=>[.04+.298*sin(1.71*u),.067+.032*cos(5*u)+.052*u,.17+.217*sin(3.54*u),.036-.012*u];
         for(let i=0;i<9;i++)tube(arc11(5,u=>tail((i+u)/9)),i===8?cream:i%2?stripe:fur,10);
         round(...tail(1).slice(0,3),.024,.024,.024,cream)
       });
       streetPart('head',0,.409,-.075,()=>at(0,.486,-.091,0,()=>{
         round(0,0,0,.129,.111,.121,fur,24);
         for(let s of [-1,1]){
           form([[.041,.056,.047,.074*s],[.083,.047,.033,.082*s],[.151,.007,.006,.106*s],[.155,.001,.001,.106*s]],fur,14);
           form([[.075,.029,.008,.086*s,-.032],[.138,.002,.002,.104*s,-.014]],0xcd7761,10);
           round(.033*s,-.042,-.104,.044,.034,.027,cream,14);
           for(let j of [-1,1])tube([[s*.054,-.04,-.124,.002],[s*.15,-.045+j*.021,-.106,.0006]],cream,5)
         }
         for(let j=-1;j<=1;j++)tube(arc11(9,u=>[j*(.038-.012*u),.107*cos(.33+.99*u),-.117*sin(.33+.99*u),.009*sin(PI*u)]),stripe);
         round(0,-.023,-.133,.014,.009,.007,0x723834);
         const start=A.length;
         for(let s of [-1,1]){
           round(.054*s,.009,-.11,.017,.02,.01,0x493320,14);
           round(.052*s,.01,-.115,.012,.017,.009,ink,12);
           round(.048*s,.018,-.123,.004,.004,.002,cream,8)
         }
         catEyes=start
       }))
     },1.09)
   }
   function stall(on,i){
     const fabric=[0xb55d43,0x528578,0xc37c3b,0x547597][i%4];
     for(let j of [-1,1])box(j*1.48,1.26,.271,.076,2.58,.084,wood);
     for(let j=0;j<9;j++){
       let x=(j-4)*.377,c=j%2?ivory:fabric;
       box(x,2.47,-.016,.38,.109,1.98,c);box(x,2.385,-.989,.376,.196,.064,c);disc(x,2.296,-.989,.188,.123,.067,c,12)
     }
     box(0,1.97,-.846,1.413,.426,.111,wood);label(0,1.965,-.919,on?'清 汤 面':['时 鲜','早 点','青 菜','瓜 果'][i%4],1.076);
     light(0,2.22,-1,.78);
     if(on)return;
     box(0,.439,0,2.93,.877,1.08,wood);box(0,.887,0,3,.097,1.22,ivory);
     for(let j=0;j<3;j++){
       box(.922*j-.933,1,0,.859,.18,.96,0xb78256);
       for(let q=0;q<10;q++)disc(.922*j-1.24+(q%4)*.201,1.112+R()*.101,-.341+Math.floor(q/4)*.276,.12,.135,.14,[0xe89b43,0xb94b35,0x82a459,0xf1c68c][(j+i)%4],7)
     }
   }
   function bench(x,z,angle){
     at(x,0,z,angle,()=>{
       block(0,0,1.86,.51,false);shade(0,0,1.19,.454);
       for(let s of [-1,1])box(.728*s,.239,0,.074,.495,.42,ink);
       box(0,.484,0,1.86,.095,.476,wood);
       for(let j=0;j<3;j++)box(0,.627+.143*j,.219,1.86,.111,.084,0xb87a51)
     })
   }
   const citizens=[],heroes=[];
   // The same job can belong to people with different proportions and features.
   // height, breadth, depth, face radii, jaw taper, eye spacing/width/height,
   // brow slope, mouth width, hair, pace and stride in metres.
   const portraits=[
     [.96,.93,.96,.17,.202,.29,.415,.014,.02, .009,.04,'waves',.89,.45],
     [1.065,.875,.943,.151,.234,.235,.44,.013,.011,-.012,.03,'part',1.06,.516],
     [.885,1.075,1.075,.194,.189,-.06,.38,.012,.009,-.01,.039,'bun',.68,.354],
     [1.013,1.182,1.145,.188,.214,-.18,.41,.012,.012,.009,.046,'cap',.966,.478],
     [1.02,.841,.898,.16,.207,.34,.448,.012,.018,.011,.026,'tail',1.113,.492],
     [1.037,1.205,1.152,.192,.228,-.225,.353,.01,.012,.014,.044,'crop',.86,.46],
     [1,1.006,1.02,.196,.182,.012,.424,.017,.024,.002,.03,'hat',.86,.315],
     [1,.94,.98,.164,.216,.253,.392,.012,.015,-.002,.036,'nurse',1.031,.502],
     [.945,.994,.966,.164,.225,.024,.386,.011,.009,-.016,.044,'silver',.767,.419],
     [1,1.118,1.07,.185,.216,-.11,.398,.014,.009,.008,.036,'cap',.95,.47],
     [.947,1.042,1.034,.183,.196,.121,.425,.011,.014,-.006,.035,'bob',.934,.45],
     [1.013,.925,.938,.158,.223,.293,.391,.011,.017,.005,.034,'braids',1.01,.507],
     [.977,1.113,1.038,.182,.203,-.129,.374,.014,.011,.004,.041,'curl',.902,.426],
     [1.051,.916,.961,.152,.219,.108,.402,.01,.014,.016,.034,'quiff',1.091,.505],
     [.931,1.183,1.163,.197,.202,-.049,.362,.013,.011,-.019,.043,'bald',.713,.391],
     [.929,.904,.917,.173,.194,.23,.443,.014,.019,.012,.034,'puffs',.946,.428],
     [1.033,.877,.926,.153,.217,.195,.415,.011,.012,-.003,.032,'knot',1.045,.496],
     [.901,.928,.936,.154,.208,.241,.417,.01,.012,-.015,.029,'roll',.697,.385],
   ];
   const cast=[
     [0,6,4],[2,1,3,11],[16,10,5,13],[12,11,1],[15,13,12,4],
     [8,17,12,1],[13,12,5,1,3,11,2,1,3,14],[7,12,16,2]
   ];
   function identity(style,n){
     if(id===6){
       if(style===5)return [13,12,5,10,0,15][n%6];
       if(style===3)return citizens.some(person=>person.style===3)?16:3;
       return ({1:1,2:2,4:11,8:14})[style]??style
     }
     return cast[id][n]??style
   }
   function passer(x,z,style,dx=0,dz=0,a=0,size=1,phase=0){
     const index=citizens.length,key=identity(style,index),spec=portraits[key];
     const offset=id*.771+index*1.832;
     const radius=.274+.363*size*spec[0]*max(spec[1],spec[2]);
     citizens.push({x,z,style,dx,dz,a,size:size*spec[0],phase,key,spec,offset,index,radius,
       eyeY:1.55*size*spec[0],clock:0,rate:1})
   }
   function talk(x,z,a,one,two,k=1){
     let ux=.524*cos(a),uz=-.524*sin(a);
     passer(x-ux,z-uz,one,0,0,a-1.337,1,.2);
     passer(x+ux,z+uz,two,0,0,a+1.359,k,.68);
     const left=citizens.at(-2),right=citizens.at(-1);
     left.turn=1;right.turn=-1;
     left.gaze=(right.size-left.size)*1.02;right.gaze=-left.gaze
   }
   // Draw every actor in local coordinates. Joint transforms are applied to
   // retained vertex ranges, so limbs rotate about elbows and knees.
   function bindPeople(){
     const first=A.length;
     if(id===3)at(gx,0,gz,.368,()=>{person(-.54,0,.05,8);kitten(.46,-.075)});
     for(const p of citizens)Object.assign(p,{lookTime:0,attention:0,lookYaw:0,lookPitch:0,noticed:false});
     for(const p of heroes){
       p.start=A.length;portrait(p.style,p.style===8?1:p.style);p.end=A.length
     }
     for(const p of citizens){
       const s=p.style,kid=s===6,med=s===7;
       const coat=med?0xe0e8df:({1:0x3d6663,5:0x92503c,10:0x8c5448,11:0x526492,12:0x4b796d,13:0x525877,15:0xad6644,14:0x465850,17:0x674459})[p.key]??[0xad5544,0x497c78,0x8e5859,0xd09550,0x4c6383,0xa26c50,0xd79541,0xe0e8df,0x4b6259][s];
       const skin=tones[s],shoe=0x45353a;
       const leg=med?0x77a3a7:s===3?0x625951:0x273849,skirt=s===0||s===2,bag=s===4||kid;
       p.bones=[];p.eyes=[];p.start=A.length;
       function part(name,f){
         const start=A.length;f();p.bones.push([start,A.length,name])
       }
       part('ground',()=>shade(0,0,.344,.254,0x23313d,.026));
       for(const side of [-1,1]){
         const x=side*.103;
         part('thigh'+side,()=>{
           const upper=skirt?[[.576,.073,.077,x],[.662,.056,.066,x],[.691,.004,.004,x]]:[[.645,.088,.095,x],[.741,.086,.094,x*.95],[.806,.076,.079,x*.82],[.858,.04,.04,x*.75]];
           form([[.39,.012,.018,x],[.415,.067,.076,x],[.5,.077,.083,x],...upper],leg,10)
         });
         part('shin'+side,()=>{
           form([[.09,.047,.05,x],[.147,.065,.068,x],[.312,.077,.081,x,.012],[.44,.071,.077,x],[.478,.057,.055,x]],leg,10);
           form([[.123,.065,.066,x],[.131,.069,.071,x],[.164,.069,.072,x]],med?0xa8c2bc:0x3a4a59,10);
         });
         part('foot'+side,()=>{
           form([[.015,.003,.005,x,-.046],[.018,.081,.145,x,-.046],[.05,.081,.148,x,-.046]],med?teal:0x261f28);
           form([[.047,.08,.147,x,-.046],[.081,.08,.144,x,-.045],[.109,.074,.111,x,-.025],[.143,.058,.075,x,.006],[.148,.004,.005,x]],med?ivory:shoe,14)
         })
       }
       part('body',()=>{
         const knit=[4,8,12,15].includes(p.key),tie=[1,13].includes(p.key);
         const apron=id===6&&!p.dx&&!p.dz&&!p.turn;
         const lapel=med?teal:tie?0xc5ced0:ivory;
         const trim=blend(coat,ivory,.294);
         if(skirt)form([[.54,.281,.216],[.578,.279,.212],[.718,.237,.176],[.764,.201,.139],[.819,.166,.116]],s===2?0x705054:0x593650,32,.038);
         form([[.748,.003,.004],[.75,.221,.16],[.787,.217,.158],[.935,.189,.135],[1.01,.185,.134],[1.173,.214,.157],[1.237,.232,.146],[1.293,.211,.118],[1.339,.124,.085],[1.347,.008,.006]],coat,18,.012);
         tube([[0,1.297,0,.085],[0,1.399,0,.072],[0,1.473,-.01,.082]],skin,12);
         for(let j of [-1,1]){
           if(apron)tube([[j*.115,1.151,-.15,.023],[j*.144,1.254,-.13,.023],[j*.143,1.333,-.046,.021],[j*.127,1.332,.084,.02],[j*.018,.961,.146,.021]],ivory,6,.65);
           if(!(knit||apron||s===2||kid||s===3))surface(6,4,lapel,(u,v)=>{
             const a=j*(.018+u*.81),y=1.329+.028*u-v*(.081+.073*sin(u*PI));
             const d=.109+.059*v;
             return [sin(a)*(.165+.04*v),y,-cos(a)*d-.011,.99-.19*u+.09*v]
           });
           if(bag)tube([[j*.14,.93,-.093,.019],[j*.144,1.166,-.121,.022],[j*.145,1.274,-.111,.022],[j*.147,1.331,-.042,.023],[j*.145,1.328,.074,.021],[j*.147,1.173,.197,.026]],wood,7,.62);
           if(!skirt)tube([[j*.073,.922,-.132,.01],[j*.121,.958,-.107,.01],[j*.166,.98,-.068,.01]],blend(coat,ink,.4),5)
         }
         if(bag){
           form([[.836,.029,.022,0,.205],[.871,.16,.105,0,.209],[.939,.195,.119,0,.212],[1.164,.192,.109,0,.201],[1.26,.157,.088,0,.19],[1.28,.024,.02,0,.19]],wood);
           round(0,1.155,.288,.176,.104,.047,0xbc8053);
           round(0,1.086,.327,.021,.021,.009,ivory,8)
         }
         if(knit){
           form([[1.274,.153,.128],[1.314,.161,.133],[1.359,.123,.109],[1.365,.081,.076]],trim,18);
           for(let j=0;j<(p.key===12?3:1);j++){
             const h=1.098-.053*j;
             form([[h,.21-.008*j,.154-.006*j],[h+.028,.215-.008*j,.158-.006*j]],j===1?ivory:trim,18)
           }
         }else if(apron){
           const fabric=[0x59646a,0x695345,0x486470,0xa58662][p.index%4];
           form([[.638,.23,.176],[.803,.23,.171],[.931,.205,.153],[.975,.201,.149]],fabric,18);
           surface(10,4,fabric,(u,v)=>{const a=(u-.5)*(1.85-v*.53);
             return [(.203+.018*v)*sin(a),.946+v*.235,-(.149+.021*v)*cos(a),.99-.17*u]});
           for(let j of [-1,1])round(j*.114,1.154,-.148,.014,.014,.011,warm,7)
         }else if(tie){
           const c=p.key===1?0x862e33:0x2d4153;
           round(0,1.25,-.166,.035,.037,.024,c);
           tube([[0,1.241,-.169,.017],[0,1.109,-.161,.034],[0,1.02,-.146,.036],[0,.991,-.146,.002]],c,7,.38)
         }
         if(med)at(.1,1.125,-.144,-.37,()=>{box(0,0,0,.098,.119,.012,ivory);box(0,.038,-.007,.093,.033,.007,teal)});
         if(!(knit||apron||tie))for(let i=0;i<5;i++)round(.005,1.17-i*.088,-[.159,.149,.137,.143,.153][i],.012,.012,.009,ivory,7);
         if(s===2||kid||s===3){
           const wool=p.key===17?0x739285:s===2?0xcb9455:red;
           form([[1.254,.146,.132],[1.293,.182,.16],[1.34,.161,.143],[1.369,.111,.108],[1.377,.072,.078]],wool,16);
           tube([[.043,1.322,-.127,.053],[.065,1.268,-.155,.055],[.09,1.179,-.161,.045],[.144,1.043,-.135,.045]],wool,8,.37)
         }
       });
       for(let side of [-1,1]){
         const x=side*.239;
         part('arm'+side,()=>form([[.977,.019,.031,x],[1.011,.07,.075,x],[1.076,.077,.084,x],[1.214,.09,.096,x*.94],[1.267,.081,.088,x*.893],[1.305,.047,.051,x*.836],[1.315,.008,.009,x*.788]],coat,10));
         part('fore'+side,()=>{
           form([[.821,.061,.067,x],[.886,.071,.077,x],[.987,.075,.081,x],[1.044,.069,.073,x],[1.076,.035,.045,x]],coat,10);
           form([[.803,.055,.058,x],[.811,.068,.069,x],[.849,.068,.073,x]],med?teal:ivory,10);
           round(x,.762,-.004,.048,.079,.052,skin,9);
           round(x-side*.036,.768,-.034,.019,.042,.021,skin,8)
         })
       }
       part('head',()=>at(0,1.565,0,0,()=>portrait(s,p.key,p)))
     }
     for(let s of [-1,1])box(s*(W+.36),1.079,8,.627,2.184,26,0x424d57);
     const original=new Float32Array(A.slice(first));
     const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
     const windowed=(u,l,r,d)=>smooth((u-l)/d)*smooth((r-u)/d);
     function pose(p,t){
       const dist=hypot(p.dx,p.dz),walk=dist>0;
       const speed=p.spec[12],stride=p.spec[13]*p.size;
       // Ramp up and brake over the same distance. Accumulate phase from
       // actual travel so each stance foot stays on its paving stone.
       const ramp=.42,duration=dist/speed+ramp,half=duration+1.22;
       const cycle=(p.clock+p.phase*half*2)%(2*half),back=cycle>=half,u=cycle%half;
       const d=min(u,duration-u),gain=walk?p.rate*clamp(d/ramp,0,1):0;
       const lead=d<ramp?max(0,d)**2/(2*ramp):d-ramp/2;
       const meters=walk?(u>duration/2?dist-speed*lead:speed*lead):0;
       const ratio=walk?(back?1-meters/dist:meters/dist):0;
       const turn=smooth((u-duration-.103)/.982);
       const angle=walk?atan2(-p.dx,-p.dz)+PI*((back?1:0)+turn):p.a;
       const walkPhase=meters/(stride*2),s=cos(T*walkPhase)*gain;
       const pivot=walk?sin(turn*PI):0;
       const beat=t+p.offset,scale=stride/p.size;
       const bob=-(.008+.19*scale*scale*s*s)*gain-.014*pivot;
       const lean=sin(T*walkPhase)*gain*.022;
       // Partners share a conversation clock, but respond on opposite beats.
       const time=(t+id*.71)%8.6;
       const phrase=p.turn<0?(time+4.3)%8.6:time;
       const speaking=p.turn?windowed(phrase,.08,3.91,.46):0;
       const gesture=p.turn?(windowed(phrase,.26,2.07,.6)+.64*windowed(phrase,2.36,3.52,.47)):0;
       const nod=p.turn?windowed(phrase,5.68,7.73,.53)*(.5-.5*cos(phrase*6.7)):0;
       const breath=.006*sin(beat*1.74);
       const shift=walk?lean:.024*sin(.87*beat)+.014*gesture;
       const chest=.09*s+.065*sin(beat*.985)*(1-gain)+(p.turn||0)*.127*gesture;
       const glance=p.turn?-p.turn*.181+.058*sin(beat*1.3):.145*sin(beat*.936)+.057*sin(beat*2.07);
       const tilt=(p.gaze||0)*.81+.031*sin(beat*1.54)-.133*nod-.052*speaking*sin(beat*4.37)-.034*gain;
       const head=glance+.041*s+.322*pivot;
       const open=speaking*(.53+.32*sin(beat*14.61)+.15*sin(beat*21.46));
       const blink=1-.905*windowed(beat%(3.3+.22*(p.index%5)),.51,.688,.081);
       p.cx=p.x+ratio*p.dx;p.cz=p.z+ratio*p.dz;p.yaw=angle;
       return {angle,s,walk,walkPhase,gain,pivot,beat,scale,bob,breath,shift,chest,head,tilt,gesture,blink,open}
     }
     // Solve hip and knee angles for each foot, with a flat stance and toe lift.
     function legPose(q,side){
       const u=(q.walkPhase+(side>0?0:.5))%1,v=max(0,2*u-1);
       const sweep=u<.5?2*u-.5:.5*cos(v*PI);
       const z=sweep*q.scale*q.gain;
       const lift=.085*sin(PI*v)**2*q.gain+.048*q.pivot*max(0,side*sin(7*q.pivot));
       const a=.404,b=.313,y=a+b+q.bob-lift,r=hypot(z,y);
       const hip=atan2(-z,y)+Math.acos(clamp((a*a+r*r-b*b)/(2*a*r),-1,1));
       const shin=hip-Math.acos(clamp((r*r-a*a-b*b)/(2*a*b),-1,1));
       const foot=-.19*sin(T*v)*q.gain;
       return {hip,shin,foot,z,lift}
     }
     // Step the route clock before moving the camera. A pedestrian who meets
     // the player brakes, waits, then continues from exactly the same spot.
     function advance(cam,t,dt,visible){
       for(const p of citizens){
         let rate=1;
         if(p.dx||p.dz){
           const x=cam.x-p.cx,z=cam.z-p.cz,r=hypot(x,z);
           if(r<p.radius+.72 && -x*sin(p.yaw)-z*cos(p.yaw)>0){
             rate=smooth((r-p.radius-.055)/.63)
           }
         }
         p.rate=min(rate,p.rate+dt*2.2);
         const before=p.clock;
         p.clock+=dt*p.rate;
         let q=pose(p,t);
         if(hypot(p.cx-cam.x,p.cz-cam.z)<p.radius){
           p.clock=before;p.rate=0;q=pose(p,t)
         }
         p.frame=q
       }
       for(const p of citizens){
         const x=p.cx-cam.x,z=p.cz-cam.z,r=hypot(x,z);
         const angle=atan2(x,z)-p.yaw,yaw=atan2(sin(angle),cos(angle));
         const range=2.82+.17*sin(p.offset);
         if(r>range+.42){p.noticed=false;p.lookTime=0}
         if(!p.noticed&&r<range&&abs(yaw)<2.39&&visible(p,cam)){
           p.noticed=true;p.lookTime=0;p.side=yaw<0?-1:1
         }
         if(p.noticed)p.lookTime+=dt;
         // Avoid flipping between shoulders as someone passes behind us.
         const target=abs(yaw)>2.42?(p.side||Math.sign(yaw))*1.13:clamp(yaw,-1.13,1.13);
         const delay=.066+.122*(1+sin(p.offset))+(p.turn<0?.188:0);
         const attention=p.noticed&&r<range+.42&&abs(yaw)<2.63?
           windowed(p.lookTime,delay,2.42+.39*cos(p.offset),.408):0;
         const blend=1-Math.exp(-dt*(attention>p.attention?9:5));
         p.attention+=(attention-p.attention)*blend;
         p.lookYaw+=(target-p.lookYaw)*(1-Math.exp(-dt*8));
         const pitch=atan2(cam.h-p.eyeY,r);
         p.lookPitch+=(clamp(pitch,-.27,.37)-p.lookPitch)*blend
       }
     }
     function streetPose(vertices,t,invite){
       const reply=.5+.5*sin(2*t-.72);
       for(const {name,start,end,axis,origin:[cx,cy,cz]} of streetParts){
         const head=name==='head',tail=name==='tail';
         const pitch=head?.34+.43*reply:name==='wave'?.08+.67*invite:.074*sin(2*t+.6);
         const yaw=head?.15+.24*reply:tail?.26*sin(2.63*t):0;
         const c=cos(axis),s=sin(axis),C=cos(axis+yaw),S=sin(axis+yaw);
         const u=tail?1:cos(pitch),v=tail?0:sin(pitch);
         const blink=1-.91*windowed(t%3.14,1.19,1.52,.13);
         for(let i=start;i<end;i+=7){
           const j=i-first,dx=original[j]-cx,dz=original[j+2]-cz;
           const x=dx*c-dz*s,z=dz*c+dx*s;
           let y=original[j+1]-cy;
           if(head&&i>=catEyes)y=.094+(y-.094)*blink;
           const front=y*v+z*u;
           vertices[i]=cx+x*C+front*S;
           vertices[i+1]=cy+y*u-z*v;
           vertices[i+2]=cz+front*C-x*S
         }
       }
     }
     function heroHeads(vertices,t){
       const invite=.5+.5*sin(2*t);
       if(id===3)streetPose(vertices,t,invite);
       for(const p of heroes){
         const a=p.yaw,b=p.pitch+(p.style===9?.028*sin(t*2.3):.103-.173*invite);
         const c=cos(a),s=sin(a),C=cos(b),S=sin(b);
         for(let i=p.start;i<p.end;i+=7){
           const j=i-first,x=original[j],y=original[j+1]+.137,z=original[j+2];
           const front=y*S+z*C;
           vertices[i]=p.cx+p.size*(x*c+front*s);
           vertices[i+1]=p.eyeY+p.size*(y*C-z*S-.137);
           vertices[i+2]=p.cz+p.size*(front*c-x*s)
         }
       }
     }
     return {first,advance,update(vertices,t){
       heroHeads(vertices,t);
       for(const p of citizens){
         const q=p.frame||pose(p,t),yaw=cos(q.angle),sway=sin(q.angle);
         const look=p.attention,headYaw=q.head+(p.lookYaw-q.head)*look;
         const headTilt=q.tilt+(p.lookPitch-q.tilt)*look;
         const follow=look*p.lookYaw*(q.walk?.123:.225);
         const left=legPose(q,-1),right=legPose(q,1);
         const [eyeA,eyeB]=p.eyes,[mouthStart,mouthEnd,mouthY]=p.mouth;
         for(const [start,end,bone] of p.bones){
           const side=bone.endsWith('-1')?-1:1,leg=side<0?left:right;
           const lead=side===(p.turn||1),gesture=q.gesture*(lead?1:.24)*(1-.7*look);
           const arm=-q.s*.3*side+.068+gesture*.447+.044*sin(q.beat*1.976+side);
           const elbow=.17+.064*cos(q.beat*2.183+side)+gesture*(1.17+.173*sin(t*5));
           let rx=0,py=0,ty=0,tz=0,ry=0;
           const head=bone==='head',torso=head||bone==='body'||bone.startsWith('arm')||bone.startsWith('fore');
           if(bone.startsWith('thigh')){py=.848;rx=leg.hip}
           if(bone.startsWith('shin')){py=.444;rx=leg.shin;ty=.404*(1-cos(leg.hip));tz=-.404*sin(leg.hip)}
           if(bone.startsWith('foot')){py=.131;rx=leg.foot;ty=leg.lift-q.bob;tz=leg.z}
           if(bone.startsWith('arm')){py=1.234;rx=arm;ry=side*gesture*.118}
           if(bone.startsWith('fore')){py=1.024;rx=arm+elbow;ty=.21*(1-cos(arm));tz=-.21*sin(arm);ry=side*gesture*.118}
           if(head){py=1.389;rx=headTilt;ry=headYaw}
           else if(torso)ry+=q.chest*(1-.5*look)+follow;
           const C=cos(rx),S=sin(rx),c=cos(ry),s=sin(ry);
           const width=torso&&!head?p.spec[1]:head?1:(1+p.spec[1])*.5;
           const depth=torso&&!head?p.spec[2]:1;
           const offsetY=bone==='ground'?0:q.bob+(torso?q.breath:0);
           const offsetX=torso?q.shift:0;
           const size=p.size;
           for(let i=start;i<end;i+=7){
             const j=i-first,x=original[j]*width,z=original[j+2]*depth;
             let h=original[j+1];
             if(head){
               if(q.blink<1&&i>=eyeA[0]&&i<eyeB[1]){
                 const eye=i<eyeA[1]?eyeA:eyeB;
                 if(i>=eye[0])h=eye[2]+(h-eye[2])*q.blink
               }
               if(q.open&&i>=mouthStart&&i<mouthEnd)h=mouthY+(h-mouthY)*(1+(i>=p.lips?4.8:.2)*q.open*(1-look))
             }
             h-=py;
             const dy=h*C-z*S+ty+py+offsetY;
             const dz=z*C+h*S+tz;
             const a=x*c+dz*s+offsetX*(bone==='body'?clamp((dy-.67)*2.15,.12,1):1),b=dz*c-x*s;
             vertices[i]=p.cx+size*(a*yaw+b*sway);
             vertices[i+1]=size*dy;
             vertices[i+2]=p.cz+size*(b*yaw-a*sway)
           }
         }
       }
     }}
   }
   function paving(x,z,w,d,c,y=.012){
     face([coord(x-w/2,y,z-d/2),coord(x+w/2,y,z-d/2),coord(x+w/2,y,z+d/2),coord(x-w/2,y,z+d/2)],c)
   }
   function cylinder(x,y,z,r,h,c,n=22){
     const ring=[];
     for(let j=0;j<n;j++){
       const a=j*T/n,point=b=>coord(x+r*sin(b),y+h,z+r*cos(b)),p=point(a),q=point(a+T/n);
       ring.push(p);face([p,q,[q[0],oy+y*sc,q[2]],[p[0],oy+y*sc,p[2]]],c,.81+.154*sin(a))
     }
     face(ring,c,1.09)
   }
   function arch(x,z,w,c,h=2.24){
     const radius=w/2;
     for(let sign of [-1,1]){
       block(x+radius*sign,z,.249,.36);
       slat(x+radius*sign,h/2,z,.232,h,.326,c);
       slat(x+radius*sign,.199,z,.358,.394,.434,stone);
       slat(x+radius*sign,h,z,.325,.184,.395,ivory)
     }
     for(let j=0;j<18;j++){
       const a=j*PI/18,b=a+PI/18;
       for(let q=0;q<2;q++){
         let r=radius+.116*q;
         stick(x+cos(a)*r,h+sin(a)*r,x+cos(b)*r,h+sin(b)*r,z-.095*q,q?.058:.227,q?.27:.334,q?ivory:c)
       }
     }
     for(let j=0;j<13;j++){
       let a=j*PI/12;
       spray(x+radius*cos(a),h+radius*sin(a),z-.209,.66,foliage,5);
       if(j%2)flower(x+radius*cos(a),h+radius*sin(a),z-.282,.13,0xd6a293)
     }
   }
   function hedge(x,z,w,d){
     box(x,.217,z,w,.41,d,0x405450);box(x,.431,z,w+.063,.09,d+.07,stone);block(x,z,w,d,false);
     for(let j=0;j<Math.ceil(w*1.74);j++){
       let u=x-w*.5+(j+.5)*w/Math.ceil(w*1.74);
       crown(u,.713,z,.379,id===1?autumn:foliage,1+j%2,10);
       spray(u,.811,z-.197,.827,id===1?autumn:foliage,7)
     }
   }
   function backdrop(){
     for(let i=0;i<44;i++){
       const a=i*T/44,r=26+R()*7,h=6+R()*10;
       at(sin(a)*r,0,cos(a)*r+9,a,()=>{
         box(0,h/2,0,5,h,5,i%2?0x263957:0x34445e);
         for(let j=0;j<8;j++)box(-1.74+R()*3.48,h-.68-R()*4,-2.56,.36,.5,.134,R()>.82?warm:stone)
       })
     }
     for(let z of [-3.8,far+.76]){
       box(0,.682,z,2*W+.21,1.35,.551,0x4f5858);box(0,1.391,z,W*2+.28,.12,.722,stone);
       for(let j=0;j<8;j++){
         const x=(j-3.5)*W*.27;
         crown(x,2.041+R()*.964,z+Math.sign(z)*1.8,1.589,foliage,j%3,12);
         spray(x,3.36,z+Math.sign(z)*1.411,1.883,foliage,8)
       }
     }
   }
   function homes(){
     if(id===0){
       // A roundabout with a lantern tree, and a fan of gabled houses.
       for(let s of [-1,1])for(let j=0;j<3;j++)at(W*s,0,6*j,s*PI/2,()=>house(false,j+1));
       for(let j=-1;j<=1;j++)at(j*6,0,far+.54,0,()=>house(j===1,j+1));
       for(let j=0;j<30;j++){
         let a=T*j/30,u=sin(a),v=cos(a);
         at(u*3.073,0,8+v*3.073,a,()=>{
           slat(0,.193,0,.652,.386,.318,0x83746c);slat(0,.426,0,.667,.114,.381,ivory);
           spray(0,.597,.05,.91,foliage,7);if(j%2)flower(0,.729,-.023,.114,0xc7999e)
         });
         block(u*3,8+v*3,.628,.687)
       }
       cylinder(0,0,8,2.98,.503,0x3c6151,40);block(0,8,3.69,3.69);
       at(0,.51,8,0,()=>tree(0,0,1.24,true));
       motion=-5;
       for(let j=0;j<62;j++){
         const a=j*.581,r=1.49-j*.013;
         disc(r*sin(a),2.24+j*.045,8+r*cos(a),.046,.058,.068,j%3?lit:red,8)
       }
       motion=0;
       for(let s of [-1,1]){lamp(s*3.59,3.294);lamp(s*4.04,13.251);bench(s*6.334,8,s*PI/2);tree(s*6.59,2.02,.934,true)}
       talk(-2.246,3.871,-.113,0,6,.722);passer(5.26,11.71,4,0,-8.8,0,1,.217)
     }else if(id===1){
       // A sheltered autumn court, with an offset garden gate to the second yard.
       for(let j=-1;j<=1;j++)at(6*j,0,far+.48,0,()=>house(j===-1,3+j));
       for(let s of [-1,1]){
         for(let j=0;j<3;j++)at(s*W,0,j*6,s*PI/2,()=>house(false,j));
         tree(6.58*s,4.16,1.085);tree(6.43*s,12,.958)
       }
       hedge(-3.368,7,11.222,.663);hedge(7.282,7,3.452,.663);
       arch(3.88,7,3.34,wood);
       for(let j=0;j<3;j++)hedge(-4.492+j*2.299,3.65,1.96,.59);
       for(let j=0;j<14;j++)paving(3.819-j*.645,9.47+j*.472,.72,.664,0x8e867b,.018+j*.0001);
       bench(.06,11.23,0);lamp(2.48,9.44);lamp(-3.144,15.283);tree(-2.758,12.359,1.04);
       pot(4.953,5.976,1.03);pot(-4.752,12.092,1.13);
       talk(-3.689,5.989,-.492,2,1);passer(5.54,4.994,3,-6.856,0,0,.997,.261);passer(-4.426,13.798,4,7.885,0,0,1,.09)
     }else{
       // Old houses project into the lane from alternating sides.
       for(let s of [-1,1])for(let j=0;j<4;j++){
         const inset=s===-1?(j===1?5.916:0):(j===2?6.283:0);
         const x=(W-inset)*s,z=j*6+(s<0&&j<2?-1.82:s>0&&j>1?1.97:0);
         at(x,0,z,s*PI/2,()=>house(s===-1&&j===3,1+j));
         if(!inset&&((j===2&&s<0)||(j===1&&s>0))){
           box(s*(W+.876),1.522,9-s*.02,2,3.021,6.4,0x69554b)
         }
         if(inset){
           block(s*(W-inset*.5),z,inset+1.298,6.05);
           box(s*(W-inset*.5),1.58,z,inset,3.16,5.9,0x7c6c62);
           for(let q of [-1,1])at(s*(W-inset*.5),0,z+q*2.978,q<0?0:PI,()=>{
             for(let j of [-1.473,1.473])pane(j,1.66,-.071,1.271,1.22,false,wood);
             box(0,3.064,-.17,inset,.173,.45,navy);
             for(let j=0;j<18;j++)disc(-2.78+j*.326,3.093,-.37,.151,.093,.236,slate,8);
             for(let j=0;j<7;j++)spray(2.63-.079*j,3.058-j*.218,-.413,.934);
             pot(-2.259,-.497,1.068)
           })
         }
       }
       lamp(2.756,2.964,.892);lamp(-2.948,9.38,.893);lamp(-4.794,15.662,.912);
       tree(4.59,5.632,.89);tree(-4.902,11.034,.773);
       for(let j=0;j<11;j++)paving(2.45-.522*j,8.469+.094*j,.464,.565,0x766e66,.02);
       passer(3.18,7.49,8,0,-6.1,0,.954,.24);talk(-2.184,14.221,.137,2,5);passer(-3.2,18.88,1,4.58,0)
     }
   }
   function picture(x,y,z,k){
     at(x,y,z,0,()=>{
       slat(0,0,0,1.359,1.063,.075,wood);
       slat(0,0,-.043,1.294,1.01,.029,ivory);
       box(0,0,-.067,1.109,.812,.023,navy);
       disc(.24,.177,-.088,.118,.119,.018,warm,22);
       for(let i=0;i<3;i++){
         const w=i%2?-.251:.097;
         shaped([-.554,-.4,.554,-.4,.554,-.118-.063*i,w,.191-.147*i,-.554,-.073-.075*i],-.103-.022*i,.022,[0x728f99,0x406270,0x26454f][i])
       }
       for(let i=0;i<3;i++){
         const x=-.398+.116*i;
         cut([x-.077,-.399,x+.077,-.399,x,.018-.108*i],-.182,.015,ink)
       }
     },k)
   }
   function skyline(x,y,z,w,h){
     at(x,y,z,0,()=>{
       box(0,0,0,w,h,.037,0x1f3554);
       if((id===2&&abs(ox-W)<.6&&abs(oz-8)<.5)||(id===7&&abs(ox)<.5&&oz>14))
         disc(.28*w,.267*h,-.045,.149,.152,.027,ivory,24);
       for(let j=0;j<9;j++){
         const a=(j-4)*w/9,b=h*(.18+.36*(.5+.5*cos(j*45+z)));
         box(a,(b-h)/2,-.055,w/9,b,.039,j%2?navy:ink);
         for(let i=0;i<3;i++)box(a,(b-h)/2+i*.117,-.081,.046,.061,.022,(i+j)%3?0x8498ae:warm)
       }
       for(let j of [-1,0,1])box(w*.5*j,0,-.099,.047,h+.086,.037,night);
       for(let j of [-1,1])box(0,h*.5*j,-.103,w+.123,.057,.061,night)
     })
   }
   function hall(){
     const med=id===7,tile=med?0x98a6a1:0x636577;
     box(0,3.718,8,2*W+.4,.24,26,med?0xb2b7b0:0x7c8590);
     for(let j=-1;j<=5;j++){
       box(0,3.556,3*j,2*W,.07,.086,0x505966);
       for(let x of [-5.45,0,5.45]){
         slat(x,3.498,j*3,1.267,.113,.619,navy);slat(x,3.421,j*3,1.143,.062,.558,0xc2c8b9);
         if(x===0)light(0,3.19,j*3,.794)
       }
     }
     function wall(len){
       box(0,1.821,.153,len,3.672,.303,tile);box(0,.479,-.024,len,.958,.084,med?0x467879:0x353d51);
       box(0,.976,-.071,len,.093,.091,med?ivory:wood);box(0,.08,-.081,len,.159,.105,ink)
     }
     for(let z of [-3.877,far+.589])at(0,0,z,z<0?PI:0,()=>{
       wall(2*W+.614);
       for(let x=-6;x<=6;x+=3)pane(x,1.932,-.12,2.23,1.82,false,navy);
       for(let x=-6;x<=6;x+=3)if(med||z<0||x>-5)skyline(x,1.93,-.459,2.21,1.83);
       if(!med&&z>0)door(-5.68,-.323,true,wood)
     });
     for(let s of [-1,1])at(s*W,0,7,s*PI/2,()=>{
       wall(23);
       for(let j=0;j<5;j++){
         let x=-s*(j*4-7);
         if(med||s<0){
           const on=med&&s===1&&j===3;
           door(x,-.133,on,med?0x47767c:wood);
           slat(x+1.104,1.689,-.162,.648,.319,.123,on?red:navy);
           label(x+1.104,1.689,-.238,(med?'6':'3')+(21+j+(s+1)*5),.477);
           if(on){light(x,2.43,-.338,1.12);box(x,2.624,-.172,1.38,.165,.234,lit)}
         }else{pane(x,1.97,-.042,3.29,2.381,false,navy);skyline(x,1.97,-.409,3.232,2.399)}
       }
     });
     function sign(x,z,text){
       slat(x,2.933,z,2.025,.441,.12,med?0x28596a:night);
       label(x,2.937,z-.074,text,1.6);
       for(let k of [-.78,.78])box(x+k,3.351,z,.018,.531,.022,stone)
     }
     if(med){
       // Short entrance corridor opens onto a T-shaped ward and a nursing desk.
       for(let s of [-1,1]){
         block(5.505*s,2.047,6.05,11.947);
         box(5.505*s,1.824,2.047,6.05,3.647,11.947,tile);
         at(2.46*s,0,2.04,s*PI/2,()=>{
           wall(12);for(let x of [-3.558,.167,3.921])door(x,-.109,false,0x4b8789);
           for(let x of [-1.695,2.133])picture(x,1.803,-.129,.881)
         });
         at(5.506*s,0,8.058,PI,()=>{wall(6.106);pane(0,1.69,-.134,2.056,1.038,false,teal)});
         pot(s*1.844,6.97,.966)
       }
       sign(0,5.983,'住 院 部    631 – 635    →');
       box(0,.55,11.796,6.396,1.1,1.2,0x507e83);box(0,1.144,11.8,6.518,.11,1.334,ivory);
       block(0,11.8,6.54,1.44,false);label(0,.73,11.17,'护 士 站',1.159);
       for(let j=0;j<15;j++)box(-3.02+j*.429,.452,11.152,.042,.888,.063,0x78a29a);
       for(let j=0;j<2;j++){box(-1.659+3.3*j,1.517,11.94,.72,.501,.076,navy);box(-1.659+3.3*j,1.312,11.937,.1,.315,.103,ink)}
       bench(-5.381,14.304,0);pot(-6.945,14.157,1.24);
       passer(-1.108,7,7,0,-6.722,0,.975,.167);passer(-6.237,9.719,1,12.994,0,0,1,.535);
       talk(1.857,13.172,.173,7,2)
     }else{
       // Office island with a glass meeting room, cut-through and print bays.
       block(-2.358,8,10.996,6.626);
       box(-2.358,.721,8,10.996,1.442,6.626,0x565462);
       for(let side of [-1,1])at(-2.353,0,8+side*3.293,side<0?0:PI,()=>{
         for(let j=-2;j<=2;j++){
           pane(j*2.138,2.389,-.022,1.999,1.873,false,navy);
           for(let k=0;k<6;k++)box(j*2.138,2.06+.14*k,-.293,1.988,.03,.04,0x617885)
         }
         box(0,1.119,-.105,10.984,.11,.167,wood)
       });
       box(3.074,2.363,8,.172,2.393,6.552,slate);
       for(let j=0;j<12;j++)box(3.214,1.826,5.02+j*.54,.109,3.52,.06,wood);
       sign(.44,3.822,'会 议 室     →');pot(3.823,4.356,1.14);pot(3.944,11.651,1.318);
       picture(-1.318,1.779,4.321,1.204);
       for(let j=-1;j<=3;j++){
         const x=6.6,z=2.77*j+1.94;
         block(x,z,2.093,2.34);box(x,.797,z,1.435,.09,2.25,0x986d55);
         for(let s of [-1,1])box(x,.396,z+s*.932,1.205,.79,.104,navy);
         box(x,1.195,z,.138,.584,.114,navy);box(x+.01,1.345,z,.124,.699,1.144,ink);box(x-.06,1.345,z,.036,.594,1.017,slate);
         box(x-.416,.861,z,.248,.032,.674,ink);
         for(let k=0;k<4;k++)box(x+.22,.896+.081*k,z+.76,.497,.079,.334,k%2?ivory:teal)
       }
       bench(-2.76,3.868,0);pot(-4.109,3.886,1.157);
     }
   }
   function campus(){
     at(0,0,far+.564,0,()=>{
       box(0,7,2,W*2+.3,14,4,0x896f62);
       for(let j=0;j<4;j++){
         box(0,j*3.25+3.21,-.11,W*2+.27,.175,.337,ivory);
         for(let i=-4;i<=4;i++)if(j||i!==-2)pane(i*1.949,1.667+j*3.25,-.129,1.27,1.63,!j&&i===-3,stone)
       }
       door(-3.893,-.146,true,leaf);box(-4.69,2.91,-.56,4.11,.479,1.19,navy);label(-4.69,2.92,-1.183,'桂 园  ·  学 生 宿 舍',2.43)
     });
     // The pond can only be crossed via the wooden bridge on the east.
     paving(0,8.991,W*2,6.461,0x245160,.037);
     for(let s of [-1,1]){
       block(s<0?-3.112:7.53,9,s<0?12.19:3.71,6.54);
       tree(7.298*s,3.744,1.351);tree(7.184*s,14.38,1.118);
       lamp(4.337+s*1.397,5.734);lamp(4.337+s*1.397,12.362);
       for(let j=0;j<3;j++)hedge(8.572*s,2.629+j*6.057,1.101,1.106);
       for(let j=0;j<7;j++)at(s*9.386,0,2.96*j,s*PI/2,()=>{
         for(let u of [-.84,0,.84]){
           crown(u,1.617+R()*.443,-.041,1.325,foliage,1+j%2,12);
           spray(u,2.732,-.425,1.991,foliage,12);
           spray(u,1.475+R()*.561,-.375,1.669)
         }
       });
       box(W*s,.463,8,.3,.961,24,0x345153)
     }
     for(let j=0;j<44;j++){
       const x=-8.64+R()*10.69,z=6.16+R()*5.61;
       shade(x,z,.254,.206,j%2?0x66865d:0x456d58,.053);
       if(j%4===0)flower(x,.154,z,.129,0xebc3aa);
       paving(x+.352,z-.146,.218+R()*.836,.027,0x759da0,.057)
     }
     for(let j=0;j<22;j++){
       box(4.34,.042,5.797+j*.298,2.821,.106,.282,j%2?0x966c54:0xab805b);
       if(j%3===0)for(let s of [-1,1])slat(4.34+s*1.359,.589,5.797+j*.298,.141,1.169,.139,wood)
     }
     for(let s of [-1,1])for(let y of [.475,.962])box(4.34+s*1.36,y,9,.074,.091,6.624,0xc49162);
     for(let x of [-3.269,1.31])bench(x,5.213,0);
     lamp(-5.71,5.004);tree(-6.03,2.276,1.156);
     talk(-1.396,3.719,.314,0,4);passer(5.706,2.714,1,-5.242,0,0,.94,.164);passer(-3.971,14.246,1,9.969,0,0,1,.346)
   }
   function shops(){
     for(let side of [-1,1])for(let i=0;i<5;i++)at(W*side,0,i*5-1,side*PI/2,()=>{
       box(0,5,1.76,5.031,10,3.54,[0x56687c,0x796666,0x686b73][i%3]);
       for(let k=0;k<2;k++){
         box(0,3.22+k*3.21,-.136,5,.134,.322,navy);
         for(let x of [-1.129,1.129])pane(x,4.719+3.21*k,-.069,1.34,1.67,R()<.141,stone)
       }
       box(0,2.728,-.368,4.944,.474,.818,i%2?leaf:wood);
       if(!early)label(0,2.724,-.812,['便 利 店','花 房','小 书 店','咖 啡','照 相 馆'][i],1.51);
       box(0,1.247,-.123,4.469,2.46,.134,night);
       for(let k=0;k<13;k++)box(0,.182+.18*k,-.213,4.439,.018,.05,slate)
     })
   }
   function rainStreet(){
     shops();
     // Stagger the shopfronts and curl the curb through a rainy pocket park.
     for(let [x,z,w,d] of [[5.233,2.658,6.24,12.684],[-5.452,14.178,5.79,10.452]]){
       block(x,z,w,d);box(x,3.671,z,w,7.36,d,0x746659);
       for(let s of [-1,1])at(x,0,z+s*d/2,s<0?0:PI,()=>{
         box(0,3.02,-.148,w,.181,.479,0x473b43);
         for(let i of [-1.786,0,1.786])pane(i,1.57,-.094,1.009,1.679,i===0,0x87604c);
         for(let i of [-1.372,1.372])pane(i,4.879,-.094,1.315,1.562,false,0x926950);
         for(let i=0;i<20;i++)disc((i-9.5)*w/20,3.161,-.294,.151,.085,.32,slate,9)
       });
       const s=Math.sign(x);
       for(let j of [-1,0,1])at(x-s*w/2,0,z+j*3.214,s*PI/2,()=>{
         pane(0,1.776,-.17,1.777,1.334,j===0,wood);
         box(0,2.812,-.292,3.23,.217,.741,0x3c3e4e);
         for(let j=0;j<6;j++)spray(-1.379+j*.068,2.699-j*.205,-.369,.747);
         pot(1.064,-.558,.918)
       })
     }
     for(let j=0;j<36;j++){
       const z=j*.612-3.05,x=2.529*Math.tanh((z-9)*.41);
       for(let s of [-1,1])at(x+2.077*s,0,z,.669/(1+((z-9)*.4)**2),()=>{
         box(0,.053,0,.158,.104,.773,stone)
       });
       for(let u=0;u<4;u++)paving(x+(R()-.5)*3.77,z+R()*.48,.163+R()*.482,.029,0x697483,.017)
     }
     for(let [x,z] of [[-5,3.4],[-4.336,7.634],[.389,5.972],[4.734,12.477],[.019,15.78]]){
       lamp(x,z);for(let j=0;j<16;j++)paving(x-.3+R()*.56,z-R()*2.4,.086+R()*.328,.023,0xd8a460,.026)
     }
     tree(-5.821,4.721,1.243);tree(5.47,11.284,1.11);tree(-1.365,15.441,1.109);
     light(gx,2.39,gz,1.3);
     passer(-2.722,7.424,5,0,-9.253,0,1,.179);talk(-5.779,6.318,.112,0,1)
   }
   function market(){
     shops();
     for(let s of [-1,1])for(let j=0;j<5;j++){
       const on=s===1&&j===4;
       at(s*6.818,0,4.034*j-.378,s*PI/2,()=>{
         stall(on,j+(s+1));block(0,0,3.12,1.193,false);
         if(j%2===0&&!on)passer(s*7.784,4.034*j-.378,5,0,0,s*PI/2,1,.17*j)
       })
     }
     block(5.686,10.563,.993,1.31);
     for(let i=0;i<3;i++){
       slat(5.646,.217+i*.43,10.56,.853,.396,.843,0x995835);
       slat(5.646,.32+i*.43,10.121,.342,.085,.033,0x593b2c)
     }
     for(let [x,z,i] of [[-2.49,4.821,3],[1.08,4.821,0],[.194,10.556,1],[3.809,10.556,2],[-3.229,14.596,3]]){
       at(x,0,z,0,()=>{stall(false,i);block(0,0,3.178,1.23,false)});
       if(i<2)passer(x,z+.832,3+i,0,0,0,.973,.7)
     }
     for(let z of [2.366,8.943,14.219]){
       for(let j=-8;j<=8;j++){
         let h=3.501+.012*j*j;
         if(j<8)stick(j*.861,h,(j+1)*.861,3.501+.012*(j+1)**2,z,.022,.024,ink);
         if(!(j%2)){disc(j*.861,h-.21,z,.122,.183,.175,j%4?warm:red,10);box(j*.861,h-.403,z,.092,.064,.086,wood)}
       }
     }
     at(gx,0,gz,.973,()=>{
       block(.23,0,1.54,1.05,false);slat(-.34,.388,0,.36,.112,.439,wood);box(-.34,.191,0,.243,.38,.243,wood);
       slat(.39,.681,0,.64,.097,.899,0xc18350);box(.365,.342,0,.23,.688,.321,wood);
       at(.245,0,0,0,()=>{
         form([[.73,.085,.085],[.75,.106,.106],[.817,.164,.164],[.9,.193,.193],[.91,.181,.181],[.875,.166,.166]],ivory,30);
         round(0,.875,0,.17,.012,.17,0xbb6339,24);
         for(let j=0;j<6;j++)round(.104*cos(j),.887,.099*sin(j),.023,.007,.012,leaf);
         for(let j=0;j<2;j++)tube(arc11(12,u=>[.061+j*.052+.018*sin(7*u+j),.921+.207*u,.036,.008*sin(PI*u)]),ivory)
       });
       person(-.34,0,0,9);light(0,1.975,0,1.16)
     });
     talk(-3.27,2.83,.29,2,1);passer(4.19,2.51,3,-5.912,0,0,1,.112);passer(-3.48,8.128,8,6.804,0,0,.99,.2)
   }
   box(0,-.094,8,2*W+3,.18,26,indoor?0x707f8a:early?0x857169:old?0x706665:id===3?0x38485c:0x535f6b);
   for(let j=0;j<24;j++)for(let i=-5;i<=5;i++){
     const x=i*1.916+(j%2)*.94,z=j-3.47;
     paving(x,z,1.897,.984,[0x566374,0x5e6876,0x586272,0x536070][Math.floor(R()*4)],.001)
   }
   if(indoor)hall();else{
     backdrop();
     if(id===0||id===1||old)homes();else if(school)campus();else if(early)market();else rainStreet();
     if(!early&&!school)for(let j=0;j<187;j++){
       const x=R()*2*W-W,z=R()*far,r=R()*.088+.035;
       shade(x,z,r,r*.464,(id===1?autumn:foliage)[Math.floor(R()*4)],.014)
     }
   }
   const rig=bindPeople(),a=new Float32Array(A);
   rig.update(a,0);
   return {a,trees,walls,lights,names,W,gx,gz,indoor,early,far,rig,citizens,heroes,id}
 }
 // A walking-distance field around the real collision volumes. The indicator
 // stops at the next visible bend instead of pointing through buildings.
 function navigation(m){
   const unit=.25,L=Math.ceil(m.W*2/unit)+2,N=Math.ceil((m.far+4)/unit)+1;
   const pos=i=>[i%L*unit-m.W,Math.floor(i/L)*unit-4];
   function terrain(x,z,margin=0){
     return abs(x)<=m.W-.57-margin&&z>=-3.5+margin&&z<=m.far-margin&&!m.walls.some(([u,v,w,d])=>abs(x-u)<w+margin&&abs(z-v)<d+margin)
   }
   const fixed=m.citizens.filter(p=>!p.dx&&!p.dz);
   const moving=m.citizens.filter(p=>p.dx||p.dz);
   function outside(p,x,z,margin=0){
     return (x-p.cx)**2+(z-p.cz)**2>=(p.radius+margin)**2-1e-9
   }
   function clear(x,z,margin=0){
     return terrain(x,z,margin)&&fixed.every(p=>outside(p,x,z,margin))
   }
   function visible(p,cam){
     const dx=cam.x-p.cx,dz=cam.z-p.cz;
     for(let f=.16;f<.99;f+=.08){
       const x=p.cx+dx*f,z=p.cz+dz*f;
       // Footprints include the camera margin. Test just solid obstructions.
       if(m.walls.some(([u,v,w,d,opaque])=>opaque&&abs(x-u)<w-.23&&abs(z-v)<d-.23))return false
     }
     return true
   }
   function canMove(x,z){
     return terrain(x,z)&&m.citizens.every(p=>outside(p,x,z))
   }
   // Remove inward velocity at each person's boundary and keep the tangential
   // component. Verify the result against walls and other people at corners.
   function move(cam,dx,dz){
     const n=max(1,Math.ceil(hypot(dx,dz)/.055));
     for(let j=0;j<n;j++){
       let u=dx/n,v=dz/n;
       const x=cam.x,z=cam.z;
       for(const p of m.citizens){
         const a=x-p.cx,b=z-p.cz;
         if(a*a+b*b>(p.radius+.056)**2)continue;
         const r=hypot(a,b),nx=a/r,nz=b/r;
         const into=u*nx+v*nz,correction=p.radius-r-into;
         if(correction>0){u+=correction*nx;v+=correction*nz}
       }
       if(canMove(x+u,z+v)){cam.x+=u;cam.z+=v}
       else if(abs(u)>1e-7&&canMove(x+u,z))cam.x+=u;
       else if(abs(v)>1e-7&&canMove(x,z+v))cam.z+=v
     }
   }
   // A nearby pedestrian can temporarily obscure a straight stretch of the
   // guide. Pick a clear shoulder to pass, keeping the static field intact.
   function detour(x,z,px,pz){
     const len=hypot(px-x,pz-z);
     if(len<.2)return;
     const ux=(px-x)/len,uz=(pz-z)/len;
     let best;
     for(const p of moving){
       const dx=p.cx-x,dz=p.cz-z,along=dx*ux+dz*uz,side=dx*uz-dz*ux;
       if(along<=0||along>min(2.3,len+.2)||abs(side)>=p.radius+.07)continue;
       if(!best||best.along>along)best={along,p,side}
     }
     if(!best)return;
     const {side,p,along}=best;
     const direction=side<0?1:-1;
     for(const sign of [direction,-direction]){
       const shift=side+sign*(p.radius+.258);
       const distance=min(along,.85)*clamp((along-p.radius)*1.46,.055,1);
       const dx=ux*distance+uz*shift,dz=uz*distance-ux*shift;
       let ok=true;
       for(let k=1;k<=12;k++)if(!clear(x+dx*k/12,z+dz*k/12)){ok=false;break}
       if(ok)return [x+dx,z+dz]
     }
   }
   const field=new Float32Array(L*N).fill(Infinity),next=new Int32Array(L*N).fill(-1),todo=[];
   for(let j=0;j<field.length;j++){
     const [x,z]=pos(j),r=hypot(m.gx-x,m.gz-z);
     if(!clear(x,z,.07))field[j]=-1;
     else if(r<1.74){field[j]=r;todo.push(j)}
   }
   for(let i=0;i<todo.length;i++){
     let j=todo[i];
     for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
       let n=j+u+v*L;
       if(field[j+u]<0||field[j+v*L]<0)continue;
       const d=field[j]+(u&&v?.353554:.25);
       if(field[n]>d+.001){field[n]=d;next[n]=j;todo.push(n)}
     }
   }
   function route(x,z){
     const cell=Math.round((x+m.W)/unit)+L*Math.round((z+4)/unit);
     let i=cell;
     if(!(field[i]>=0&&isFinite(field[i]))){
       let best=Infinity;
       for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++){
         const n=cell+u+v*L;
         const [sx,sz]=pos(n),d=hypot(sx-x,sz-z)+field[n]*.72;
         if(field[n]>=0&&isFinite(field[n])&&d<best){best=d;i=n}
       }
     }
     const distance=field[i];
     let prev=i,hit=false;
     for(;next[i]>=0;i=next[i]){
       let [u,v]=pos(i),steps=Math.ceil(hypot(u-x,v-z)/.176);
       for(let j=1;j<steps;j++)if(!clear(x+(u-x)*j/steps,z+(v-z)*j/steps)){hit=true;break}
       if(hit)break;
       prev=i
     }
     let [px,pz]=hit?pos(prev):[m.gx,m.gz];
     const via=detour(x,z,px,pz);
     if(via){[px,pz]=via;hit=true}
     return {px,pz,hit,distance:distance>0&&isFinite(distance)?distance:hypot(x-m.gx,z-m.gz)}
   }
   return {route,clear:canMove,terrain,visible,move}
 }
 // A single vertex buffer for the whole set. The same camera projects signs
 // and the guide light. Stable grain and pools of light are in world space.
 function renderer(canvas,m){
   const gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});
   if(!gl)return raster(canvas,m);
   const program=gl.createProgram();
   function compile(type,source){
     const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
     if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
     gl.attachShader(program,s);gl.deleteShader(s)
   }
   compile(gl.VERTEX_SHADER,`attribute vec3 pos,col;attribute float joint;
     uniform vec3 eye;uniform vec4 dir;uniform vec2 lens;uniform float t,gust;
     varying vec3 rgb,pt;varying float dist,sculpt;
     void main(){
       vec3 p=pos;
       if(joint>.5)p.y+=joint>2.5?.065*sin(t*3.+p.x*11.):joint>1.5?.022*sin(t*2.3)*smoothstep(.88,1.0,p.y):.032*sin(t*2.9);
       if(joint < -1.5){
         float phase=1.34*t-.48*p.x-.31*p.z;
         float h=clamp((p.y-.57)*.25,0.,1.24);
         float flex=gust*h*h;
         float wave=sin(phase)+.28*sin(2.16*phase+p.y);
         float tip=joint < -4.5?0.:clamp(-joint-3.,0.,1.)*gust;
         float tremor=tip*sin(t*4.52+dot(p,vec3(3.13,2.1,4.19)));
         p+=vec3(.106*flex*wave+.019*tremor,.036*tremor-.008*flex*wave*wave,
                 .056*flex*sin(phase+.69)+.015*tremor);
       }
       vec3 v=p-eye;
       float x=dot(v.xz,vec2(dir.y,-dir.x)),z=dot(v.xz,dir.xy);
       float y=v.y*dir.w-z*dir.z;z=z*dir.w+v.y*dir.z;
       sculpt=joint<0.&&joint> -4.5?1.:0.;gl_Position=vec4(x*lens.x,y*lens.y,z*1.003-.135,z);pt=p;rgb=col;dist=z;
     }`);
   compile(gl.FRAGMENT_SHADER,`precision highp float;
     varying vec3 rgb,pt;varying float dist,sculpt;
     uniform vec3 goal;uniform vec3 fog;uniform float day;uniform vec3 lamps[6];
     uniform sampler2D fiber,depthTex;
     uniform float prepass,wet;
     uniform vec2 pixel;
     float gap(vec2 uv,vec2 offset){
       float d=texture2D(depthTex,uv+offset*pixel).r*38.;
       return dist-d;
     }
     void main(){
       if(prepass>.5){
         float d=dist/38.;
         gl_FragColor=vec4(d,d,d,1.);return;
       }
       vec3 v=pt-goal;
       float hot=max(0.,1.-length(v*vec3(.95,1.,.95))*.295);
       float nightLight=.718+.16*day+.066*sin(pt.z*.828+pt.x*.45);
       float pool=0.,reflection=0.;
       for(int i=0;i<6;i++){
         vec3 d=pt-lamps[i];
         pool+=max(0.,1.-length(d*vec3(1.,.672,1.))*.29);
         if(wet>.5&&pt.y<.04){
           vec2 r=pt.xz-lamps[i].xz;
           float stripe=texture2D(fiber,pt.xz*vec2(.24,2.)).r;
           reflection+=max(0.,1.-abs(r.x+stripe*.78-.39)*1.66)*max(0.,1.-abs(r.y)*.207)*smoothstep(.45,.72,stripe);
         }
       }
       vec3 c=rgb*(vec3(.876,.933,1.09)*nightLight+vec3(.95,.65,.33)*(min(pool,1.35)*.68+hot*.94));
       c+=vec3(.079,.041,.015)*hot+vec3(.029,.016,.007)*min(1.,pool);
       c-=max(vec3(0.),c-.69)*.56;
       // Rounded paper meshes are diffuse, even when the cheeks catch a lamp.
       if(sculpt>.5)c=mix(c,rgb,.245+.207*hot);
       else if(rgb.r>.961&&rgb.g>.73)c=mix(c,rgb,.87);
       vec2 uv=pt.xy+pt.zy*.51+pt.zx*.79;
       float flake=texture2D(fiber,uv*.615).r-.5;
       float fleck=texture2D(fiber,uv*1.674).r-.5;
       float fine=texture2D(fiber,gl_FragCoord.xy/512.).r-.5;
       vec2 st=gl_FragCoord.xy*pixel;
       float occ=0.,edge=0.;
       for(int j=0;j<8;j++){
         float a=float(j)*.785398;
         vec2 ray=vec2(cos(a),sin(a));
         float diff=gap(st,ray*2.2);
         float farGap=gap(st,ray*(5.+9./max(1.,dist)));
         occ+=smoothstep(.081,.205,diff)*(1.-smoothstep(.36,.93,diff))+.74*smoothstep(.12,.282,farGap)*(1.-smoothstep(.466,1.16,farGap));
         edge+=smoothstep(.177,.38,-diff)*max(0.,ray.y*.68-ray.x*.6);
       }
       c*=1.-min(.52,occ*.078);
       c+=edge*vec3(.055,.048,.031);
       c+=reflection*vec3(.563,.295,.094);
       c+=(flake*.231+fleck*.121+fine*.079)*(.51+.95*c);
       c=mix(c,fog,smoothstep(4.6,35.,dist)*.926);
       gl_FragColor=vec4(c,1.);
     }`);
   gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
   gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
   const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,m.a,gl.STATIC_DRAW);
   for(let [name,len,start] of [['pos',3,0],['col',3,12],['joint',1,24]]){
     let p=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,len,gl.FLOAT,false,28,start)
   }
   const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
   const paper=document.createElement('canvas');paper.width=paper.height=512;
   const ctx=paper.getContext('2d'),texels=ctx.createImageData(512,512);
   let seed=249;
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   for(let i=0;i<texels.data.length;i+=4){
     const tone=(random()+random())*117+11;
     texels.data[i]=texels.data[i+1]=texels.data[i+2]=tone;texels.data[i+3]=255
   }
   ctx.putImageData(texels,0,0);ctx.lineCap='round';
   for(let j=0;j<16300;j++){
     const x=random()*512,y=random()*512,a=random()*T,l=1.2+random()**2*14;
     ctx.strokeStyle=j%2?'#fff':'#000';ctx.globalAlpha=.08+random()*.31;ctx.lineWidth=.44+random()**2*1.58;
     ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+.42*l*cos(a),y+.42*l*sin(a),x+l*cos(a+.17),y+l*sin(a+.17));ctx.stroke()
   }
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,paper);gl.generateMipmap(gl.TEXTURE_2D);
   const loc=name=>gl.getUniformLocation(program,name);
   const fb=gl.createFramebuffer(),depthTex=gl.createTexture(),zbuffer=gl.createRenderbuffer();
   const pre=loc('prepass'),pixel=loc('pixel'),depthSampler=loc('depthTex');
   gl.uniform1f(loc('wet'),m.id===3?1:0);
   gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,depthTex);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
   for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,depthTex,0);
   gl.bindRenderbuffer(gl.RENDERBUFFER,zbuffer);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,zbuffer);
   let lastW=0,lastH=0;
   gl.uniform3f(loc('goal'),m.gx,1.52,m.gz);
   gl.uniform3fv(loc('fog'),m.early?[.86,.642,.546]:m.indoor?[.23,.335,.446]:[.27,.366,.537]);
   gl.uniform1f(loc('day'),m.early?1:m.indoor?.78:0);
   const eye=loc('eye'),dir=loc('dir'),lens=loc('lens'),clock=loc('t'),gust=loc('gust'),light=loc('lamps[0]');
   return {draw(cam,t){
     const {x,h,z,a,b,f,w,H}=cam;
     const lamps=m.lights.slice().sort((p,q)=>hypot(x-p[0],z-p[2])-hypot(x-q[0],z-q[2])).slice(0,6).flatMap(p=>p.slice(0,3));
     while(lamps.length<18)lamps.push(90);
     gl.uniform3fv(light,lamps);
     if(lastW!==canvas.width||lastH!==canvas.height){
       lastW=canvas.width;lastH=canvas.height;
       gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,lastW,lastH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
       gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,lastW,lastH);
       gl.uniform2f(pixel,1/lastW,1/lastH)
     }
     m.rig.update(m.a,t);
     gl.bufferSubData(gl.ARRAY_BUFFER,m.rig.first*4,m.a.subarray(m.rig.first));
     gl.viewport(0,0,lastW,lastH);
     gl.uniform3f(eye,x,h,z);gl.uniform4f(dir,sin(a),cos(a),sin(b),cos(b));
     gl.uniform2f(lens,2*f/w,2*f/H);gl.uniform1f(clock,t);gl.uniform1f(gust,wind(t));
     gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.uniform1i(depthSampler,0);gl.uniform1f(pre,1);
     gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,m.a.length/7);
     gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.uniform1i(depthSampler,1);gl.uniform1f(pre,0);
     gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,m.a.length/7)
   },dispose(){gl.deleteFramebuffer(fb);gl.deleteRenderbuffer(zbuffer);gl.deleteTexture(depthTex);gl.deleteTexture(tex);gl.deleteBuffer(buf);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()}}
 }
 // Software depth buffer for devices with hardware acceleration disabled.
 function raster(canvas,m){
   let b=canvas.getContext('2d'),img,depth,pix;
   function draw(cam,t){
     const W=canvas.width,H=canvas.height,F=cam.f*W/cam.w;
     if(!img||img.width!==W||img.height!==H){img=b.createImageData(W,H);depth=new Float32Array(W*H);pix=new Uint32Array(img.data.buffer)}
     pix.fill(0);depth.fill(0);m.rig.update(m.a,t);
     const {a,x,z,h}=cam,S=sin(a),C=cos(a),sb=sin(cam.b),cb=cos(cam.b),v=m.a;
     function triangle(a,b,c,col){
       const x=a[0],y=a[1],dx=b[0]-x,dy=b[1]-y,ex=c[0]-x,ey=c[1]-y,det=dx*ey-dy*ex;
       if(abs(det)<.001)return;
       const lo=max(0,Math.ceil(min(x,b[0],c[0]))),hi=min(W-1,Math.floor(max(x,b[0],c[0]))),end=min(H-1,Math.floor(max(y,b[1],c[1])));
       if(lo>hi)return;
       for(let j=max(0,Math.ceil(min(y,b[1],c[1])));j<=end;j++){
         let u=((lo-x)*ey-(j-y)*ex)/det,r=((j-y)*dx-(lo-x)*dy)/det;
         for(let i=lo,k=j*W+i;i<=hi;i++,k++,u+=ey/det,r-=dy/det){
           if(u<-.0001||r<-.0001||u+r>1.0001)continue;
           const d=a[2]+u*(b[2]-a[2])+r*(c[2]-a[2]);if(d<depth[k])continue;
           depth[k]=d;pix[k]=col
         }
       }
     }
     const gust=wind(t);
     for(let i=0;i<v.length;i+=21){
       let tri=[],behind=0;
       for(let j=i;j<i+21;j+=7){
         const tag=v[j+6],X=v[j],Y=v[j+1],Z=v[j+2];
         let px=X-x,pz=Z-z,y=Y-h+(tag===2?.022*sin(t*2.3)*clamp((Y-.88)/.12,0,1):tag>0?sin(2*t)*.035:0);
         if(tag< -1.5){
           const phase=1.34*t-.48*X-.31*Z,flex=gust*clamp((Y-.57)*.25,0,1.24)**2;
           const wave=sin(phase)+.28*sin(2.16*phase+Y);
           const flutter=tag< -3&&tag>=-4?(-tag-3)*gust*sin(t*4.52+3.13*X+2.1*Y+4.19*Z):0;
           px+=.106*flex*wave+.019*flutter;
           y+=.036*flutter-.008*flex*wave*wave;
           pz+=.056*flex*sin(phase+.69)+.015*flutter
         }
         const d=px*S+pz*C;
         tri.push([px*C-pz*S,y*cb-d*sb,d*cb+y*sb]);if(tri.at(-1)[2]<.075)behind++
       }
       if(behind===3)continue;
       if(behind){
         let p=[];for(let n=0;n<3;n++){
           let q=tri[n],l=tri[(n+1)%3];if(q[2]>=.075)p.push(q);
           if((q[2]>=.075)!==(l[2]>=.075))p.push(q.map((val,j)=>val+(l[j]-val)*(.075-q[2])/(l[2]-q[2])))
         }tri=p
       }
       for(let p of tri){p[0]=W/2+F*p[0]/p[2];p[1]=H/2-F*p[1]/p[2];p[2]=1/p[2]}
       const lum=v[i+6]<0&&v[i+6]>-4.5?.864+.163*max(0,1-hypot(v[i]-m.gx,v[i+2]-m.gz)/4):v[i+3]>.95?1:.82+.38*max(0,1-hypot(v[i]-m.gx,v[i+2]-m.gz)/4);
       const col=0xff000000|min(255,v[i+3]*255*lum)|min(255,v[i+4]*255*lum)<<8|min(255,v[i+5]*263*lum)<<16;
       for(let j=2;j<tri.length;j++)triangle(tri[0],tri[j-1],tri[j],col)
     }
     b.putImageData(img,0,0)
   }
   return {draw,soft:true,dispose(){}}
 }
 function enter(id){
   const m=build(id),nav=navigation(m);
   go('walk','<section class="walk '+(m.early?'morning':'')+'"><canvas class="firmament"></canvas><canvas class="world"></canvas><canvas class="hud"></canvas><div class="errand"><div>'+SCENES[id].name+'</div><strong>'+tasks[id]+'</strong></div><div class="stick" aria-label="拖动移动"><i></i></div><div class="movehint">WASD 移动　·　拖动画面环视　·　轻点地面行走</div><div class="arrival"></div></section>');
   const root=stage.querySelector('.walk'),skyCanvas=root.querySelector('.firmament'),canvas=root.querySelector('.world'),overlay=root.querySelector('.hud'),g=overlay.getContext('2d'),stick=root.querySelector('.stick');
   let engine;try{engine=renderer(canvas,m)}catch(e){
     console.warn(e);const copy=canvas.cloneNode();canvas.replaceWith(copy);return fallback(copy)
   }
   function fallback(copy){engine=raster(copy,m);return play(copy)}
   return play(canvas);
   function play(view){
     const ambience=AudioGarden.walk(m.indoor,m.trees);
     const cam={x:0,z:0,h:1.55,a:[.057,.24,.616,-.26,.241,.788,.235,.017][id],b:.016,w:0,H:0,f:0};
     let last=0,lastDraw=-100,elapsed=0,moved=0,look=null,joy=null,aim=null,going=false,stop=false,raf,done,dirty=true;
     const pressed=new Set(),group=new AbortController();
     const on=(el,event,fn)=>el.addEventListener(event,fn,{signal:group.signal});
     const markerY=[2.96,3.42,2.69,2.16,3.61,2.76,1.72,2.78][id];
     const preload=new Image();preload.src='art/p'+id+'0.webp';
     const size=()=>{
       const w=innerWidth,H=innerHeight,d=min(1.65,devicePixelRatio||1);
       cam.w=w;cam.H=H;cam.f=min(H*.813,w*.94);
       const scale=engine.soft?min(1,680/max(w,H)):min(d,1730/max(w,H));
       view.width=Math.round(w*scale);view.height=Math.round(H*scale);
       skyCanvas.width=overlay.width=Math.round(w*d);skyCanvas.height=overlay.height=Math.round(H*d);
       g.setTransform(d,0,0,d,0,0);dirty=true
     };
     function project(x,y,z){
       const dx=x-cam.x,dz=z-cam.z,u=dx*cos(cam.a)-dz*sin(cam.a),v=dz*cos(cam.a)+dx*sin(cam.a);
       const d=v*cos(cam.b)+(y-cam.h)*sin(cam.b);
       return [cam.w/2+cam.f*u/d,cam.H/2-cam.f*((y-cam.h)*cos(cam.b)-v*sin(cam.b))/d,d]
     }
     function draw(t){
       engine.draw(cam,t);
       const {x,z,w,H,f}=cam;g.clearRect(0,0,w,H);
       if(!m.indoor){
         const g=skyCanvas.getContext("2d");g.setTransform(skyCanvas.width/w,0,0,skyCanvas.height/H,0,0);g.clearRect(0,0,w,H);
         const [mx,my,d]=project(-7,12,39);
         if(d>0&&my<H*.41){
           g.fillStyle=m.early?'#fff5d8':'#fff2ca';g.beginPath();g.arc(mx,my,f*.041,0,T);g.fill()
         }
         if(!m.early)for(let j=0;j<110;j++){
           const u=(j*117.73+sin(j)*32)%w,v=H*(.018+(.21+.14*cos(j))*(j%11)/11);
           if(v>H*.287||abs(u-w/2)>w*.345)continue;
           g.fillStyle='rgba(255,244,211,'+(.55+.29*sin(j+t))+')';g.fillRect(u,v,j%2+1,j%2+1)
         }
       }
       for(let [xx,y,zz,k] of m.lights){
         let [u,v,d]=project(xx,y,zz);
         if(d<.6||d>16||u<0||u>w||v<0||v>H)continue;
         if(m.indoor&&y>3.2)continue;
         if(id===2&&zz>14&&z<11&&x<5.1||id===7&&zz>10&&z<7.5)continue;
         let r=min(123,k*f*.681/d);
         const p=g.createRadialGradient(u,v,0,u,v,r);p.addColorStop(0,'rgba(255,234,173,.54)');p.addColorStop(.33,'rgba(255,175,72,.199)');p.addColorStop(1,'rgba(255,191,92,0)');
         g.fillStyle=p;g.fillRect(u-r,v-r,r*2,r*2)
       }
       g.textAlign='center';g.textBaseline='middle';
       for(const [xx,y,zz,str,l,a,color] of m.names){
         const [u,v,d]=project(xx,y,zz);if(d<.42||d>19||u<0||u>w)continue;
         const side=(xx-x)*sin(a)+(zz-z)*cos(a);
         if(side<=0)continue;
         const width=f*l/d,flat=clamp(side/d,.18,1);
         if(v<80&&w<660)continue;
         if(flat<.59||side<.33||(id===3&&flat<.91))continue;
         if(m.indoor&&abs(xx)>6&&abs(x)<2&&z<7.5&&id===7)continue;
         if(m.early&&d>6.6)continue;
         if(id===2&&xx<-6&&x>-.7&&zz>4&&zz<12)continue;
         if(id===2&&xx<-6&&zz>=12&&z<10.8)continue;
         if(width<14)continue;
         g.save();g.translate(u,v);g.scale(flat,1);g.fillStyle=color;g.font='bold '+min(58,width/str.length)+'px serif';g.fillText(str,0,0,width);g.restore()
       }
       if(id===3){
         g.strokeStyle='rgba(179,213,238,.35)';g.lineWidth=.85;g.beginPath();
         for(let i=0;i<135;i++){
           const u=(i*175.729+t*28)%w,v=(i*109.53+t*(379+74*sin(i)))%H;
           g.moveTo(u,v);g.lineTo(u+1,v+9+8*cos(i))
         }
         g.stroke()
       }
       if(aim){
         const [px,py,d]=project(aim[0],.04,aim[1]);
         if(d>0){g.strokeStyle='#ffde91';g.lineWidth=1.5;g.beginPath();g.ellipse(px,py,min(45,cam.f*.291/d),min(19,cam.f*.12/d),0,0,T);g.stroke()}
       }
       const waypoint=nav.route(x,z),{px:gx,pz:gz,hit}=waypoint;
       const [u,v,d]=project(gx,hit?.729:markerY,gz);
       const range=waypoint.distance,a=atan2(gx-x,gz-z)-cam.a;
       const off=d<=0||u<34||u>w-34;
       const px=off?(sin(a)<0?32:w-32):u,py=off?H*.45:clamp(v,w<=660&&H>480?165:103,H*.73);
       g.save();g.translate(px,py+sin(2*t)*3);
       g.fillStyle='rgba(21,36,54,.63)';g.beginPath();g.arc(0,0,16,0,T);g.fill();
       g.shadowColor='#faaa30';g.shadowBlur=14;g.fillStyle='#ffe7ac';g.strokeStyle='#fff4d5';g.lineWidth=1.35;
       g.beginPath();g.arc(0,0,15+sin(t*2),0,T);g.stroke();
       g.beginPath();
       if(hit&&!off){g.moveTo(-7,-4);g.lineTo(0,3);g.lineTo(7,-4);g.lineTo(7,1);g.lineTo(0,8);g.lineTo(-7,1)}else if(off){let sign=sin(a)<0?-1:1;g.moveTo(7*sign,0);g.lineTo(-4*sign,-6);g.lineTo(-4*sign,6)}
       else{for(let i=0;i<8;i++){let r=i%2?3.25:10;g.lineTo(r*cos(i*PI/4),r*sin(i*PI/4))}}
       g.fill();g.shadowBlur=5;g.shadowColor='#08162c';g.font='bold 14px Georgia';g.fillStyle='#fff6db';g.strokeStyle="#13253b94";g.lineWidth=2.7;g.strokeText(range.toFixed(1)+" m",0,31);g.fillText(range.toFixed(1)+" m",0,31);g.restore()
     }
     function clear(){
       look=joy=aim=null;pressed.clear();stick.firstElementChild.style.transform=''
     }
     on(window,'blur',clear);on(window,'resize',()=>{if(!stop){size();draw(elapsed)}});
     on(window,'keydown',e=>{
       if(sheet.open||going)return;
       if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
         e.preventDefault();pressed.add(e.code);aim=null
       }
     });
     on(window,'keyup',e=>pressed.delete(e.code));
     function shift(e){
       let x=e.clientX-joy.u,y=e.clientY-joy.v,d=max(31,hypot(x,y));
       joy.x=x/d;joy.y=y/d;
       stick.firstElementChild.style.transform='translate('+31*joy.x+'px,'+31*joy.y+'px)'
     }
     on(stick,'pointerdown',e=>{
       if(joy||going)return;
       const r=stick.getBoundingClientRect();joy={i:e.pointerId,u:r.left+r.width/2,v:r.top+r.height/2};aim=null;
       stick.setPointerCapture(e.pointerId);shift(e)
     });
     on(stick,'pointermove',e=>{if(joy?.i===e.pointerId)shift(e)});
     on(stick,'lostpointercapture',e=>{if(joy?.i===e.pointerId){joy=null;stick.firstElementChild.style.transform=''}});
     on(view,'pointerdown',e=>{
       if(look||going)return;
       look={i:e.pointerId,x:e.clientX,y:e.clientY,a:cam.a,b:cam.b,drag:false};view.setPointerCapture(e.pointerId)
     });
     on(view,'pointermove',e=>{
       if(!look||look.i!==e.pointerId)return;
       const dx=e.clientX-look.x,dy=e.clientY-look.y;
       if(hypot(dx,dy)>4)look.drag=true;
       if(look.drag){
         cam.a=look.a+dx*2.36/min(850,cam.w);
         cam.b=clamp(look.b-dy*1.35/cam.H,-.76,.83);dirty=true
       }
     });
     on(view,'pointerup',e=>{
       if(!look||look.i!==e.pointerId)return;
       if(!look.drag&&!joy){
         const dx=(e.clientX-cam.w/2)/cam.f,dy=(cam.H/2-e.clientY)/cam.f;
         const forward=cos(cam.b)-dy*sin(cam.b),down=-sin(cam.b)-dy*cos(cam.b);
         const l=down>.055?min(12,cam.h/down):3.5;
         aim=[cam.x+l*(dx*cos(cam.a)+forward*sin(cam.a)),cam.z+l*(forward*cos(cam.a)-dx*sin(cam.a))]
       }
       look=null;dirty=true
     });
     on(view,'lostpointercapture',e=>{if(look?.i===e.pointerId)look=null});
     function tick(now){
       if(stop||!root.isConnected||going)return;
       const dt=clamp((now-last)*.001,0,.06);last=now;raf=requestAnimationFrame(tick);
       if(sheet.open||document.hidden){clear();return}
       if(!pref.reduced){
         elapsed+=dt;
         m.rig.advance(cam,elapsed,dt,nav.visible)
       }
       const key=k=>+pressed.has(k);
       const turn=key('ArrowRight')-key('ArrowLeft');
       cam.a+=turn*dt*1.79;
       let right=key('KeyD')-key('KeyA')+(joy?.x||0),forward=key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown')-(joy?.y||0);
       let vx=forward*sin(cam.a)+right*cos(cam.a),vz=forward*cos(cam.a)-right*sin(cam.a);
       if(aim){
         vx=aim[0]-cam.x;vz=aim[1]-cam.z;const r=hypot(vx,vz);
         if(r<.16){aim=null;vx=vz=0}else{vx/=r;vz/=r}
       }
       const len=max(1,hypot(vx,vz)),step=dt*3.02/len;
       const x=cam.x,z=cam.z;
       if(vx||vz)nav.move(cam,vx*step,vz*step);
       const delta=hypot(cam.x-x,cam.z-z);
       if(aim&&delta<.0001&&dt>0)aim=null;
       ambience.move(cam.x,cam.z,delta,dt,wind(elapsed));
       moved+=delta;
       if(moved>.8)root.classList.add('moving');
       cam.h=1.55+(pref.reduced?0:.022*sin(moved*5));
       if((!pref.reduced&&now-lastDraw>39)||dirty||turn||delta||elapsed<.16){
         draw(elapsed);dirty=false;lastDraw=now
       }
       if(hypot(cam.x-m.gx,cam.z-m.gz)<(id===3||id===6?1.86:1.96)){
         going=true;ambience.dispose();clear();root.classList.add('arrived');
         // Ease towards the lit subject, even when arriving sideways.
         const from=cam.a,pitch=cam.b,yaw=atan2(m.gx-cam.x,m.gz-cam.z)-from;
         const deltaYaw=atan2(sin(yaw),cos(yaw)),targetPitch=id===3?-.31:id===6?-.2:.048;
         function focus(ms){
           if(stop)return;
           const r=clamp((ms-now)/603,0,1),s=r*r*(3-2*r);
           cam.a=from+deltaYaw*s;cam.b=pitch+(targetPitch-pitch)*s;draw(id===3?elapsed+(ms-now)*.001:elapsed);
           if(r<1)raf=requestAnimationFrame(focus)
         }
         cancelAnimationFrame(raf);
         if(!pref.reduced)raf=requestAnimationFrame(focus);
         done=setTimeout(()=>{if(!stop&&page==='walk')story(0)},pref.reduced?30:990)
       }
     }
     size();draw(0);raf=requestAnimationFrame(tick);
     return {dispose(){stop=true;ambience.dispose();clearTimeout(done);cancelAnimationFrame(raf);group.abort();engine.dispose()}}
   }
 }
 return {enter}
})();
