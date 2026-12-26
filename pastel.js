// Reusable dry pastel drawings. Pigment and scuffs are baked in local
// coordinates so the marks travel with the carriage, including on a bend.
const PastelTrain=(()=>{
 const cache=new Map(),tau=Math.PI*2,{sin,cos}=Math;
 function sheet(key,w,h,draw){
   if(cache.has(key))return cache.get(key);
   let seed=501;for(let i=0;i<key.length;i++)seed=(Math.imul(seed,33)+key.charCodeAt(i))>>>0;
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   const c=document.createElement('canvas'),metal=key.startsWith('body'),res=metal?3:4;
   c.width=w*res;c.height=h*res;
   const b=c.getContext('2d');b.scale(res,res);b.translate(w/2,h/2);
   b.lineCap=b.lineJoin='round';
   const ink='#232436',ivory='#ffe5a6',rust='#bf593f';
   function stroke(color,l,...p){
     b.strokeStyle=color;b.lineWidth=l;b.beginPath();b.moveTo(p[0],p[1]);
     for(let i=2;i<p.length;i+=2)b.lineTo(p[i],p[i+1]);b.stroke()
   }
   function fill(path,color,outline){
     b.fillStyle=color;b.fill(path);
     if(!outline)return;
     for(let j=0;j<3;j++){
       b.save();b.translate((rand()-.5)*1.42,(rand()-.5)*1.33);
       b.lineWidth=outline*(j?.42:1);b.globalAlpha=j?.59:.76;b.strokeStyle=ink;b.stroke(path);b.restore()
     }
   }
   function box(x,y,w,h,r,color,l=0){const p=new Path2D();p.roundRect(x,y,w,h,r);fill(p,color,l)}
   function poly(color,...pts){const p=new Path2D();for(let i=0;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1]);p.closePath();fill(p,color,0)}
   function oval(x,y,rx,ry,color,l=0,a=0){const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,tau);fill(p,color,l)}
   draw({stroke,box,poly,oval,b,ink,ivory,rust,rand});
   b.globalCompositeOperation='source-atop';
   // Keep the enamel calm. Follow the length of the train with a dry pencil.
   const painting=key.endsWith('home')||key.endsWith('old');
   const count=metal?376:painting?640:476;
   for(let i=0;i<count;i++){
     const x=(rand()-.54)*w,y=(rand()-.5)*h,len=metal?10+rand()*53:2+rand()*12;
     const a=metal?-.039+rand()*.063:-.8+rand()*.46;
     b.globalAlpha=rand()*(metal?.071:painting?.285:.189);
     stroke(i%3?'#ffecc4':'#18152c',.24+rand()*.94,x,y,x+.5*len*cos(a),y+.5*len*sin(a)+rand()*.384,x+len*cos(a),y+len*sin(a))
   }
   const im=b.getImageData(0,0,c.width,c.height),d=im.data;
   for(let i=0;i<d.length;i+=4)if(d[i+3]){
     let r=rand(),l=(r-.5)*(metal?19:painting?78:46)+(r>.957?(metal?6:39):r<.021?-14:0);
     for(let k=0;k<3;k++)d[i+k]+=l;
   }
   b.putImageData(im,0,0);cache.set(key,c);return c
 }
 function coach(vintage,lead){
   return sheet('body'+vintage+lead,496,178,({box,poly,oval,stroke,ink,rust,ivory,rand})=>{
     const side=vintage?'#417460':'#68a19e',trim=vintage?'#e2b453':rust;
     box(-217,42,425,17,5,ink,3);
     for(let i=-2;i<=2;i++)box(i*74-19,51,38,10,2,'#525367',2);
     box(-235,-73,470,125,19,side,3);
     poly('#30535a',-232,-58,-223,-76,-197,-83,196,-83,224,-69,233,-48);
     box(-230,-76,456,21,8,vintage?'#739176':'#b4c7ae',2);
     for(let j=0;j<5;j++){
       box(-179+j*79,-82,47,9,3,'#53767b',2);
       stroke('#dbcca0',2,-176+j*79,-81,-139+j*79,-81)
     }
     box(-237,-55,474,93,10,vintage?'#28504b':'#244763',2.3);
     box(-236,31,471,16,5,side,1);
     stroke(trim,7,-232,38,-61,37,142,39,227,38);
     stroke(ivory,1.8,-229,34,-75,33,156,35,229,34);
     stroke('#172538',4,-226,49,223,49);
     stroke('#fff2c2',2,-219,-73,205,-72);
     stroke('#e8c78b',2,-228,-56,218,-57);
     for(let i=0;i<28;i++){
       let x=rand()*418-217;
       stroke(i%3?'#fff5b438':'#152e4621',1+rand()*.75,x,-59,x+8+rand()*16,-71)
     }
     for(let i=-1;i<=1;i+=2){
       let x=i*207;
       box(x-17,-52,34,92,5,'#446b71',2);
       box(x-12,-45,24,40,4,ink,1);
       box(x-9,-43,18,32,3,i===1&&lead?'#fed692':'#83b2bd');
       stroke('#e5d7a3',2,x-10,5,x-10,13);
       for(let k=0;k<3;k++)stroke('#293b50',1.5,x-9,19+k*3,x+9,19+k*3);
       if(vintage){box(i*151-24,-49,48,73,3,'#306056',1);for(let j=0;j<8;j++)stroke('#193b3a',2,i*151-14,-32+5*j,i*151+14,-32+5*j)}
     }
     if(lead){oval(230,16,9,11,ink);oval(231,15,6,7,ivory)}
   })
 }
// Draw at pane scale using broken, multicolour strokes. The shapes below
// are paths of the crayon itself, with paper left showing between passes.
function sketch(b,rand,kind,old){
 const tau=Math.PI*2,{sin,cos}=Math,cream='#fff0be',gold='#f7b954',dark='#1a2846',brick='#bd5037';
 function chalk(col,w,...pts){
   b.save();
   for(let n=0;n<5;n++){
     const r=n?w*.34:w*.12;
     b.beginPath();
     b.globalAlpha=n?.58:.78;
     b.strokeStyle=col;b.lineWidth=n?w*(.1+rand()*.23):.712*w;
     const ox=(rand()-.5)*r*2,oy=(rand()-.5)*r*2;
     for(let j=0;j<pts.length;j+=2)b.lineTo(pts[j]+ox+(rand()-.5)*.37,pts[j+1]+oy+(rand()-.5)*.37);
     b.stroke()
   }
   b.restore()
 }
 function scribble(palette,x,y,w,h,tilt=.3,brush=1.96){
   for(let i=0;i<h+.5;i+=brush*.61){
     const l=x+rand()*1.35,r=x+w-rand()*1.35;
     const col=palette[Math.floor(rand()*palette.length)];
     for(let a=l;a<r;){
       const z=Math.min(r,a+5+rand()*14),v=y+i+rand()*.63;
       chalk(col,brush,a,v+tilt,(a+z)/2,v-.12,z,v-tilt);
       if(z>=r)break;
       a=z-.08
     }
   }
 }
 function circle(x,y,r,col){
   for(let j=0;j<r;j+=.82){
     let offset=rand()*tau;
     const pts=[];
     for(let i=0;i<=17;i++){
       const a=offset+i*tau/17,f=j+rand()*.58;
       pts.push(x+cos(a)*f,y+sin(a)*f)
     }
     chalk(col,1.31,...pts)
   }
 }
 function pine(x,y,h,c){
   chalk(c,1.4,x,y,x+.31,y-h);
   for(let j=2;j<h;j+=1.43){
     const a=x+.23*sin(j),z=y-h+j;
     chalk(c,1,a-j*.321,z+1,a,z-1.39,a+j*.28,z+.8)
   }
 }
 function cottage(x,y,l){
   b.save();b.translate(x,y);b.scale(l,l);
   scribble(['#ec9459','#cf7847','#ffbe69'],-6,-6,12,7);
   chalk(dark,1.6,-6,-5,-6,1,6,1,6,-5);
   for(let k=0;k<3;k++)chalk(k===1?brick:dark,1.9,-8,-5-k,-1,-10-k,8,-5-k);
   chalk('#673548',1.8,3,-9,3,-14);
   chalk(cream,1.8,-3,-4,-3,-2);chalk(dark,2.2,2,0,2,-4);
   b.restore()
 }
 const dusk=kind===2;
 scribble(dusk?['#1c335e','#203967','#32447c','#172958']:old?['#e2a969','#f1bd79','#ffc884']:['#5586a0','#75a4a6','#608eaa'],-53,-36,107,73,1,3);
 if(kind===0||dusk){
   if(!dusk)scribble(['#fac376','#ffdb89','#f8b069'],-51,-14,104,16,.79,2.4);
   const mx=dusk?21:-24;
   circle(mx,-17,dusk?9:5.83,dusk?cream:'#ffda81');
   for(let j=0;j<24;j++){
     const x=rand()*97-48,y=-rand()*28-5;
     if(dusk){
       chalk(cream,.86,x-.72,y,x+.72,y);if(j%3===0)chalk(cream,.85,x,y-1.43,x,y+1.37)
     }else chalk('#ffdfaa',.72,x,y,x+rand()*8,y-.23)
   }
   for(let k=0;k<3;k++){
     const colors=(old?[['#bb684b','#aa6555'],['#744d50','#895154'],['#453648','#543e4b']]:[['#45648b','#4d7097'],['#2a536f','#284e67'],['#1e3b59','#123548']])[k];
     const peak=x=>-6+k*8+5.52*sin(.11*x+1.71*k)+2.26*sin(.227*x+k)+1.2*cos(.46*x);
     for(let x=-56;x<53;x+=1.01){
       let y=peak(x);chalk(colors[x%3<1?0:1],1.91,x,y+rand(),x-2.11,y+5,x-5,Math.min(34,y+19+rand()*6))
     }
     for(let x=-51;x<=51;x+=2.18)chalk(k===0?cream:'#86a4a4',.51,x,peak(x),x+2.3,peak(x+2.3))
   }
   for(let j=0;j<22;j++){
     let width=1+j*.31,x=4+sin(j*.33)*j*.47;
     chalk(j%4?dusk?'#568fbc':'#75b9bd':cream,1.41,x-width,12+j,x+width,12+j-.4)
   }
   for(let j=0;j<46;j++){
     const x=rand()*108-54;if(Math.abs(x)>13)chalk(old?'#432f41':'#172b43',1.2,x,27+rand()*9,x-4,36)
   }
   cottage(-22,17,1.12);cottage(28,22,.87);
   for(let x of [-46,-40,-34,-11,16,37,43,48])pine(x,19+rand()*9,9+rand()*13,dark);
   for(let j=0;j<11;j++)chalk(cream,.57,rand()*11-5,23+j,rand()*12-4,22.93+j)
 }else if(old){
   scribble(['#b3674a','#98504a','#763e39'],-52,13,106,22,1.2,2.1);
   for(let j=0;j<5;j++)chalk(j%2?'#9f523b':dark,2.74,-54,-17+j,-13,-31+j,53,-18+j);
   chalk(cream,1.29,-52,-18,-13,-32,54,-19);
   for(let x of [-36,30]){
     chalk('#553044',5.23,x,-18,x,14);chalk('#e18e4b',1.41,x-1,-17,x-1,13)
   }
   chalk(dark,2.4,-51,13,51,13);chalk(cream,1.1,-50,16,50,16);
   for(let i=0;i<6;i++)chalk('#553548',2.12,-37+14*i,22,-46+17*i,37);
   for(let y of [21,29]){chalk(dark,2.53,-51,y,51,y);chalk('#e8a765',.88,-51,y-1,51,y-1)}
   chalk(dark,2.62,-8,-24,-8,-14);circle(-8,-6,12,dark);circle(-8,-6,9.6,cream);
   for(let j=0;j<12;j++)chalk(dark,.91,-8+7.4*cos(j*tau/12),-6+7.4*sin(j*tau/12),-8+8.69*cos(j*tau/12),-6+8.69*sin(j*tau/12));
   chalk(dark,1.55,-8,-12,-8,-6,-3,-3);
   for(let x of [-27,17]){circle(x,-3,2.78,dark);chalk(dark,5.4,x,1,x-.3,8);chalk(dark,1.9,x-1,7,x-2,13);chalk(dark,1.86,x+1,7,x+2,13)}
   chalk(brick,4.5,22,8,22,11)
 }else{
   scribble(['#973d36','#ad4a37','#7a4241'],-52,16,105,20,.64,2.17);
   chalk(dark,1.34,0,-34,0,-24);for(let j=0;j<7;j++)chalk(j<4?'#a04936':brick,1.43,-j-3,-25+j,j+3,-25+j);
   chalk(cream,1.98,-10,-18,10,-18);circle(0,-15,2.18,cream);
   for(let s of [-1,1]){
     b.save();b.scale(s,1);
     chalk(dark,2.53,39,-9,39,28);chalk(dark,2.14,24,15,44,15);
     scribble(s<0?['#243550','#344362']:['#9d453b','#b84b32'],20,-4,16,19,.91,1.98);
     circle(27,-11,7.98,dark);circle(24,-9,5.2,'#efaf75');
     if(s<0)circle(34,-16,4.74,dark);
     chalk(dark,1.1,22,-10,22,-9.64);chalk(dark,1.2,18,-15,23,-16,28,-12,31,-8);
     chalk('#f5b471',3.16,27,2,17,4,13,-1);chalk(dark,.8,13,0,6,4);
     chalk('#502c37',3.58,24,12,26,30);
     b.restore()
   }
   scribble(['#af5d42','#c67243','#dd8a4b'],-34,4,69,9,.54,1.63);
   chalk(dark,1.97,-35,12,36,12);chalk(cream,1.12,-34,5,34,5);
   for(let x of [-16,0,16]){
     chalk(x===0?brick:dark,5.37,x-3.62,3,x+3.52,3);chalk(cream,1.99,x-6,1,x+6,1)
   }
   for(let i=0;i<3;i++)chalk(cream,.957,i*4-5,-1,i*4-7,-4,i*4-4,-7,i*4-6,-10)
 }
}


 function pane(kind,on,memory){
   return sheet('glass'+kind+on+memory,120,88,({box,poly,oval,stroke,b,ink,ivory,rust,rand})=>{
     box(-55,-39,110,78,7,'#b89d75',2.3);
     box(-53,-37,106,74,6,ink);
     box(-49,-34,98,67,5,on?'#f3b65f':'#64899a');
     stroke('#fff4c1',2,-47,-34,44,-34);
     b.save();b.beginPath();b.roundRect(-49,-34,98,67,5);b.clip();
     box(-50,-31,101,58,2,on?'#ffdb88':'#81a4a7');
     if(memory){
       sketch(b,rand,kind,memory==='old');
     }else{
       const shade=on?'#553844':'#293a54',rim=on?'#b56339':'#536474';
       // Paper-cut profiles with a nose, neck, collar, coat and lit contour.
       function passenger(x,y,flip,hair,z){
         b.save();b.translate(x,y);b.scale(flip*z,z);
         box(-28,10,17,36,6,'#344057',1);
         poly(shade,-21,39,-18,16,-10,10,-6,7,-7,-4,6,-4,6,7,14,12,20,39);
         oval(-1,-4,12,15,shade);
         poly(shade,8,-9,15,0,10,1,9,6,3,8);
         if(hair===0){oval(-13,-13,7,8,shade);oval(-8,-6,8,14,shade)}
         if(hair===1){oval(-3,-15,12,5,shade);stroke(shade,3,2,-13,16,-11)}
         if(hair===2){oval(-9,-4,8,16,shade);for(let j=0;j<6;j++)oval(-12+4*j,-14+2*Math.sin(j),4,5,shade)}
         stroke(rim,1.8,8,-11,10,-7,11,-5,14,0,10,0);
         stroke(rim,2,-9,9,1,15,8,9);stroke(rim,1.7,-12,15,-7,29,12,29);
         b.restore()
       }
       passenger(kind%2?14:-17,kind===2?3:0,kind%2?-1:1,kind%3,1.04);
       if(kind===2||kind===3)passenger(kind===2?22:-23,7,kind===2?-1:1,1,.81);
       stroke('#172d40a8',3,-48,-26,48,-26);
       for(let j=0;j<5;j++)stroke('#fff9d957',1.4+rand()*2,14+6*j,-32,-15+j*6,22);
     }
     b.restore();
     stroke('#fbd796',2,-47,35,47,35);
     stroke('#1d2032',2.5,-54,40,54,40)
   })
 }
 function draw(g,x,y,w,h,old,lead,count,active,memory,offset=0){
   g.save();g.translate(x,y);g.scale(w/474,h/135);
   g.drawImage(coach(old,lead),-248,-89,496,178);
   const step=count===4?99:134,scale=count===4?.78:1;
   for(let i=0;i<count;i++){
     const u=(i-(count-1)/2)*step,alpha=active(i),k=(i+offset)%4;
     if(alpha<1)g.drawImage(pane(k,false,''),u-60*scale,-54,120*scale,88);
     if(alpha>0){
       g.save();g.globalAlpha*=alpha;
       g.drawImage(pane(k,true,memory),u-60*scale,-54,120*scale,88);g.restore()
     }
   }
   g.restore()
 }
 return {draw}
})();
