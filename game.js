'use strict';
const stage=$('#stage'),tools=$('#tools'),sheet=$('#sheet'),KEY='insomnia-v13-nightbook';
const sound=id=>SOUNDS.find(s=>s.id===id);
const pendingFrames=new Map();
function loadFrame(key){
 if(pendingFrames.has(key))return pendingFrames.get(key);
 const ready=(async()=>{
   for(let attempt=0;attempt<3;attempt++){
     const image=new Image();
     image.src='art/'+key+'.webp'+(attempt?'?retry='+attempt:'');
     try{await image.decode();return image.src}
     catch{if(attempt<2)await new Promise(resolve=>setTimeout(resolve,700*(attempt+1)))}
   }
 })().finally(()=>pendingFrames.delete(key));
 pendingFrames.set(key,ready);
 return ready
}
function paperImage(key,alt,extra=''){
 const preview=window.paperPreviews?.[key];
 return '<img draggable="false" data-paper="'+key+'" '+(preview?'src="'+preview+'" ':'')+extra+' alt="'+alt+'">'
}
function sharpen(root){
 for(const img of root.querySelectorAll('img[data-paper]')){
   if(img.closest('.grid')&&img.hasAttribute('src'))continue;
   loadFrame(img.dataset.paper).then(src=>{
     if(src&&img.isConnected)img.src=src
   })
 }
}
const panel=(i,a=0,animate=false)=>'<div class="frame">'+paperImage('p'+i+Math.min(2,a),SCENES[i].name)+(animate?paperImage('q'+i+a,'','class="exposure"'):'')+'</div>';
const indexNo=i=>String(i+1).padStart(2,'0');
const btn=(a,txt,cls='soft',v='',title='')=>'<button class="'+cls+'" data-a="'+a+'" data-v="'+v+'" '+(title?'aria-label="'+title+'" title="'+title+'"':'')+'>'+txt+'</button>';
const round=(a,i,title)=>btn(a,icon(i),'round','',title);
const label=txt=>'<div class="decor">'+txt+'</div>';
let pref={cards:[],counts:{},music:.44,volume:.67,muted:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,last:-1};
try{
 const previous=localStorage.getItem(KEY)||localStorage.getItem('insomnia-v12-nightbook')||localStorage.getItem('insomnia-v11-nightbook')||localStorage.getItem("insomnia-v10-nightbook")||localStorage.getItem("insomnia-v9-nightbook")||localStorage.getItem("insomnia-v8-nightbook")||localStorage.getItem("insomnia-v7-nightbook")||localStorage.getItem("insomnia-v6-nightbook")||localStorage.getItem("insomnia-v5-nightbook");
 const data=JSON.parse(previous||localStorage.getItem('insomnia-v4-nightbook'));
 if(data&&Array.isArray(data.cards)){
   for(let key of ['music','volume','muted','reduced','last'])if(key in data)pref[key]=data[key];
   for(let c of data.cards){
     const index=previous?c.index:[0,1,2,3,4,-1,-1,5,6,7][c.index];
     const id=previous?c.sound:c.mix?.[0]||c.ids?.[0];
     if(!SCENES[index]?.choices.some(v=>v[1]===id))continue;
     pref.cards.push({index,sound:id,sky:c.sky,date:c.date});pref.counts[id]=(pref.counts[id]||0)+1;
   }
 }
}catch{}
const completed=()=>new Set(pref.cards.map(c=>c.index));
const albumProgress=()=>[completed().size,SCENES.length].map(n=>String(n).padStart(2,'0')).join('/');
function albumButton(compact){
 const progress=albumProgress();
 return btn('album',icon('book')+(compact?'':'夜晚图鉴')+'<small>'+progress+'</small>',compact?'tool compact':'tool','','夜晚图鉴 '+progress);
}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(pref));return true}catch{return false}};
let page='home',idx=0,act=0,sky=0,player=null,timer,notice,game=null,heard=false;
function apply(){
 AudioGarden.setMute(pref.muted);AudioGarden.setVolume(pref.volume);AudioGarden.setMusic(pref.music);
 document.body.classList.toggle('still',pref.reduced);
}
function toast(msg){clearTimeout(notice);$('#toast').textContent=msg;$('#toast').className='visible';notice=setTimeout(()=>$('#toast').className='',2100)}
function dialog(title,html,wide=false){
 sheet.className=wide?'wide':'';
 sheet.innerHTML=btn('close',icon('exit'),'x','','关闭')+'<h2>'+title+'</h2>'+html;
 sharpen(sheet);
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0;
}
sheet.addEventListener('click',e=>{if(e.target===sheet){let r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}});
function controls(){
 const start=page==='home'?albumButton(false):btn('back',icon('back')+({explore:'首页',walk:'星球',story:'星球',hunt:'重选',fade:'星球',mix:'星球',end:'首页'}[page]),'back');
 tools.innerHTML=start+(page==='story'?round('full','full','切换全屏')+btn('skip','SKIP '+icon('right'),'soft skip'):page==='explore'?albumButton(true):'')+round('mute',pref.muted?'mute':'vol',pref.muted?'开启声音':'静音')+round('settings','adjust','设置');
}
function go(to,html){
 dissolve(to);
 if(page==='walk')player?.dispose();
 if(sheet.open)sheet.close();
 clearTimeout(timer);$('#toast').className='';currentFX='';page=to;
 document.body.dataset.theme=['mix','hunt'].includes(to)?0:sky;
 document.body.dataset.scene=idx;document.body.dataset.act=act;
 document.body.dataset.view=page;stage.dataset.page=page;controls();stage.innerHTML=html;
 sharpen(stage);
 window.scrollTo(0,0);
}
function clearRound(){
 AudioGarden.stopAll();heard=false;game=null;
}
function home(){
 clearRound();sky=0;
 go('home','<section class="hero"><div class="orb homeOrb"><canvas></canvas><div class="sig"><h1>失眠星球</h1><div class="en">INSOMNIA PLANET</div></div></div><div class="begin">'+btn('start','START','start')+'</div><p class="tagline">为失眠的人，收集一个夜晚</p></section>');
 player=Globe.attach($('.orb'),true,null,pref.counts,completed());
}
function start(){
 const opts=[0,1,2,3].filter(i=>i!==pref.last);
 sky=pref.last=opts[Math.floor(Math.random()*opts.length)];store();explore();
}
function explore(selection=-1){
 clearRound();
 go('explore','<section class="map"><div class="mapHead">'+label(THEMES[sky].name)+'<p class="hint">拖动旋转 · 滚轮或双指缩放 · 触碰星尘</p></div><div class="orb"><canvas></canvas></div><div class="dock"></div></section>');
 player=Globe.attach($('.orb'),false,select,pref.counts,completed(),selection);
 select(selection,selection>=0);
}
function select(i,face=false){
 if(sheet.open)sheet.close();
 if(i>=0)idx=i;
 if(face)player.face(i);else player.pick(i);
 let s=SCENES[i];
 $('.dock').innerHTML=i<0?'<div class="mapNav">'+btn('turn',icon('left'),'arrow',-1,'向左转动星球')+btn('list',icon('list')+'八个夜晚','action')+btn('turn',icon('right'),'arrow',1,'向右转动星球')+'</div>':
 '<div class="pick" data-a="enter">'+panel(i)+'<div><span class="time">'+times[i]+'</span>　<small>'+s.tags+'</small><h3>'+s.name+'</h3><p>'+s.intro+'</p></div>'+btn('enter','进入今夜','action')+btn('unpick',icon('exit'),'x','','收起情境')+'</div>';
 sharpen($('.dock'));
}
function list(){
 dialog('八个夜晚','<div class="grid">'+SCENES.map((s,i)=>btn('pick',panel(i)+'<span class="imprint">'+indexNo(i)+'　'+s.name+'</span><small>'+times[i]+'　'+s.tags+'</small>','item',i)).join('')+'</div>',true);
}
function story(i){
 act=i;
 const s=SCENES[idx],a=s.acts[i],steps=[0,1,2].map(k=>'<i class="'+(k<=i?'yes':'')+'"></i>').join('');
 go('story','<section class="story"><div class="moment"><span class="time">'+times[idx]+'</span><h2>'+s.name+'</h2></div><div class="cinema">'+panel(idx,i,!pref.reduced)+'</div><div class="story-copy"><p>'+a[0]+'</p><h3>'+a[1]+'</h3><div class="step">'+steps+btn('next','点击继续 '+icon('right'),'next')+'</div></div></section>');
}
function advance(){if(act<2)story(act+1);else fade()}
function skip(){
 const s=SCENES[idx];
 dialog(s.name,panel(idx,2)+'<p>'+s.intro+' '+s.acts[2][1]+'</p>'+btn('fade','去收集声音','action'))
}
function fade(){
 go('fade','<section class="fade"><div class="spark">✦</div><h2>为失眠的人收集一个夜晚吧。</h2>'+btn('mix','轻触继续','next')+'</section>')
}
function mix(){
 clearRound();
 const opts=SCENES[idx].choices;
 go('mix','<section class="mix"><div>'+label(SCENES[idx].name)+'<h2>收集今夜的声音</h2></div><div class="constellation">'+opts.map(([title,id],k)=>
 btn('catch','<span class="pearl"><canvas></canvas></span><strong>'+sound(id).name+'</strong><small>'+title+'</small>','sound',k)).join('')+'</div><p class="hint">轻触模型或下方文字，选一种声音留给今夜</p></section>');
 stage.querySelectorAll('.sound').forEach((el,i)=>{Islands.mount(el,opts[i][1]);Space.cloud(el.querySelector('.pearl'),i)})
}
function hunt(k){
 clearRound();
 const code=idx*3+k,id=SCENES[idx].choices[k][1];
 go('hunt','<section class="journey"><canvas tabindex="0" aria-label="'+tips[code]+'"></canvas><div class="trailTitle">'+icon(id)+sound(id).name+'</div><div class="guide" aria-live="polite"><span>'+tips[code]+'</span><b></b></div></section>');
 game={code,id,k,won:false};AudioGarden.play(id);
 Adventure(game,stage.querySelector('canvas'),()=>{
   if(game?.code!==code||page!=='hunt'||game.won)return;
   game.won=true;
   
   $('.guide').innerHTML=btn('finish','收下'+sound(id).name+'　'+icon('right'),'collected');
   timer=setTimeout(finish,pref.reduced?(code===0?1500:1200):code===0?4350:code===18?3550:code===12?760:code===8?4400:3100)
 })
}
function finish(){
 if(!game?.won||page!=='hunt')return;
 const c={index:idx,sky,sound:game.id,date:new Date().toLocaleDateString('zh-CN')};
 pref.cards.push(c);pref.counts[c.sound]=(pref.counts[c.sound]||0)+1;
 
 showCard(c,store(),true)
}
function showCard(c,saved=true,live=false){
 if(!live)clearRound();game=null;idx=c.index;sky=c.sky;
 const id=c.sound,choice=SCENES[idx].choices.find(o=>o[1]===id);
 heard=live;
 go('end','<section class="ending"><div class="print">'+panel(idx,2)+'<div class="stamp">'+icon(id)+sound(id).name+'</div><div class="eyebrow">'+THEMES[sky].name+'　·　'+c.date+'　·　'+(saved?'已收入夜晚图鉴':'仅本次有效')+'</div><h2>'+SCENES[idx].name+'</h2><p class="verse">'+choice[2]+'</p></div><div class="row">'+btn('home','再收集一个夜晚','action')+btn('listen','','soft')+btn('album','夜晚图鉴','soft')+'</div></section>');
 currentFX=id; fxPage='';
 const b=stage.querySelector('[data-a="listen"]'),redraw=()=>b.innerHTML=heard?icon('pause')+'暂停':icon('play')+'重听';
 b.onclick=()=>{if(heard)AudioGarden.stopAll();else AudioGarden.play(id,.65);heard=!heard;redraw()};redraw()
}

function album(){
 dialog('夜晚图鉴 <span class="album-count">'+albumProgress()+'</span>','<div class="grid">'+SCENES.map((s,i)=>{
 let n=pref.cards.filter(c=>c.index===i).length;
 return btn(n?'history':'newStory',panel(i,n?3:0)+'<span class="imprint">'+s.name+'</span><small>'+(n?n+' 张明信片':'尚未收集 · 去探索')+'</small>',n?'item':'item locked',i)
 }).join('')+'</div>',true);
}
function historyFor(i){
 dialog(SCENES[i].name,'<div class="grid">'+pref.cards.map((c,k)=>[c,k]).reverse().filter(([c])=>c.index===i).map(([c,k])=>btn('replay',panel(i,3)+'<span class="imprint">'+THEMES[c.sky].name+' · '+c.date+'</span><small>'+sound(c.sound).name+'</small>','item',k)).join('')+'</div><p></p>'+btn('album','返回图鉴')+' '+btn('newStory','再玩一次','action',i),true);
}
function settings(){
 dialog('声音与画面','<label class="settings">静音<input id="mute" type="checkbox" '+(pref.muted?'checked':'')+'></label><label class="settings">主音量<input id="volume" type="range" value="'+Math.round(pref.volume*100)+'"></label><label class="settings">背景音乐<input id="music" type="range" value="'+Math.round(pref.music*100)+'"></label><label class="settings">减少动画<input type="checkbox" id="reduce" '+(pref.reduced?'checked':'')+'></label><p>戴上耳机，轻轻调到舒服的音量。静音时也可以收集每一种声音。</p>'+btn('close','完成','action'));
}
document.addEventListener('input',e=>{
 let b=e.target;
 if(b.id==='music')pref.music=b.value/100;
 if(b.id==='volume')pref.volume=b.value/100;
 if(b.id==='mute')pref.muted=b.checked;
 if(b.id==='reduce')pref.reduced=b.checked;
 apply();store();controls()
});

function back(){
 if(page==='hunt'){if(game?.won)finish();else mix();return}
 if(['walk','story','mix','fade'].includes(page))explore(idx);else home()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');
 if(!b){if(sheet.open||!stage.contains(e.target))return;if(page==='story')advance();else if(page==='fade')mix();return}
 const v=b.dataset.v,i=Number(v);
 switch(b.dataset.a){
 case 'start':start();break;
 case 'mute':pref.muted=!pref.muted;apply();store();controls();toast(pref.muted?'已静音':'声音已开启');break;
 case 'back':back();break;
 case 'home':home();break;
 case 'album':album();break;
 case 'history':historyFor(i);break;
 case 'replay':showCard(pref.cards[i]);break;
 case 'newStory':if(page==='home'){const available=[0,1,2,3].filter(k=>k!==pref.last);sky=pref.last=available[Math.floor(Math.random()*available.length)];store()}explore(i);break;
 case 'settings':settings();break;
 case 'close':sheet.close();break;
 case 'list':list();break;
 case 'pick':select(i,true);break;
 case 'unpick':select(-1);break;
 case 'turn':player.turn(i);break;
 case 'enter':if(page==='explore'){
   player=NightWalk.enter(idx);
   for(let i=0;i<3;i++){
     loadFrame('p'+idx+i);
     if(!pref.reduced)loadFrame('q'+idx+i)
   }
 }break;
 case 'next':advance();break;
 case 'full':if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>toast('浏览器已铺满画面'));else toast('已铺满当前窗口');break;
 case 'skip':skip();break;
 case 'fade':fade();break;
 case 'mix':mix();break;
 case 'catch':hunt(i);break;
 case 'finish':finish();break;
 }
});
document.addEventListener('keydown',e=>{
 if(sheet.open||e.target.matches('button,input')&&e.key!=='Escape')return;
 if(e.key==='Escape')back();
 if(page==='explore'&&e.key.startsWith('Arrow'))player.turn(e.key==='ArrowRight'?1:-1);
 if(e.key===' '||e.key==='Enter'){e.preventDefault();if(page==='home')start();else if(page==='story')advance();else if(page==='fade')mix()}
});
apply();home();requestAnimationFrame(breathe);
