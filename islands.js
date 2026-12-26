// Orthographic miniature renderer. Positions and normals are in world space,
// y points upward. A depth buffer resolves intersections and self-occlusion.
const Islands=(()=>{
 const {cos:C,sin:S,PI,abs,max,min,sqrt}=Math,T=2*PI;
 let verts,faces;
 function vertex(x,y,z,a,b,c,color){
   const i=verts.length/7;verts.push(x,y,z,a,b,c,color);return i
 }
 function quad(a,b,c,d){faces.push(a,b,c,c,d,a)}
 function block(x,y,z,w,h,d,col,twist=0){
   const dirs=[[1,0,0],[0,1,0],[0,0,1]],dims=[w/2,h/2,d/2],ca=C(twist),sa=S(twist);
   for(let k=0;k<3;k++)for(let side of [-1,1]){
     let n=verts.length/7;
     for(let j=0;j<4;j++){
       let p=[];p[k]=dims[k]*side;p[(k+1)%3]=j===1||j===2?dims[(k+1)%3]:-dims[(k+1)%3];p[(k+2)%3]=j>1?dims[(k+2)%3]:-dims[(k+2)%3];
       let [a,b,c]=dirs[k];vertex(x+p[0]*ca-p[1]*sa,y+p[1]*ca+p[0]*sa,z+p[2],(a*ca-b*sa)*side,(b*ca+a*sa)*side,c*side,col)
     }quad(n,n+1,n+2,n+3)
   }
 }
 function round(x,y,z,rx,ry,rz,col,n=12,angle=0){
   let h=Math.ceil(n/2),start=verts.length/7,ca=C(angle),sa=S(angle);
   for(let j=0;j<=h;j++){
     const b=PI*(j/h-.5);
     for(let i=0;i<n;i++){
       let u=C(i*T/n)*C(b),v=S(b),w=S(i*T/n)*C(b);
       let m=1/Math.hypot(u/rx,v/ry,w/rz);
       let l=vertex(x+u*rx*ca-v*ry*sa,y+u*rx*sa+v*ry*ca,z+w*rz,(u/rx*ca-v/ry*sa)*m,(v/ry*ca+u/rx*sa)*m,w/rz*m,col);
       if(j){let a=start+j*n+(i+1)%n;quad(l-n,l,a,a-n)}
     }
   }
 }
 // Tapered cylinders along y or z
 function cyl(x,y,z,r,r2,h,col,n=20,front=false){
   const v=(a,b,d,nx,ny,nz)=>front?vertex(x+a,y+d,z+b,nx,nz,ny,col):vertex(x+a,y+b,z+d,nx,ny,nz,col);
   const bottom=v(0,-h/2,0,0,-1,0),top=v(0,h/2,0,0,1,0),start=top+1;
   const sl=(r-r2)/h,f=1/sqrt(1+sl*sl);
   for(let i=0;i<n;i++){
     let a=C(T*i/n),b=S(T*i/n);
     v(a*r,-h/2,b*r,a*f,sl*f,b*f);v(a*r2,h/2,b*r2,a*f,sl*f,b*f);
     v(a*r,-h/2,b*r,0,-1,0);v(a*r2,h/2,b*r2,0,1,0);
     let k=start+i*4,p=start+(i+1)%n*4;quad(k,k+1,p+1,p);faces.push(bottom,k+2,p+2,top,k+3,p+3)
   }
 }
 const navy=0x23374e,teal=0x528b92,mint=0x9fcfcb,cream=0xffedce,brass=0xd29a62,gold=0xffcc78+0x1000000,black=0x192640,sky=0x92adce;
  // Radial profiles give the porcelain miniatures continuous silhouettes.
 function profile(rows,col,n=36){
   let base=verts.length/7;
   for(let j=0;j<rows.length;j++){
     let [y,r,d,x=0,z=0]=rows[j],a=rows[max(0,j-1)],b=rows[min(rows.length-1,j+1)];
     for(let i=0;i<n;i++){
       let u=C(i*T/n),v=S(i*T/n),nx=u*d,nz=v*r;
       let ny=-(((b[1]-a[1])*u+(b[3]||0)-(a[3]||0))*nx+((b[2]-a[2])*v+(b[4]||0)-(a[4]||0))*nz)/max(.0001,b[0]-a[0]);
       let m=1/(Math.hypot(nx,ny,nz)||1),k=vertex(x+u*r,y,z+v*d,nx*m,ny*m,nz*m,col);
       if(j){let q=base+j*n+(i+1)%n;quad(k-n,k,q,q-n)}
     }
   }
 }
 function sweep(path,r,c,n=7){
   let base=verts.length/7,normal=[0,0,1];
   const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{let d=Math.hypot(...a)||1;return a.map(v=>v/d)};
   path.forEach(([x,y,z],j)=>{
     let tangent=unit(path[min(j+1,path.length-1)].map((v,i)=>v-path[max(0,j-1)][i]));
     let right=cross(tangent,normal);if(Math.hypot(...right)<.001)right=cross(tangent,[0,1,0]);
     right=unit(right);normal=unit(cross(right,tangent));
     const u=j/(path.length-1),radius=typeof r==='number'?r:r(u),color=typeof c==='function'?c(u):c;
     for(let i=0;i<n;i++){
       const [a,b,d]=normal.map((v,k)=>v*C(i*T/n)+right[k]*S(i*T/n));
       let k=vertex(x+a*radius,y+b*radius,z+d*radius,a,b,d,color);
       if(j){let q=base+j*n+(i+1)%n;faces.push(k-n,k,q,k-n,q,q-n)}
     }
   })
 }
 const arc=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
 function loop(x,y,z,r,c,w=.016,flat=false){
   sweep(arc(40,u=>flat?[x+r*C(u*T),y,z+r*S(u*T)]:[x+r*C(u*T),y+r*S(u*T),z]),w,c)
 }
 function land(id){
   const wet=id==='rain';
   profile([[-.47,.01,.01],[-.45,.77,.77],[-.39,1.08,1.08],[-.26,1.3,1.3],[-.14,1.38,1.38],[-.055,1.36,1.36],[-.01,1.27,1.27],[0,.01,.01]],0x38586c,60);
   loop(0,-.11,0,1.37,brass,.025,true);
   cyl(0,-.015,0,1.31,1.275,.05,wet?0x68aeb7:0x749e97,64);
   loop(0,.016,0,1.19,cream,.009,true);
   round(0,.02,0,1.01,.006,.59,wet?0x568895:0x40616a,28);
   if(!wet)for(let s of [-1,1])for(let j=0;j<5;j++){
     let x=s*(.79+j*.089),h=.21+.13*S(j*2);
     round(x,h*.55,-.45+.05*j,.054,h*.77,.063,[teal,mint,0x608e79][j%3],10,s*(.65-.32*j))
   }
   if(id==='cat'||id==='owl')animal(id==='owl');
   if(wet)umbrella();
   if(id==='train')locomotive();
   if(id==='clock')alarm();
   if(id==='hum')guard()
 }
 // Lay markings on the fur, following the slope and curvature of each profile.
 function mark(rows,points,radius,color){
   function surface(y,angle){
     let i=1;while(i<rows.length-1&&rows[i][0]<y)i++;
     const a=rows[i-1],b=rows[i],t=(y-a[0])/(b[0]-a[0]);
     const at=k=>(a[k]||0)*(1-t)+(b[k]||0)*t;
     const x=S(angle),z=C(angle),r=at(1),d=at(2);
     const nx=d*x,nz=r*z,ny=-((x*(b[1]-a[1])+(b[3]||0)-(a[3]||0))*nx+(z*(b[2]-a[2])+(b[4]||0)-(a[4]||0))*nz)/(b[0]-a[0]);
     const length=Math.hypot(nx,ny,nz);
     return [at(3)+r*x,y,at(4)+d*z,nx/length,ny/length,nz/length,Math.hypot(r*z,d*x)]
   }
   points.forEach(([y,a],j)=>{
     const prev=points[max(j-1,0)],next=points[min(j+1,points.length-1)];
     const scale=surface(y,a)[6];
     const dy=next[0]-prev[0],da=scale*(next[1]-prev[1]),length=Math.hypot(dy,da)||1;
     const width=radius*(.08+.92*S(PI*j/(points.length-1))**.61);
     for(let i=-2;i<=2;i++){
       const offset=i*width/2;
       const [px,py,pz,u,v,w]=surface(y+da*offset/length,a-dy*offset/(scale*length));
       const h=.007+.006*(1-i*i/4);
       const k=vertex(px+h*u,py+h*v,pz+h*w,u,v,w,color);
       if(i>-2&&j)quad(k-6,k-5,k,k-1)
     }
   })
 }
 function animal(owl){
   if(owl)perchedOwl();else tabby()
 }
 function tabby(){
   const fur=0xf1a157,russet=0xb7572c,pink=0xf58678,ink=0x3b2631;
   const body=[[.036,.02,.02,0,-.19],[.06,.44,.44,0,-.21],[.19,.56,.559,0,-.20],[.4,.56,.539,0,-.19],[.66,.479,.488,0,-.135],[.86,.407,.429,0,-.055],[1.08,.394,.376],[1.21,.35,.33],[1.26,.01,.01]];
   profile(body,fur,40);
   for(let k=0;k<3;k++)mark(body,arc(22,u=>[.51+k*.183+.094*S(PI*u),PI+(u-.5)*(3.02-.28*k)]),.05,russet);
   round(0,.704,.266,.307,.455,.218,cream,24);
   const head=[[1.035,.015,.015,0,.133],[1.065,.25,.257,0,.133],[1.13,.433,.385,0,.125],[1.24,.579,.481,0,.114],[1.39,.65,.531,0,.098],[1.54,.639,.537,0,.071],[1.68,.591,.502,0,.06],[1.803,.482,.425,0,.054],[1.897,.32,.307,0,.047],[1.949,.148,.146,0,.043],[1.963,.004,.004,0,.043]];
   profile(head,fur,44);
   for(let j=-1;j<=1;j++)mark(head,arc(18,u=>[1.626+.062*abs(j)+(.315-.062*abs(j))*u,j*(.31+.45*u)]),.052,russet);
   for(let k=-1;k<=1;k++)mark(head,arc(35,u=>[1.41+.168*k+.10*S(u*PI),PI+(u-.5)*(2.43-k*.26)]),.044,russet);
   for(let s of [-1,1]){
     // Folded haunches, forelegs and separate cream toes.
     round(.433*s,.32,-.207,.201,.302,.34,fur,22,-s*.22);
     round(.444*s,.114,.052,.159,.099,.221,cream,18);
     round(.222*s,.475,.314,.139,.412,.156,fur,20,-s*.105);
     round(.25*s,.134,.421,.167,.115,.2,cream,20);
     for(let j of [-1,0,1])round(s*.25+j*.084,.107,.545-abs(j)*.018,.069,.077,.092,cream,12);
     const ear=[[1.54,.231,.213,.379*s,.053],[1.775,.216,.18,.414*s,.049],[1.94,.144,.12,.487*s,.032],[2.137,.044,.046,.565*s,.01],[2.157,.003,.003,.57*s,.01]];
     profile(ear,fur,26);
     profile([[1.753,.14,.048,.461*s,.152],[1.84,.125,.053,.474*s,.155],[2.065,.023,.021,.551*s,.074],[2.09,.003,.003,.55*s,.067]],pink,18);
     for(let k=0;k<2;k++)mark(head,arc(14,u=>[1.33+.149*k+.104*u,s*(.81+.85*u)]),.039,russet);
     // Eyelids and cheeks curve with the face.
     mark(head,arc(18,u=>[1.511-.054*S(u*PI)+.017*u,s*(.222+.39*u)]),.03,ink);
     round(.367*s,1.389,.532,.081,.036,.031,pink,16,-s*.1);
     round(s*.108,1.292,.562,.157,.119,.087,cream,22);
     sweep(arc(12,u=>[s*.121*u,1.298-.041*S(PI*u),.634+.018*S(u*1.75)]),.011,ink);
     for(let j of [-1,1])sweep(arc(9,u=>[s*(.21+.54*u),1.292+j*(.026+.071*u)-.028*u*u,.603-.096*u]),u=>.014-.011*u,cream,6)
   }
   profile([[1.29,.004,.006,0,.64],[1.345,.073,.046,0,.642],[1.373,.054,.03,0,.635],[1.378,.002,.002,0,.635]],ink,16);
 }
 function tail(t){
   // Local +Z is the muzzle direction. Leave the sacrum along -Z before curling.
   const path=arc(48,u=>{
     let a=PI*u/2,tip=u*u*u;
     return [-.39*S(a)**2+.16*tip*S(1.48*t),.326-.164*S(PI*u)+.502*tip,
       -.616-.59*S(a)+.185*tip+.05*tip*C(1.48*t)]
   });
   const tip=path.at(-1);
   sweep(path,u=>.121-.034*u,u=>u>.87?cream:u>.7&&u<.8||u>.45&&u<.56||u>.21&&u<.32?0xb7572c:0xf1a157,16);
   round(...tip,.088,.088,.088,cream,16)
 }
 function perchedOwl(){
   const bark=0x865340,umber=0x67403a,cocoa=0xa76647,amber=0xf6ae4a,mask=0xffdda3;
   sweep(arc(22,u=>[2.22*u-1.12,.303+.047*C(5*u),.028-.1*u]),u=>.131-.048*u,bark,14);
   sweep([[-.79,.01,-.12],[-.71,.32,.015],[-.886,.58,.02],[-1.064,.711,-.02]],u=>.118-.094*u,bark,12);
   for(let s of [-1,1]){
     round(1.106*s,.329-.027*s,-.019-.05*s,.018,.105-.023*s,.104-.024*s,brass,16);
     round(1.116*s,.329-.027*s,-.019-.05*s,.015,.065-.015*s,.065-.016*s,bark,16);
     for(let k=0;k<2;k++)round(s*(.966+.103*k),.419+.148*k-.086*s,0,.075,.164,.061,k?mint:teal,14,-.77*s);
     sweep([[.81*s,.276,-.02],[.943*s,.47-.067*s,-.01],[1.11*s,.624-.095*s,0]],u=>.04-.031*u,bark);
     for(let k=-1;k<=1;k++){
       let x=.224*s+k*.078;
       sweep(arc(10,u=>[x,.378+.022*C(x*2.3+2.5)+.078*C(u*2.52),-.072+.189*S(u*1.87)]),u=>.049-.014*u,amber,10);
       round(x,.306,.109,.032,.04,.034,amber,10)
     }
   }
   for(let j=-1;j<=1;j++)sweep(arc(14,u=>[j*(.092+.079*u),.732-.519*u,-.26-.475*u]),u=>.126*S(PI*u)**.42,umber,12);
   const bib=[[.402,.01,.01,0,.22],[.456,.26,.134,0,.278],[.592,.39,.215,0,.314],[.83,.451,.257,0,.338],[1.072,.403,.24,0,.336],[1.23,.22,.15,0,.321],[1.26,.01,.01,0,.314]];
   profile([[.38,.11,.09],[.455,.39,.308],[.63,.547,.443],[.912,.625,.528],[1.207,.61,.518],[1.486,.463,.387],[1.58,.02,.02]],cocoa,36);
   profile(bib,cream,32);
   for(let k=0;k<3;k++)for(let j=-1;j<=1;j++){
     if(k===2&&j===0)continue;
     mark(bib,arc(10,u=>[1.026-.154*k-.061*S(PI*u)+abs(j)*.034,.51*j+.353*(u-.5)]),.026,0xc77a46)
   }
   const crown=[[1.025,.008,.008,0,.044],[1.084,.418,.392,0,.039],[1.227,.629,.51,0,.044],[1.412,.718,.573,0,.04],[1.644,.69,.556,0,.025],[1.831,.558,.483],[1.963,.342,.338],[2.02,.144,.152],[2.033,.008,.008]];
   profile(crown,cocoa,40);
   for(let s of [-1,1]){
     // Shingled flight feathers tuck towards the tail.
     for(let j=0;j<4;j++){
       const x=.517+.104*S(j*.84);
       sweep(arc(18,u=>[s*(x+.057*S(u*PI)-.156*u*u),1.277-.728*u-.036*j,.248-.149*j-.485*u*u]),u=>.145*S(PI*u)**.46,j%2?umber:0x815044,14)
     }
     round(s*.562,1.029,-.015,.206,.302,.37,0x8f533c,22,-s*.22);
     for(let j=0;j<3;j++)round(s*(.74-.051*(j-1)**2),1.008-.033*j,.139-.162*j,.04,.067,.04,brass,10,-.14*s);
     profile([[1.58,.245,.217,s*.424,.02],[1.828,.185,.154,s*.506,.016],[1.989,.104,.091,s*.599,-.017],[2.137,.008,.01,s*.671,-.049]],umber,22);
     for(let k=0;k<3;k++)mark(crown,arc(12,u=>[1.723+.137*u-.202*k,s*(1.68+u*.574+.21*k)]),.037,umber);
     round(s*.297,1.499,.457,.381,.39,.189,umber,28,-.14*s);
     round(s*.291,1.49,.493,.361,.359,.198,mask,28);
     round(s*.282,1.464,.555,.321,.314,.158,cream,26);
     round(s*.276,1.506,.682,.21,.217,.063,umber,26);
     round(s*.276,1.506,.712,.187,.195,.057,amber,26);
     round(s*.261,1.51,.744,.134,.15,.054,black,24);
     round(s*.261-.045,1.564,.783,.043,.045,.019,0x1fff7db,14);
     round(s*.261+.05,1.467,.785,.019,.02,.012,gold,10);
     sweep(arc(18,u=>[s*(.041+.547*u),1.715+.113*S(u*PI)+.047*u,.558-.218*u**3]),u=>.052*S(PI*u)**.5,mask,10)
   }
   for(let j=-1;j<=1;j++)mark(crown,arc(10,u=>[1.826+.135*u,j*(.32+.116*u)]),.03,brass);
   profile([[1.184,.004,.005,0,.732],[1.302,.083,.086,0,.692],[1.391,.106,.11,0,.667],[1.433,.034,.043,0,.665],[1.437,.005,.006,0,.662]],amber,16)
 }

 function umbrella(){
   const top=1.89;
   for(let j=0;j<10;j++){
     const base=verts.length/7;
     for(let l=0;l<=10;l++)for(let i=0;i<=7;i++){
       let a=T*(i/7+j)/10,b=l*1.348/10,s=S(b),c=C(b);
       let k=vertex(s*C(a)*1.085,top-.84*(1-c)+.118*S(i*PI/7)*s**6,s*S(a)*1.085,s*C(a),c,s*S(a),j%2?0xe69a71:0xffd496);
       if(l&&i)quad(k-9,k-8,k,k-1)
     }
     let a=j*T/10;
     sweep(arc(10,u=>[1.09*S(1.348*u)*C(a),top-.84*(1-C(1.348*u)),1.09*S(1.348*u)*S(a)]),.012,cream);
   }
   cyl(0,1.21,0,.036,.031,1.58,brass);round(0,2,0,.047,.047,.047,brass);
   sweep([[0,.63,0],[0,.35,0],...arc(16,u=>[.18-.18*C(u*PI),.3-.18*S(u*PI),0]),[.36,.36,0]],.058,0x754337)
 }
 function alarm(){
   for(let s of [-1,1]){
     block(.49*s,.22,0,.13,.445,.21,brass,s*.53);
     block(.54*s,1.7,0,.085,.4,.11,brass,-s*.59);
     round(.635*s,1.841,0,.391,.246,.33,brass,24,-s*.57);
     round(.789*s,2.065,0,.054,.067,.05,cream)
   }
   sweep(arc(21,u=>[.46*C(u*PI),1.656+.51*S(u*PI),-.11]),.035,brass);
   cyl(0,1,0,.833,.85,.525,0x417681,56,true);
   cyl(0,1,.278,.79,.79,.042,cream,48,true);
   loop(0,1,.29,.824,brass,.044);
   for(let i=0;i<60;i++){
     const a=i*T/60,l=i%5?.051:.129;
     block(.677*S(a),1+.677*C(a),.31,i%5?.011:.043,l,.018,i%5?brass:navy,-a)
   }
 }
 function guard(){
   round(0,.129,0,.77,.11,.58,teal,24);
   cyl(0,.72,-.23,.155,.085,1.1,brass);
   cyl(0,1.258,-.35,.284,.38,.58,teal,28,true);
   const y=1.258;
   for(let z of [-.115,.23])loop(0,y,z,.914,brass,.03);
   for(let j=0;j<20;j++){
     let a=j*T/20;
     sweep(arc(9,u=>[.917*u*C(a),y+.917*u*S(a),.236+.178*C(PI*.5*u)]),.012,cream,5)
   }
   for(let r of [.36,.665])loop(0,y,.236+.178*C(PI*.5*r/.917),r,brass,.014);
   cyl(0,y,.37,.19,.176,.168,teal,24,true);loop(0,y,.45,.15,brass)
 }
 function locomotive(){
   const red=0xb35442,engine=0x487c76;
   for(let i=-4;i<=4;i++)block(i*.304,.05,0,.112,.062,1.045,0x835f4d);
   for(let j of [-1,1])block(0,.11,j*.358,2.68,.087,.1,brass);
   block(0,.56,0,2.327,.159,.72,red);
   block(-.64,1,0,.83,.832,.717,engine);
   for(let s of [-1,1]){
     block(-.637,1.254,s*.36,.553,.427,.056,brass);
     block(-.637,1.24,s*.393,.476,.341,.018,gold);
     block(-.637,1.24,s*.408,.046,.358,.032,navy);
     for(let x of [-.71,-.03,.67]){
       const r=x===.67?.224:.31,y=.128+r;
       cyl(x,y,.4*s,r,r,.137,black,28,true);
       loop(x,y,.482*s,r*.783,brass,.022);
       for(let i=0;i<5;i++)block(x,y,.482*s,.034,1.57*r,.027,red,i*PI/5);
       cyl(x,y,.507*s,.083,.083,.056,cream,16,true)
     }
     block(-.063,.382,s*.536,1.445,.065,.042,brass,-.051)
   }
   const rotate=(f,x,y,z)=>{
     let j=verts.length;f();
     for(;j<verts.length;j+=7){
       let [u,v,w,a,b,c]=verts.slice(j,j+6);
       verts[j]=x+w;verts[j+1]=y+v;verts[j+2]=z-u;
       verts[j+3]=c;verts[j+4]=b;verts[j+5]=-a
     }
   };
   rotate(()=>{cyl(0,0,0,.347,.347,1.33,engine,38,true);
    for(let z of [-.444,.059,.59])loop(0,0,z,.354,brass,.026);
    cyl(0,0,.692,.35,.294,.085,navy,30,true);
    cyl(0,0,.755,.138,.119,.056,gold,24,true)},.376,.927,0);
   for(let i=-7;i<=7;i++)block(-.64,1.58-.0026*i*i,i*.066,1.041,.068,.078,navy);
   cyl(.749,1.398,0,.119,.15,.393,navy);
   cyl(.749,1.61,0,.213,.206,.076,brass);
   round(.112,1.29,0,.131,.166,.131,brass,20)
 }
 function object(id,t){
   if(id==='clock'){
     for(let [r,a,z,w,c] of [[.425,4.97,.329,.069,navy],[.555,.76+t*.043,.354,.041,navy],[.615,Math.floor(t)*PI/30,.374,.019,0xcf5942]])block(S(a)*r*.5,1+C(a)*r*.5,z,w,r,.022,c,-a);
     cyl(0,1,.39,.063,.063,.04,brass,16,true)
   }
   if(id==='cat')tail(t);
   if(id==='owl'){
     for(let i=0;i<5;i++)round(.92*C(i*5),.91+.53*S(i*3+t),.4*S(i*7),.023,.023,.023,gold,7)
   }
   if(id==='rain'){
     for(let j=0;j<14;j++){
       let x=1.081*C(j*2.27),z=1.081*S(j*2.27),f=(j*.61+t*.67)%1;
       if(f<.86)round(x,1.229-f*1.348,z,.023,.068,.023,0x1b6faff,8);
       else loop(x,.034,z,.02+(f-.86)*1.25,0x1b6faff,.009,true)
     }
   }
   if(id==='hum'){
     for(let i=0;i<4;i++){
       let a=i*PI/2+t*1.28;
       round(.448*C(a),1.258+.448*S(a),.074,.395,.215,.042,mint,24,a+.36)
     }
   }
   if(id==='train'){
     for(let j=0;j<3;j++){
       let f=(t*.355+j/3)%1;
       sweep(arc(12,u=>[.75-.66*f+.073*S(u*5+t),1.642+.647*f+.1*u,.09*C(u*3)]),u=>.027*S(PI*u)*S(PI*f),cream,5)
     }
   }
 }
 // Raster stage
function renderer(canvas,id,big){
   const size=big?min(968,Math.round(innerHeight*1.25)):min(512,Math.round(innerWidth*.58)),ctx=canvas.getContext('2d');
   canvas.width=canvas.height=size;
   let bg=ctx.createImageData(size,size),pixels=new Uint32Array(bg.data.buffer),depth=new Float32Array(size*size);
   verts=[];faces=[];land(id);
   const base=verts,tri=faces,vc=base.length,fc=tri.length;
   const p=new Float32Array(150000);
   return function draw(yaw,angle,t,progress,charge){
     verts=base;faces=tri;verts.length=vc;faces.length=fc;
     let anchors=[];object(id,t,progress,charge,anchors);
     let a=C(yaw),b=S(yaw),c=C(angle),d=S(angle),scale=size/3.93;
     const project=([x,y,z])=>[size*.5+scale*(x*a+z*b),size*.642+scale*((z*a-x*b)*d-y*c)];
     pixels.fill(0);depth.fill(-10);
     for(let i=0,k=0;i<verts.length;i+=7,k+=4){
       let x=verts[i],y=verts[i+1],z=verts[i+2],u=verts[i+3],v=verts[i+4],w=verts[i+5],l=z*a-x*b;
       p[k]=size*.5+scale*(x*a+z*b);p[k+1]=size*.642+scale*(l*d-y*c);p[k+2]=l*c+y*d;
       const dot=-(u*a+w*b)*.48+v*.78+(w*a-u*b)*.40;
       p[k+3]=verts[i+6]>0xffffff?1.15:.65+.48*dot+.11*max(0,-dot)+.06*v
     }
     for(let i=0;i<faces.length;i+=3){
       let A=faces[i]*4,B=faces[i+1]*4,D=faces[i+2]*4;
       const x=p[A],y=p[A+1],x1=p[B],y1=p[B+1],x2=p[D],y2=p[D+1];
       const dx=x1-x,dy=y1-y,ex=x2-x,ey=y2-y,area=dx*ey-dy*ex;
       if(abs(area)<.001)continue;
       let left=max(0,Math.ceil(min(x,x1,x2))),right=min(size-1,Math.floor(max(x,x1,x2))),
       top=max(0,Math.ceil(min(y,y1,y2))),bottom=min(size-1,Math.floor(max(y,y1,y2)));
       let col=verts[faces[i]*7+6],red=col>>16&255,green=col>>8&255,blue=col&255;
       const f=ey/area,g=-dy/area;
       for(let j=top;j<=bottom;j++){
         let u=(left-x)*f-(j-y)*ex/area,v=(left-x)*g+(j-y)*dx/area;
         for(let n=left,k=j*size+n;n<=right;n++,k++,u+=f,v+=g){
           let q=1-u-v;if(u<-.00001||v<-.00001||q<-.00001)continue;
           let z=q*p[A+2]+u*p[B+2]+v*p[D+2];if(z<depth[k])continue;
           depth[k]=z;let l=q*p[A+3]+u*p[B+3]+v*p[D+3];
           pixels[k]=0xff000000|min(255,blue*l+13)<<16|min(255,green*l+5)<<8|min(255,red*l);
         }
       }
     }
     ctx.putImageData(bg,0,0);
     return anchors.map(point=>project(point).map(x=>x*100/size))
   }
 }
 function mount(el,id,big=false){
   const canvas=el.querySelector('canvas'),draw=renderer(canvas,id,big);
   let spin=big?-.16:id==='train'?-.39:-.21,pitch=.32,down=null,last=-100,move=false,dirty=true,freeze=false;
   const field=big?el:canvas,markers=el.querySelectorAll('.target');
   function render(ms){
     if(!el.isConnected)return;
     let t=pref.reduced?0:ms*.001,model=big?game:null;
     if(!document.hidden&&!sheet.open&&(dirty||(!pref.reduced&&ms-last>(big?50:82)))){
       let points=draw(spin+(down||freeze?0:.10*S(t*.55)),pitch,t,model?.count||0,model?.charge||0);
       if(big&&id==="rain"){const p=points.pop(),pool=el.querySelector(".landing");pool.style.left=p[0]+"%";pool.style.top=p[1]+"%"}
       markers.forEach((b,i)=>{
         let [x,y]=points[i];
         if(id==='train'){y-=1}
         if(id==='cat'){y+=i%2?-6:3}
         b.style.left=x+'%';b.style.top=y+'%';
       });
       last=ms;dirty=false
     }
     requestAnimationFrame(render)
   }
   field.addEventListener('pointerdown',e=>{
     if(e.target.closest('.target'))return;
     down=[e.clientX,e.clientY,spin,pitch];move=false;
     field.setPointerCapture(e.pointerId)
   });
   field.addEventListener('pointermove',e=>{
     if(!down)return;
     let dx=e.clientX-down[0],dy=e.clientY-down[1];
     if(Math.hypot(dx,dy)<5&&!move)return;
     move=true;freeze=true;spin=down[2]+dx*.013;pitch=min(.72,max(.10,down[3]+dy*.005));dirty=true
   });
   field.addEventListener('lostpointercapture',()=>{down=null});
   field.addEventListener('click',e=>{if(move&&!e.target.closest('.target')){e.preventDefault();e.stopPropagation();move=false}},true);
   render(0);
   return {reset(){spin=-.16;pitch=.32;dirty=true;freeze=false},redraw(){dirty=true}}
 }
 return {mount};
})();
