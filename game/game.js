/* Tidebell: bounded, deterministic world; the browser clock advances the simulation. */
(() => {
  'use strict';
  const {land, draw, W, H}=ShoalArt;
  const $=id=>document.getElementById(id),canvas=$('sea'),ctx=canvas.getContext('2d',{alpha:false});
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const phaseData=[
    {name:'LOW TIDE',limit:37,icon:'☀'},
    {name:'DUSK',limit:55,icon:'◒'},
    {name:'NIGHT',limit:93,icon:'☽'}
  ];
  const PERIOD=93;
  const recipes={fire:{name:'Wickfire',reed:2,flint:1},wall:{name:'Reed screen',reed:2},bell:{name:'Tidebell',reed:2,flint:2,glass:2}};
  const labels={reed:'reed',flint:'flint',fruit:'saltplum',glass:'stormglass'};
  const spots=[
    [542,410,'reed'],[493,382,'reed'],[457,428,'fruit'],[475,466,'flint'],[579,434,'reed'],[597,396,'flint'],
    [581,367,'fruit'],[630,384,'reed'],[657,410,'flint'],[687,407,'fruit'],[711,386,'reed'],[772,402,'flint'],
    [824,388,'fruit'],[859,337,'reed'],[900,314,'flint'],[852,290,'reed'],[790,283,'fruit'],[728,290,'flint'],
    [659,300,'reed'],[667,246,'fruit'],[596,249,'flint'],[539,254,'reed'],[466,258,'fruit'],[392,266,'flint'],
    [341,330,'reed'],[372,350,'fruit'],[312,361,'flint'],[289,419,'reed'],[262,376,'fruit'],[228,398,'flint'],
    [226,462,'reed'],[297,460,'fruit'],[395,456,'flint'],[415,494,'fruit'],[469,521,'reed'],[524,539,'flint'],
    [601,494,'fruit'],[659,501,'reed'],[727,475,'flint'],[775,472,'fruit'],[883,435,'reed'],[943,432,'flint'],
    [100,347,'glass'],[1018,252,'glass'],[502,660,'glass'],[1045,254,'reed'],[67,359,'fruit'],[484,673,'fruit']
  ];
  const keys=new Set();let mode='ready',s,sound=false,audio=null,last=0,uiBeat=0,announcer=0,waitKey=0;
  const pointer={x:0,y:0,inside:false};
  function soundFx(kind){
    if(!sound||!audio)return;
    const notes={gather:[280,440],glass:[440,650,880],fire:[196,294,392],wall:[147,174],bell:[220,330,495],hit:[91,69],strike:[145,110],food:[330,500],surge:[96,147,196],win:[220,330,440,660]};
    const pitches=notes[kind]||[175];
    const beat=audio.currentTime;
    pitches.forEach((n,i)=>{const oscillator=audio.createOscillator(),gain=audio.createGain(),t=beat+i*.064;oscillator.type=(kind==='hit'||kind==='strike')?'triangle':'sine';oscillator.frequency.setValueAtTime(n,t);oscillator.frequency.exponentialRampToValueAtTime(n*.96,t+.14);gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.12,t+.018);gain.gain.exponentialRampToValueAtTime(.001,t+.21);oscillator.connect(gain);gain.connect(audio.destination);oscillator.start(t);oscillator.stop(t+.23);});
  }
  $('sound').addEventListener('click',async()=>{sound=!sound;$('sound').setAttribute('aria-pressed',String(sound));$('sound').classList.toggle('on',sound);if(sound){try{audio ||= new AudioContext();await audio.resume();soundFx('bell');}catch{sound=false;$('sound').setAttribute('aria-pressed','false');}}});
  function enemy(x,y,big=false){return {x,y,big,hp:big?3:2,maxHp:big?3:2,atk:0,stun:0,wx:x,wy:y};}
  function reset(){
    s={time:0,night:0,day:1,phase:0,surge:false,surgeTime:0,charge:0,nightSpawn:10,health:100,hunger:78,
      p:{x:527,y:453,fx:1,fy:0}, bag:{reed:0,flint:0,fruit:1,glass:0}, res:spots.map(([x,y,type],i)=>({x,y,type,i,cool:0})),
      built:[],enemies:[enemy(719,440),enemy(340,406),enemy(866,360)],fx:[],log:[],moving:false,near:null,build:null,canBuild:false,
      pointer,flash:0,swing:0,attackTimer:0,damageTimer:0,actualGathers:0,actualBuilds:0,defeated:0};
    announcer=0;uiBeat=0;keys.clear();$('pulse').hidden=true;
    note('Stranded at Tide Station 07.');note('Cut reed. Take flint. Build light.');
    findNear();paintHud();draw(ctx,s);
  }
  function timer(t){return String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');}
  function note(message,tone=''){
    s.log.unshift({at:timer(s.time),message,tone});s.log.splice(5);
    const ul=$('log');ul.replaceChildren(...s.log.map(row=>{const li=document.createElement('li'),time=document.createElement('time'),span=document.createElement('span');time.textContent=row.at;span.textContent=row.message;span.className=row.tone;li.append(time,span);return li;}));
  }
  function pulse(message){$('pulse').textContent=message;$('pulse').hidden=false;announcer=2.45;}
  function label(word,x,y,color='#fff0b2'){s.fx.push({word,x,y:y-20,color,life:1.25});}
  function findNear(){
    const opts=[...s.res.filter(r=>r.cool<=0),...s.built.filter(r=>r.type==='fire')];
    s.near=opts.reduce((best,o)=>dist(s.p,o)<(best?dist(s.p,best):39)?o:best,null);
  }
  function gather(){
    if(mode!=='play')return;
    findNear();const r=s.near;if(!r){pulse('Move closer to a resource.');return;}
    if(r.type==='fire'){
      if(s.bag.reed<1){pulse('You need one reed to stoke the fire.');return;}
      if(r.fuel>88){pulse('The Wickfire is already burning brightly.');return;}
      s.bag.reed--;r.fuel=Math.min(125,r.fuel+66);note('Wickfire stoked. Refuge restored.');label('STOKED',r.x,r.y-21);soundFx('fire');return;
    }
    const n=r.type==='glass'?1:2;
    s.bag[r.type]+=n;s.actualGathers++;r.cool=r.type==='glass'?Infinity:r.type==='fruit'?34:46;
    note('Gathered '+n+' '+labels[r.type]+(r.type==='fruit'?'s':'')+'.');label('+'+n+' '+labels[r.type].toUpperCase(),r.x,r.y);
    soundFx(r.type==='glass'?'glass':'gather');findNear();
  }
  const isLit=o=>o.type==='fire'&&o.fuel>0;
  function eat(){
    if(mode!=='play')return;
    if(!s.bag.fruit){pulse('No saltplums. Find a red shrub.');return;}
    s.bag.fruit--;s.hunger=clamp(s.hunger+31,0,100);s.health=clamp(s.health+12,0,100);
    note('Ate saltplum: fed and patched up.');label('FED',s.p.x,s.p.y-10);soundFx('food');
  }
  function affordable(type){return Object.entries(recipes[type]).filter(([key])=>key!=='name').every(([key,num])=>s.bag[key]>=num);}
  function setBuild(type){
    if(mode!=='play')return;
    s.build=s.build===type?null:type;
    if(s.build){pulse(affordable(type)?'Choose a clear patch nearby.':'Gather the recipe materials first.');}
    paintHud();
  }
  function placement(x,y,type){
    const spot={x,y};
    return land(x,y)&&dist(s.p,spot)<128&&dist(s.p,spot)>25&&s.built.every(p=>dist(p,spot)>39)
      &&s.res.every(r=>r.cool>0||dist(r,spot)>19)&&(!s.surge||type!=='bell')
      &&(type!=='bell'||!s.built.some(o=>o.type==='bell'));
  }
  function place(x,y){
    const t=s.build;
    if(!affordable(t)){pulse('Not enough materials.');return;}
    if(!placement(x,y,t)){pulse('Choose clear ground near you, not water or another object.');return;}
    for(const [key,v] of Object.entries(recipes[t]))if(key!=='name')s.bag[key]-=v;
    const obj={type:t,x,y,fuel:125,hp:t==='wall'?4:12,hit:0};
    s.built.push(obj);s.actualBuilds++;s.build=null;note('Built '+recipes[t].name+'.');soundFx(t);label('BUILT',x,y-20);
    if(t==='bell'){note('The bell is ready. Nightfall brings the surge.');s.charge=0;}
  }
  function attack(x,y){
    if(s.attackTimer>0)return;
    s.attackTimer=.34;s.swing=.24;
    const d=Math.hypot(x-s.p.x,y-s.p.y);
    if(d>4){s.p.fx=(x-s.p.x)/d;s.p.fy=(y-s.p.y)/d;}
    let struck=0;
    for(const o of s.enemies){
      const delta=dist(s.p,o);
      if(delta<63&&(delta<24||((o.x-s.p.x)*s.p.fx+(o.y-s.p.y)*s.p.fy)/Math.max(1,delta)>.18)){
        o.hp--;o.stun=.32;struck++;
        const x2=o.x+s.p.fx*17,y2=o.y+s.p.fy*17;if(land(x2,y2)){o.x=x2;o.y=y2;}
        if(o.hp===0){s.defeated++;label('REPELLED',o.x,o.y,'#bff0cc');note(o.big?'Broke the reef brute’s shell.':'Drove off a skitter.');}
      }
    }
    s.enemies=s.enemies.filter(o=>o.hp>0);soundFx(struck?'strike':'gather');
  }
  function start(){
    if(mode==='win'||mode==='lose'||mode==='ready')reset();
    mode='play';$('veil').hidden=true;$('pause').setAttribute('aria-pressed','false');canvas.focus();paintHud();
  }
  function interstitial(which){
    mode=which;keys.clear();$('veil').hidden=false;
    $('pause').setAttribute('aria-pressed',which==='pause'?'true':'false');
    $('veilKicker').textContent=which==='win'?'SIGNAL RECEIVED / RESCUE':'FIELD STATION 07 / SOS';
    $('veilTitle').textContent=which==='win'?'A boat answers.':which==='lose'?'Lost to the tide.':'Watch paused.';
    $('veilText').textContent=which==='win'?'A lantern flashes back across the water. The Tidebell held. You survived '+s.day+' tide '+(s.day===1?'cycle':'cycles')+' and repelled '+s.defeated+' skitters.':which==='lose'?'The lantern went dark. Keep a Wickfire lit, carry saltplums, and ring the bell inside a defended refuge.':'The tide waits here. Resume when you are ready.';
    $('start').textContent=which==='pause'?'RESUME WATCH →':'RETURN TO THE SHOAL →';
    $('restart').hidden=which!=='pause';paintHud();
  }
  function changePause(){if(mode==='play')interstitial('pause');else if(mode==='pause')start();}
  $('start').addEventListener('click',start);$('restart').addEventListener('click',()=>{reset();mode='ready';start();});$('pause').addEventListener('click',changePause);
  canvas.tabIndex=0;
  function point(e){const bounds=canvas.getBoundingClientRect();pointer.x=(e.clientX-bounds.left)*W/bounds.width;pointer.y=(e.clientY-bounds.top)*H/bounds.height;pointer.inside=true;}
  canvas.addEventListener('pointermove',point);canvas.addEventListener('pointerleave',()=>{pointer.inside=false;});
  canvas.addEventListener('pointerdown',e=>{if(e.button!==0||mode!=='play')return;point(e);if(s.build)place(pointer.x,pointer.y);else attack(pointer.x,pointer.y);});
  canvas.addEventListener('contextmenu',e=>{e.preventDefault();s.build=null;paintHud();});
  for(const btn of document.querySelectorAll('[data-build]'))btn.addEventListener('click',()=>setBuild(btn.dataset.build));
  const controlled=new Set(['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyE','KeyF','Space','ShiftLeft','ShiftRight','Digit1','Digit2','Digit3','Escape','KeyP','Enter']);
  document.addEventListener('keydown',e=>{
    if(!controlled.has(e.code))return;
    if(e.code==='Enter'&&e.target instanceof HTMLButtonElement)return;
    e.preventDefault();keys.add(e.code);if(e.repeat)return;
    if(e.code==='Enter'&&mode!=='play'){start();return;}
    if(e.code==='Escape'||e.code==='KeyP'){if(s.build&&mode==='play'){s.build=null;paintHud();}else changePause();return;}
    if(e.code==='KeyE')gather();if(e.code==='KeyF')eat();
    if(e.code==='Digit1')setBuild('fire');if(e.code==='Digit2')setBuild('wall');if(e.code==='Digit3')setBuild('bell');
    if(e.code==='Space'&&mode==='play')attack(s.p.x+s.p.fx*50,s.p.y+s.p.fy*50);
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',()=>keys.clear());
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')interstitial('pause');});
  function move(o,dx,dy){
    if(land(o.x+dx,o.y))o.x+=dx;
    if(land(o.x,o.y+dy))o.y+=dy;
  }
  const spawnPoints=[[708,458],[409,417],[838,376],[678,304],[369,473],[759,475],[620,525],[333,348]];
  function addEnemy(big){
    if(s.enemies.length>=8)return;
    const o=s.built.find(o=>o.type==='bell')||s.p;
    const choices=spawnPoints.filter(([x,y])=>dist({x,y},o)>105&&dist({x,y},o)<385);
    const ps=choices.length?choices:spawnPoints;const k=(s.day*3+Math.floor(s.time*11)+s.enemies.length*3)%ps.length;
    s.enemies.push(enemy(...ps[k],big));
  }
  function update(dt){
    s.time+=dt;s.day=Math.floor(s.time/PERIOD)+1;
    const time=s.time%PERIOD,phase=time<37?0:time<55?1:2;
    if(phase!==s.phase){
      s.phase=phase;if(phase===1){note('Dusk. Skitters are stirring.','danger');pulse('DUSK / Find a light before nightfall.');}
      if(phase===2){note('Nightfall. The shore is hunting.','danger');pulse('NIGHT / Keep to the fire.');s.nightSpawn=1.1;}
      if(phase===0){note('Dawn. The tide draws out.');pulse('DAWN / The caches still hold glass.');}
    }
    const b=s.built.find(o=>o.type==='bell');
    if(b&&!s.surge&&phase===2){s.surge=true;s.surgeTime=0;note('The surge has begun. Stay close to the bell.','danger');soundFx('surge');addEnemy(true);}
    s.night=phase===0?Math.max(0,.7-time*.27):(phase===1?.22+(time-37)*.028:1);
    if(s.day===1&&phase===0)s.night=0;
    s.attackTimer=Math.max(0,s.attackTimer-dt);s.swing=Math.max(0,s.swing-dt);s.damageTimer=Math.max(0,s.damageTimer-dt);s.flash=Math.max(0,s.flash-dt*4);
    const any=(a,b)=>keys.has(a)||keys.has(b);
    let dx=Number(any('KeyD','ArrowRight'))-Number(any('KeyA','ArrowLeft')),dy=Number(any('KeyS','ArrowDown'))-Number(any('KeyW','ArrowUp'));
    s.moving=!!(dx||dy);const sprint=s.moving&&any('ShiftLeft','ShiftRight')&&s.hunger>7;
    if(s.moving){const len=Math.hypot(dx,dy),speed=(sprint?210:147);s.p.fx=dx/len;s.p.fy=dy/len;move(s.p,s.p.fx*speed*dt,s.p.fy*speed*dt);}
    s.hunger=clamp(s.hunger-dt*(.57+(sprint?.8:0)+(phase===2?.24:0)),0,100);
    if(!s.hunger)s.health-=4.6*dt;
    for(const r of s.res)r.cool=Math.max(0,r.cool-dt);
    for(const o of s.built){o.hit=Math.max(0,o.hit-dt);if(o.type==='fire'&&o.fuel>0){o.fuel-=dt*(phase===2?1.28:.83);if(o.fuel<=0)note('Wickfire burned out. Stoke it with reed.','danger');}}
    if(s.surge){
      s.surgeTime+=dt;
      if(b&&dist(b,s.p)<140)s.charge=Math.min(30,s.charge+dt);
      else s.charge=Math.max(0,s.charge-dt*.45);
      if(s.charge>=30&&s.health>0){soundFx('win');note('Rescue confirmed. You survived.');interstitial('win');return;}
    }
    if(phase!==0||s.surge){s.nightSpawn-=dt;if(s.nightSpawn<=0){s.nightSpawn=s.surge?5.7:10;addEnemy(s.surge&&Math.floor(s.surgeTime)%3===0);}}
    for(const o of s.enemies){
      o.atk=Math.max(0,o.atk-dt);o.stun=Math.max(0,o.stun-dt);
      const near=dist(o,s.p), light=s.built.find(f=>isLit(f)&&dist(f,o)<(o.big?73:100));
      const wall=s.built.filter(f=>f.type==='wall'&&dist(f,o)<34).sort((a,b)=>dist(a,o)-dist(b,o))[0];
      let target=null,dir=1,velocity=o.big?64:79;
      if(o.stun>0)continue;
      if(light&&!o.big){target=light;dir=-1;velocity=112;}
      else if(wall&&o.atk===0){wall.hp--;wall.hit=.28;o.atk=1.1;label('BLOCKED',wall.x,wall.y-10);continue;}
      else if(s.surge&&b&&dist(o,b)<225&&near>68)target=b;
      else if((phase>=1&&near<260)||near<(phase===0?79:180))target=s.p;
      if(target){const n=dist(o,target);if(n>2)move(o,(target.x-o.x)/n*dir*velocity*dt,(target.y-o.y)/n*dir*velocity*dt);}
      else {const tx=o.wx+Math.sin(s.time*.37+o.wx)*33,ty=o.wy+Math.cos(s.time*.42+o.wy)*24;const dd=Math.hypot(tx-o.x,ty-o.y);if(dd>3)move(o,(tx-o.x)/dd*28*dt,(ty-o.y)/dd*28*dt);}
      if(dir>0&&o.atk===0&&dist(o,s.p)<26&&s.damageTimer===0){
        const damage=o.big?13:8;s.health-=damage;s.damageTimer=.62;s.flash=.58;o.atk=1.1;
        label('−'+damage,s.p.x,s.p.y-27,'#ffac9f');note(o.big?'Reef brute struck.':'Skitter struck.','danger');soundFx('hit');
      }else if(dir>0&&o.atk===0&&s.surge&&b&&dist(o,b)<29){
        b.hp--;o.atk=1.4;label('BELL HIT',b.x,b.y-34,'#ffb5a4');
      }
    }
    for(const o of s.built.filter(o=>o.hp<=0)){
      note(o.type==='bell'?'The Tidebell shattered. Recover two shards and rebuild.':'A reed screen broke.','danger');
      if(o.type==='bell'){s.res.push({x:o.x-12,y:o.y+5,type:'glass',cool:0},{x:o.x+12,y:o.y+5,type:'glass',cool:0});s.surge=false;s.charge=0;}
    }
    s.built=s.built.filter(o=>o.hp>0);
    for(const f of s.fx){f.life-=dt;f.y-=dt*20;}s.fx=s.fx.filter(f=>f.life>0);
    if(announcer>0){announcer-=dt;if(announcer<=0)$('pulse').hidden=true;}
    findNear();s.canBuild=!!(s.build&&pointer.inside&&affordable(s.build)&&placement(pointer.x,pointer.y,s.build));
    if(s.health<=0){s.health=0;note('The watch ended.','danger');interstitial('lose');}
  }
  function paintHud(){
    const health=Math.ceil(s.health),hunger=Math.ceil(s.hunger);
    $('gatherTally').textContent=s.actualGathers+' GATHERED';$('buildTally').textContent=s.actualBuilds+' BUILT';
    $('health').textContent=health;$('hpBar').value=health;$('hunger').textContent=hunger;$('foodBar').value=hunger;
    for(const [k,n] of Object.entries(s.bag))$(k).textContent=n;
    const ph=phaseData[s.phase], time=s.time%PERIOD;
    $('day').textContent='DAY '+String(s.day).padStart(2,'0');$('phase').textContent=s.surge?'STORM SURGE':ph.name;$('phaseIcon').textContent=s.surge?'ϟ':ph.icon;
    $('clock').textContent=timer(Math.max(0,Math.ceil(s.surge?30-s.charge:ph.limit-time)));$('dayBar').value=time/PERIOD*100;
    const f=s.built.find(isLit),b=s.built.find(o=>o.type==='bell');
    for(const [id,done] of [['stepFire',!!f],['stepBell',!!b],['stepSurge',mode==='win']]){$(id).classList.toggle('done',done);$(id).firstElementChild.textContent=done?'✓':({stepFire:'01',stepBell:'02',stepSurge:'03'})[id];}
    const objective= mode==='win'?'Rescue heard your signal. The watch is over.':s.surge?'Stay within range of the bell. Protect it until the signal reaches rescue.':b?'The Tidebell is ready. Keep a fire lit and stay close when the surge begins.':f?'Light is up. Take stormglass from any two of the three shoreline caches.':'Raise a Wickfire to make a refuge. Find stormglass at the shoreline caches.';
    $('objective').textContent=objective;
    $('integrity').hidden=!b;$('integrity').textContent=b?'BELL INTEGRITY · '+b.hp+' / 12':'';
    $('charge').hidden=!b;$('signal').value=s.charge;$('signalTxt').textContent=Math.floor(s.charge)+' / 30 s';
    for(const btn of document.querySelectorAll('[data-build]')){const type=btn.dataset.build;btn.classList.toggle('active',s.build===type);btn.setAttribute('aria-pressed',String(s.build===type));btn.setAttribute('data-ready',String(affordable(type)));}
    const message=s.build?'PLACE / '+recipes[s.build].name+' · right click to cancel':s.near?'E / '+(s.near.type==='fire'?'Stoke Wickfire':'Gather '+labels[s.near.type]):'';
    $('callout').hidden=!message||mode!=='play';$('callout').textContent=message;
    // A public inspection snapshot makes automated accessibility and gameplay tests repeatable.
    const el=$('world');
    Object.assign(el.dataset,{mode,seconds:s.time.toFixed(2),x:s.p.x.toFixed(2),y:s.p.y.toFixed(2),phase:s.phase,surge:s.surge,gathers:s.actualGathers,builds:s.actualBuilds,enemies:s.enemies.length,defeated:s.defeated,charge:s.charge.toFixed(1)});
  }
  function frame(ts){
    const dt=last?clamp((ts-last)/1000,0,.047):0;last=ts;
    if(mode==='play'){update(dt);uiBeat+=dt;if(uiBeat>=.07){uiBeat=0;paintHud();}}
    draw(ctx,s);requestAnimationFrame(frame);
  }
  reset();requestAnimationFrame(frame);
})();
