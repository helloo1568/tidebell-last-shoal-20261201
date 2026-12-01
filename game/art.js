/* Original vector sprites, hand-drawn paths, and seeded terrain engraving. */
window.ShoalArt = (() => {
  const W=1120,H=770,TAU=Math.PI*2;
  const island=new Path2D('M175 356 Q174 301 225 280 L250 238 Q273 207 324 211 L354 172 Q405 147 452 174 L489 158 Q523 142 568 164 L605 151 Q657 135 697 168 L738 169 Q774 173 786 207 L829 214 Q874 221 886 257 Q930 270 919 303 L955 329 Q982 367 957 395 L973 440 Q982 472 930 481 Q920 521 871 519 L839 543 Q807 555 781 547 L727 574 Q694 592 654 575 Q617 610 575 584 Q535 611 490 579 Q447 602 415 574 L372 579 Q330 575 312 550 L270 544 Q230 534 223 505 L185 495 Q148 474 160 435 L139 409 Q127 380 175 356Z');
  const west=new Path2D('M36 331 Q47 310 75 315 Q94 296 125 315 Q155 324 149 350 Q169 376 145 394 Q116 408 88 394 Q49 403 39 376 Q20 357 36 331Z');
  const east=new Path2D('M934 228 Q943 193 982 193 Q1016 176 1050 200 Q1089 201 1094 228 Q1113 255 1088 276 Q1071 308 1031 291 Q998 315 965 291 Q931 286 929 264Z');
  const south=new Path2D('M410 637 Q447 602 484 621 Q521 599 548 630 Q580 635 585 660 Q588 687 552 695 Q513 714 477 698 Q435 707 411 682 Q387 659 410 637Z');
  const hill=new Path2D('M249 349 Q261 282 310 269 Q347 200 431 219 Q486 177 548 209 Q610 177 668 198 Q741 189 774 245 Q850 258 849 326 Q885 376 838 419 Q861 466 787 490 Q725 533 665 513 Q591 555 537 527 Q482 555 420 520 Q345 537 316 480 Q257 478 244 432 Q208 401 249 349Z');
  const bridges=[{x1:121,y1:347,x2:216,y2:374},{x1:864,y1:271,x2:970,y2:241},{x1:486,y1:554,x2:499,y2:646}];
  const all=[island,west,east,south];
  const canv=document.createElement('canvas');canv.width=W;canv.height=H;const c=canv.getContext('2d');
  const terrain=document.createElement('canvas');terrain.width=W;terrain.height=H;const g=terrain.getContext('2d');
  let seed=91423;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const range=(a,b)=>a+(b-a)*rand();
  function line(x,points,col,w=1){x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.beginPath();points.forEach(([a,b],i)=>i===0?x.moveTo(a,b):x.lineTo(a,b));x.stroke();}
  function poly(x,points,fill,stroke,width=1){x.beginPath();points.forEach(([a,b],i)=>i===0?x.moveTo(a,b):x.lineTo(a,b));x.closePath();if(fill){x.fillStyle=fill;x.fill();}if(stroke){x.strokeStyle=stroke;x.lineWidth=width;x.stroke();}}
  function oval(x,a,b,rx,ry,fill,stroke,width=1,ang=0){x.beginPath();x.ellipse(a,b,rx,ry,ang,0,TAU);if(fill){x.fillStyle=fill;x.fill();}if(stroke){x.strokeStyle=stroke;x.lineWidth=width;x.stroke();}}
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  function terrainText(x,a,b,title,sub){x.save();x.translate(a,b);x.textAlign='center';x.shadowColor='#183536';x.shadowBlur=4;x.fillStyle='#eed69f';x.font='700 13px Georgia';x.fillText(title,0,0);x.fillStyle='#c7ddc1';x.font='700 8px monospace';x.fillText(sub,0,13);x.restore();}
  function spanDistance(x,y,b){const dx=b.x2-b.x1,dy=b.y2-b.y1;const t=clamp(((x-b.x1)*dx+(y-b.y1)*dy)/(dx*dx+dy*dy),0,1);return Math.hypot(x-(b.x1+t*dx),y-(b.y1+t*dy));}
  function land(x,y){return all.some(p=>c.isPointInPath(p,x,y))||bridges.some(b=>spanDistance(x,y,b)<13);}
  function boundary(p,small=false){
    const depth=small?13:22;
    g.save();g.translate(0,depth+7);
    g.strokeStyle='#86b6ac55';g.lineWidth=55;g.stroke(p);
    g.strokeStyle='#82c3b4a8';g.lineWidth=35;g.stroke(p);
    g.strokeStyle='#cde0bcaa';g.lineWidth=18;g.stroke(p);
    g.strokeStyle='#d6e4b8';g.lineWidth=6;g.stroke(p);
    g.fillStyle='#604d50';g.fill(p);g.restore();
    for(let i=depth;i>0;i-=3){g.save();g.translate(0,i);g.fillStyle=['#654d4d','#88644d','#aa7e53','#77564a','#916348','#a7754c','#ba8354','#c99b64'][Math.ceil((depth-i)/3)];g.fill(p);g.restore();}
    const grad=g.createLinearGradient(0,158,20,612);
    grad.addColorStop(0,'#bea867');grad.addColorStop(.3,'#cfbc78');grad.addColorStop(1,'#e5ba78');
    g.fillStyle=grad;g.fill(p);g.strokeStyle='#f0cc95';g.lineWidth=2;g.stroke(p);
  }
  function paintTerrain(){
    const water=g.createLinearGradient(0,0,W,H);water.addColorStop(0,'#295e60');water.addColorStop(.45,'#255e62');water.addColorStop(1,'#183d4d');g.fillStyle=water;g.fillRect(0,0,W,H);
    const gleam=g.createRadialGradient(520,80,10,560,180,610);gleam.addColorStop(0,'#8ed1ac50');gleam.addColorStop(1,'#328c8200');g.fillStyle=gleam;g.fillRect(0,0,W,H);
    for(let k=0;k<2300;k++){const x=range(0,W),y=range(0,H),l=range(3,36);line(g,[[x,y],[x+l*.25,y-1],[x+l*.72,y+1],[x+l,y]],k%6===0?'#9ad0b23b':k%3===0?'#12394436':'#8dc8b021',k%7===0?2:1);}
    for(let k=0;k<23;k++){let x=range(10,W),y=range(70,H),l=range(28,110);g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+l*.34,y-12,x+l*.59,y+12,x+l,y);g.strokeStyle='#b7d7b242';g.lineWidth=1.2;g.stroke();}
    for(const p of all)boundary(p,p!==island);
    const turf=g.createLinearGradient(160,160,760,530);turf.addColorStop(0,'#657e54');turf.addColorStop(.53,'#91a469');turf.addColorStop(1,'#688a5e');
    g.fillStyle='#b29c60';g.strokeStyle='#af985d';g.lineWidth=13;g.stroke(hill);g.fillStyle=turf;g.fill(hill);g.strokeStyle='#c5b977';g.lineWidth=3;g.stroke(hill);
    g.save();g.clip(island);
    const trails=[[[193,373],[326,404],[466,425],[558,393],[691,368],[825,320],[915,270]],[[533,396],[497,466],[484,549],[487,584]],[[547,397],[590,324],[631,247],[675,193]],[[655,389],[739,454],[863,478]]];
    for(const trail of trails){g.beginPath();g.moveTo(...trail[0]);for(let i=1;i<trail.length-1;i++){const p=trail[i],n=trail[i+1];g.quadraticCurveTo(p[0],p[1],(p[0]+n[0])/2,(p[1]+n[1])/2);}g.lineTo(...trail.at(-1));g.strokeStyle='#65795988';g.lineWidth=38;g.stroke();g.strokeStyle='#cabe7b';g.lineWidth=30;g.stroke();g.strokeStyle='#e2c689';g.lineWidth=20;g.stroke();g.strokeStyle='#f2d79a80';g.lineWidth=2;g.setLineDash([7,8]);g.stroke();g.setLineDash([]);}
    g.restore();
    for(let i=0;i<7300;i++){const x=range(30,1100),y=range(170,702);if(!all.some(p=>g.isPointInPath(p,x,y)))continue;const turf=g.isPointInPath(hill,x,y),w=range(1,5);if(i%8===0){line(g,[[x-w,y],[x,y-3],[x+w,y-1]],turf?'#435f45ad':'#ab895a90',.9);}else{oval(g,x,y,w,.7+(i%4)/4,i%3?'#e4d09079':'#556e4a72');}}
    for(let i=0;i<120;i++){const x=range(28,1090),y=range(177,700);if(!land(x,y))continue; if(x>360&&x<690&&y>350&&y<490)continue;const size=range(2,7);
      oval(g,x+3,y+3,size+1,size*.48,'#344e4766');
      poly(g,[[x-size,y+1],[x-size*.7,y-size*.6],[x+size*.15,y-size],[x+size,y-1],[x+size*.67,y+size*.3]],i%5===0?'#a66f5d':'#aaa27e','#63735a',.7);
    }
    for(const b of bridges)bridge(g,b);
    // Flat compass and tide grid at the chart margins.
    g.strokeStyle='#94c2b36b';g.lineWidth=1;g.setLineDash([1,14]);for(const yy of [132,603,728])line(g,[[32,yy],[1089,yy]],'#a1cab753');g.setLineDash([]);
    for(const [x,y,s] of [[51,125,'15° 04′ N'],[51,597,'15° 03′ N'],[933,718,'LAST SHOAL / CHART VII']]){g.font='10px monospace';g.fillStyle='#d6ddad';g.fillText(s,x,y);}
    compass(g,1035,610);
    terrainText(g,84,444,'WRECK KEY','I · DRIFT CACHE');
    terrainText(g,1006,332,'GLASS SPIT','II · DRIFT CACHE');
    terrainText(g,510,589,'THE SHOAL','TIDE STATION 07');
    terrainText(g,514,726,'SHELL BANK','III · DRIFT CACHE');
  }
  function bridge(x,b){x.save();x.translate(b.x1,b.y1);x.rotate(Math.atan2(b.y2-b.y1,b.x2-b.x1));const l=Math.hypot(b.x2-b.x1,b.y2-b.y1);
    line(x,[[0,6],[l,6]],'#173d46aa',32);line(x,[[0,0],[l,0]],'#5e5341',24);
    for(let i=0;i<l;i+=7){x.fillStyle=i%3===0?'#9f8256':'#b49563';x.fillRect(i,-10,5,20);line(x,[[i+1,-8],[i+1,9]],'#d7b576',.7);}
    for(const yy of [-12,12]){line(x,[[0,yy],[l,yy]],'#e3c789',2);for(let i=8;i<l;i+=22){oval(x,i,yy,2.9,3,'#483e3a');oval(x,i-1,yy-1,1.3,1.5,'#ddc484');}}
    x.restore();
  }
  function compass(x,a,b){x.save();x.translate(a,b);oval(x,0,0,36,36,null,'#b8cdb593',1);oval(x,0,0,31,31,null,'#b8cdb561',1);
    for(let i=0;i<8;i++){x.save();x.rotate(i*Math.PI/4);poly(x,[[0,-31],[4,-5],[0,2],[-4,-5]],i===0?'#fee1a6':'#a9c6b6a0');x.restore();}oval(x,0,0,4,4,'#1f4850','#f0ce97');x.font='700 11px Georgia';x.textAlign='center';x.fillStyle='#eed29a';x.fillText('N',0,-43);x.restore();}
  paintTerrain();
  const deco=[
    [268,284,'pine',1.03],[294,265,'pine',.93],[331,257,'pine',1.12],[308,313,'pine',.87],[232,348,'pine',.72],[269,327,'pine',1.03],
    [401,221,'pine',.92],[446,232,'pine',.77],[471,210,'pine',1.2],[520,208,'pine',.74],[562,222,'pine',.81],
    [656,211,'pine',1.04],[695,224,'pine',1.17],[724,238,'pine',.77],[758,260,'pine',1.1],[813,278,'pine',.78],[875,311,'pine',.73],
    [826,460,'pine',1.11],[872,468,'pine',.80],[909,447,'pine',.95],[897,480,'pine',.63],[933,417,'pine',.84],
    [342,477,'pine',.91],[382,499,'pine',1.04],[349,528,'pine',.66],[280,485,'pine',.95],[224,465,'pine',.63],[244,500,'pine',.83],
    [626,540,'pine',.68],[671,512,'pine',.81],[741,512,'pine',.72],[799,504,'pine',.63],[579,548,'pine',.8],
    [942,248,'lith',.77],[1001,225,'lith',1],[1065,246,'lith',.65],[1041,272,'lith',.76],[1080,227,'lith',.65],
    [203,413,'lith',.64],[306,390,'lith',.62],[746,336,'lith',.87],[765,352,'lith',.65],[713,327,'lith',.71],[691,359,'lith',.52],[807,382,'lith',.52],
    [432,329,'lith',.7],[450,303,'lith',.62],[471,325,'lith',.83],[390,367,'lith',.66],[419,379,'lith',.54],
    [108,377,'wreck',1.25],[472,660,'lith',.64],[537,680,'lith',.56],[524,647,'lith',.72],[428,659,'lith',.68],
    [528,302,'arch',1.14],[620,275,'lith',.8],[604,327,'post',1],[377,406,'post',1],[683,444,'post',1],[269,397,'crate',.87],[834,348,'crate',1],[740,454,'crate',.9],[533,500,'lith',.62]
  ];
  function decoDraw(x,it){const [a,b,id,s]=it;x.save();x.translate(a,b);x.scale(s,s);
    if(id==='pine'){
      oval(x,10,5,25,8,'#304c454f',null,1,.15);line(x,[[0,4],[2,-32]],'#473e38',6);line(x,[[-2,3],[0,-29]],'#997451',2.2);
      for(let i=0;i<4;i++){const w=22-i*4,y=-12-i*11;
       poly(x,[[0,y-24],[-w,y+7],[-w*.58,y+6],[-w*.65,y+12],[-w*.20,y+9],[1,y+15],[w*.51,y+8],[w,y+9],[w*.87,y+1]],i%2?'#365e4d':'#3c6850','#274c48',1.3);
       poly(x,[[0,y-23],[-w,y+7],[-w*.58,y+6],[-w*.65,y+11],[0,y+7]],i%2?'#7c9b66':'#668b58');
       line(x,[[-w*.72,y+2],[-w*.4,y+3],[-2,y-5]],'#bdd092a0',.9);
      }
    }else if(id==='lith'){
      oval(x,11,5,20,8,'#304c4568');poly(x,[[-16,4],[-19,-6],[-9,-25],[8,-25],[19,-9],[17,4],[0,9]],'#8b8c76','#495a53',1.6);
      poly(x,[[-16,4],[-19,-6],[-9,-25],[3,-19],[1,2],[0,9]],'#b9b692');poly(x,[[8,-25],[19,-9],[17,4],[0,9],[1,2],[6,-9]],'#60736a');line(x,[[-8,-21],[-6,-14],[-10,-6],[-6,-2]],'#697b68',1.4);
      line(x,[[1,-13],[9,-15],[12,-10],[7,-5]],'#d6cfa4',.9);
    }else if(id==='arch'){
      oval(x,18,6,62,20,'#384f4766',null,1,.18);
      for(const side of [-1,1]){const q=side*36;poly(x,[[q-16,7],[q-14,-55],[q-1,-79],[q+14,-69],[q+15,9]],'#858d78','#405a52',2);poly(x,[[q-16,7],[q-14,-55],[q-1,-79],[q+1,-41],[q+1,7]],'#b4b497');for(let j=0;j<4;j++)line(x,[[q-13,-3-15*j],[q+12,1-15*j]],'#566b5b',1.5);}
      poly(x,[[-50,-67],[-45,-84],[-23,-101],[12,-108],[37,-94],[51,-71],[32,-70],[22,-83],[4,-91],[-23,-83],[-34,-66]],'#8e9c85','#4a675a',2);
      line(x,[[-43,-82],[-23,-99],[12,-106],[35,-92]],'#cec6a0',2);
      for(const [i,j] of [[-21,-92],[0,-99],[19,-94]])poly(x,[[i,j-3],[i+3,j],[i,j+4],[i-3,j]],'#a6d6b5');
      oval(x,1,-31,9,4,'#335950','#b6c598',1.4);line(x,[[-7,-30],[2,-42],[9,-30]],'#b6c598',1);
    }else if(id==='wreck'){
      oval(x,1,8,33,13,'#253e3d99');poly(x,[[-31,-12],[-18,9],[8,14],[32,1],[26,-14],[6,-8],[-14,-12]],'#856449','#463f39',2);poly(x,[[-31,-12],[-14,-12],[6,-8],[26,-14],[24,-8],[3,3],[-16,0]],'#ca9b65');
      for(let i=-18;i<25;i+=8)line(x,[[i,-5],[i+3,6]],'#5f5145',1.5);
      line(x,[[1,0],[-3,-35]],'#523f37',3);poly(x,[[-3,-36],[14,-32],[7,-24],[-1,-25]],'#e8ab74','#775d4c',1);
    }else if(id==='post'){
      oval(x,5,4,13,4,'#34493f66');line(x,[[0,5],[0,-32]],'#4c4438',4);poly(x,[[-10,-32],[7,-33],[14,-28],[8,-23],[-10,-23]],'#ba9865','#574e3b',1.2);
      line(x,[[-5,-28],[5,-28]],'#f7d895');
    }else{
      oval(x,5,4,17,6,'#34493f77');poly(x,[[-11,3],[-12,-14],[9,-16],[13,1],[4,6]],'#9b754d','#4d5142',1.5);
      line(x,[[-11,-13],[10,2]],'#c5a270',2);line(x,[[8,-12],[-9,2]],'#c5a270',2);
    }x.restore();
  }
  function token(x,a,b,id,s=1){
    x.save();x.translate(a,b);x.scale(s,s);
    if(id==='reed'){
      for(let i=-2;i<=2;i++){const zz=i*4;line(x,[[zz*.25,0],[zz,-12-Math.abs(i)],[zz*1.5-4,-23+Math.abs(i)]],['#638154','#e4d782','#8ca668','#bacd76','#667c53'][i+2],2.6);
        line(x,[[zz,-11],[zz+5,-16]],'#446e55',1.2);}
    }else if(id==='flint'){
      poly(x,[[-12,-2],[-7,-14],[3,-17],[13,-7],[9,2],[-1,5]],'#b8b29a','#4d625a',1.6);poly(x,[[-7,-14],[3,-17],[13,-7],[1,-7]],'#ded0ab');poly(x,[[1,-7],[13,-7],[9,2],[-1,5]],'#7f8780');
    }else if(id==='fruit'){
      for(const [dx,dy,sz] of [[-6,-8,5],[0,-13,5],[7,-8,4.5],[-1,-3,5]]){
       oval(x,dx,dy,sz,sz,'#cc786c','#773f48',1.3);oval(x,dx-1.5,dy-1.6,1.6,1.3,'#f4b28d');
      }line(x,[[0,-13],[3,-21],[10,-22]],'#b2bb71',2);
    }else {
      x.shadowBlur=13;x.shadowColor='#8bf0cb';poly(x,[[0,-25],[10,-14],[7,-4],[0,1],[-10,-7],[-10,-17]],'#50bdab','#e2f9cd',1.5);x.shadowBlur=0;
      poly(x,[[0,-25],[2,-10],[0,1],[-10,-7],[-10,-17]],'#a2e6c5');line(x,[[0,-25],[2,-10],[7,-4]],'#e3f5cb',1);
    }x.restore();
  }
  function resource(x,o,t,near){
    const {x:a,y:b,type,cool}=o;
    oval(x,a+5,b+3,type==='glass'?22:16,7,'#425b4a66');
    if(cool>0){oval(x,a,b,9,3,'#a08d61','#6f8b62',1);return;}
    if(type==='glass'){
      oval(x,a,b,24,12,'#344d49','#e8ca90',1.1);
      for(let i=0;i<8;i++){const a1=i*TAU/8;oval(x,a+23*Math.cos(a1),b+10*Math.sin(a1),3,2,'#b09f77');}
    }
    if(near)oval(x,a,b+1,22,10,null,'#fff3b9',1.7);
    if(type==='reed'){token(x,a-8,b,'reed',1.11);token(x,a+6,b+2,'reed',1.06);}
    else if(type==='fruit'){oval(x,a,b-6,17,14,'#647e53','#44634f',1);oval(x,a-4,b-13,11,8,'#90a768');token(x,a,b+3,'fruit',.94);}
    else if(type==='flint'){token(x,a-6,b,'flint',1.06);token(x,a+8,b+4,'flint',.58);}
    else {token(x,a,b-4+Math.sin(t*3)*2,'glass',1.15);const f=(t%2)/2;oval(x,a+12,b-28-f*11,1+f,1+f,'#d5ffdc');}
  }
  function fire(x,o,t,active){
    const a=o.x,b=o.y,ft=Math.sin(t*20);
    oval(x,a+4,b+5,31,12,'#423f38a1');
    for(let i=0;i<10;i++){const w=i*TAU/10;oval(x,a+22*Math.cos(w),b+9*Math.sin(w),5.4,3.5,i%3?'#b8aa8b':'#d3bb92','#645b51',1);}
    line(x,[[a-14,b-4],[a+12,b+3]],'#75503e',5);line(x,[[a+13,b-6],[a-11,b+3]],'#906044',5);
    if(!active){oval(x,a,b-2,6,3,'#6e493d');return;}
    x.save();x.translate(a,b);
    const flame=new Path2D();flame.moveTo(-13,-5);flame.bezierCurveTo(-21,-18,-7,-20,-12,-34);flame.quadraticCurveTo(-4,-23,0,-40-ft*5);flame.quadraticCurveTo(2,-29,12,-23);flame.quadraticCurveTo(23,-10,8,-6);flame.closePath();
    x.fillStyle='#f48851';x.shadowColor='#ff995f';x.shadowBlur=14;x.fill(flame);x.shadowBlur=0;
    poly(x,[[-6,-8],[-10,-16],[-4,-24],[0,-34+ft*2],[1,-22],[7,-26],[10,-15],[5,-8]],'#ffdc86');oval(x,0,-10,5,4,'#fff3bf');x.restore();
    for(let i=0;i<10;i++){const f=(t*.73+i*.119)%1;oval(x,a+Math.sin(i+t*3)*f*14,b-15-f*46,1.8-f,1.8-f,i%2?'#ffdb86':'#f68d66');}
  }
  function wall(x,o){const a=o.x,b=o.y;oval(x,a+4,b+6,30,8,'#3d51487c');
    for(let i=-4;i<=4;i++){const r=a+i*6;poly(x,[[r-3,b+4],[r-3,b-22+(i%3)*2],[r,b-29+(i%3)*2],[r+2,b-24],[r+3,b+4]],i%2?'#af9361':'#c3ac74','#69573e',1);}
    line(x,[[a-27,b-14],[a+25,b-14]],'#446852',3);line(x,[[a-24,b-9],[a+24,b-9]],'#4e6b51',2);
  }
  function bell(x,o,t,charge){const a=o.x,b=o.y;
    oval(x,a+10,b+5,43,15,'#2f49497a');oval(x,a,b+4,37,15,'#738473','#d9bd86',2);oval(x,a,b+1,29,11,'#426b61','#b8c79e',1.5);
    for(const s of [-1,1]){const d=a+s*22;poly(x,[[d-5,b+2],[d-5,b-57],[d,b-71],[d+6,b-56],[d+5,b+4]],'#9c815c','#463f3a',2);line(x,[[d-2,b],[d-2,b-55]],'#d7b77a',2);}
    poly(x,[[a-27,b-54],[a-23,b-66],[a+24,b-66],[a+28,b-54]],'#c3a676','#4d5144',2);
    line(x,[[a,b-54],[a,b-45]],'#84a99b',3);
    x.save();x.translate(a,b-41);x.rotate(Math.sin(t*5)*.12*(charge?1:.25));
    poly(x,[[-2,-7],[7,-1],[9,13],[16,20],[-16,20],[-9,13],[-7,-2]],'#71afa0','#d5f0bb',2);poly(x,[[-3,-4],[1,18],[-13,18],[-6,10]],'#a0dac0');oval(x,0,22,4,4,'#d4dca1');x.restore();
  }
  function hero(x,p,t,moving,swing){const a=p.x,b=p.y,bob=moving?Math.sin(t*17)*2.9:Math.sin(t*3)*.8;
    oval(x,a+3,b+3,19,8,'#253f3c9c');
    oval(x,a,b,19,8,null,'#ffebae',1.5);
    x.save();x.translate(a,b+bob);if(p.fx<-.16)x.scale(-1,1);
    const stride=moving?Math.sin(t*19)*4:0;
    line(x,[[-5,-12],[-6-stride,-1]],'#2a4650',6);line(x,[[6,-12],[6+stride,0]],'#2c4650',6);
    line(x,[[-8-stride,-1],[-3-stride,-1]],'#e4bb82',2);line(x,[[5+stride,0],[9+stride,0]],'#e4bb82',2);
    poly(x,[[-13,-17],[-11,-32],[1,-40],[10,-32],[12,-12],[2,-15],[-6,-11]],'#f0b660','#4f5550',2.2);
    poly(x,[[-10,-29],[-6,-35],[-1,-33],[-4,-13],[-9,-13]],'#ffd583');
    oval(x,3,-35,8,9,'#d8a286','#553d39',1.4);poly(x,[[-7,-36],[-10,-41],[-1,-51],[9,-44],[12,-36],[3,-38]],'#edc67f','#6f5744',1.5);
    line(x,[[-8,-30],[-19,-25],[-20,-19],[-27,-17]],'#c86855',3.5);line(x,[[4,-30],[10,-33],[16,-32]],'#cd6957',2);
    line(x,[[9,-24],[17,-19],[21,-18]],'#e2a874',4);line(x,[[20,-10],[22,-29]],'#715142',2.8);poly(x,[[19,-24],[20,-33],[27,-35],[30,-30],[26,-25]],'#bfd5b8','#415955',1.3);
    x.restore();
    if(swing>0){x.save();x.translate(a,b-15);x.rotate(Math.atan2(p.fy,p.fx));x.strokeStyle='#ffe7a4';x.lineWidth=4;x.beginPath();x.arc(0,0,39,-.75,.75);x.stroke();x.restore();}
  }
  function skitter(x,o,t){const a=o.x,b=o.y,w=Math.sin(t*30+o.x)*5;x.save();x.translate(a,b);x.scale(o.big?1.28:1,o.big?1.28:1);
    oval(x,0,5,27,9,'#10293892');
    for(const s of [-1,1])for(let i=0;i<3;i++){const d=i*8;line(x,[[s*8,-7-d/3],[s*(22+d*.25),-12+d*.25+w*s],[s*(27+d*.22),2+d*.14-w*s]],'#4f383f',3.5);line(x,[[s*13,-9-d/3],[s*(21+d*.22),-12+d*.25+w*s]],'#e38770',1.8);}
    poly(x,[[-17,-2],[-14,-17],[-5,-25],[8,-22],[18,-14],[17,-2],[6,3],[-7,3]],'#a65859','#3d3545',2);
    poly(x,[[-14,-17],[-5,-25],[8,-22],[13,-15],[1,-10]],'#e19379');line(x,[[0,-22],[2,-15],[-1,-10]],'#fff0a1',1.4);
    for(const s of [-1,1]){oval(x,s*6,-7,2.6,1.8,'#fff3ae');poly(x,[[s*15,-6],[s*30,-17],[s*34,-12],[s*28,-4],[s*22,-2]],'#db856d','#4d4249',1.4);}
    if(o.hp<o.maxHp){x.fillStyle='#3d3b42';x.fillRect(-15,-32,30,3);x.fillStyle='#f18a80';x.fillRect(-15,-32,30*o.hp/o.maxHp,3);}
    x.restore();
  }
  function glow(x,a,b,r,col){const gg=x.createRadialGradient(a,b,5,a,b,r);gg.addColorStop(0,col);gg.addColorStop(.48,col.slice(0,7)+'45');gg.addColorStop(1,col.slice(0,7)+'00');x.fillStyle=gg;x.fillRect(a-r,b-r,r*2,r*2);}
  function draw(x,s){
    x.drawImage(terrain,0,0);const t=s.time;
    for(let i=0;i<115;i++){const a=(i*97.71+Math.sin(t*.12+i)*22+W)%W,b=(i*81.17+t*(i%3+1)*.7)%H;if(land(a,b))continue;const f=.23+.18*Math.cos(t*1.1+i);x.globalAlpha=f;line(x,[[a-9,b],[a-3,b-1],[a+8,b],[a+16,b-1]],'#d5edd0',1.5);x.globalAlpha=1;}
    const layers=deco.map(it=>({y:it[1],fn:()=>decoDraw(x,it)}));
    const lights=s.built.filter(p=>p.type==='fire'&&p.fuel>0);
    for(const o of s.res)layers.push({y:o.y,fn:()=>resource(x,o,t,s.near===o)});
    for(const o of s.built)layers.push({y:o.y,fn:()=>o.type==='fire'?fire(x,o,t,o.fuel>0):o.type==='wall'?wall(x,o):bell(x,o,t,s.charge)});
    for(const o of s.enemies)layers.push({y:o.y,fn:()=>skitter(x,o,t)});
    layers.push({y:s.p.y,fn:()=>hero(x,s.p,t,s.moving,s.swing)});
    layers.sort((a,b)=>a.y-b.y).forEach(e=>e.fn());
    if(s.night>0){x.fillStyle='rgba(21,33,66,'+(s.night*.56)+')';x.fillRect(0,0,W,H);
      x.globalCompositeOperation='screen';for(const l of lights)glow(x,l.x,l.y-14,115,'#e290537c');
      glow(x,s.p.x,s.p.y-23,55,'#79674272');
      for(const o of s.built.filter(o=>o.type==='bell')){glow(x,o.x,o.y-36,90,'#64ac9d69');}
      for(const o of s.res.filter(o=>o.type==='glass'&&!o.cool))glow(x,o.x,o.y-14,43,'#429f8d61');
      x.globalCompositeOperation='source-over';
      for(const l of lights)fire(x,l,t,true);
      for(const o of s.enemies){x.fillStyle='#ffe09c';for(const xx of [-6,6])oval(x,o.x+xx,o.y-7,1.8,1.35,'#ffcc76');}
      hero(x,s.p,t,s.moving,s.swing);
    }
    for(const l of lights){x.save();x.strokeStyle=s.night?'#ffce7e83':'#f8e2ab95';x.lineWidth=1.35;x.setLineDash([5,8]);x.beginPath();x.ellipse(l.x,l.y,93,67,0,0,TAU);x.stroke();x.restore();}
    if(s.night>.54){
      const mx=188,my=132;
      x.save();x.globalAlpha=s.night*.85;x.globalCompositeOperation='screen';glow(x,mx,my,51,'#5b868b38');x.globalCompositeOperation='source-over';
      const crescent=new Path2D();crescent.moveTo(mx+9,my-14);crescent.bezierCurveTo(mx-25,my-10,mx-17,my+23,mx+9,my+16);crescent.bezierCurveTo(mx-8,my+10,mx-7,my-4,mx+9,my-14);x.fillStyle='#e5e1b1';x.fill(crescent);
      for(let i=0;i<34;i++){const a=137+(i*83.9)%893,b=93+(i*21.3)%60;oval(x,a,b,i%7===0?1.7:.9,i%7===0?1.7:.9,i%5?'#aac9c7':'#f5e3b4');}
      x.restore();
    }
    if(s.surge){const b=s.built.find(o=>o.type==='bell');if(b)for(let i=0;i<3;i++){let r=(t*38+i*43)%130;x.globalAlpha=(1-r/130)*.55;oval(x,b.x,b.y-25,r,r*.66,null,'#d1ffda',1.5);x.globalAlpha=1;}}
    if(s.build&&s.pointer){
       const p=s.pointer;oval(x,p.x,p.y,22,12,'#101e2b63',s.canBuild?'#efffbd':'#ffa49a',2);line(x,[[p.x-6,p.y],[p.x+6,p.y]],s.canBuild?'#ffffc7':'#ffa49a',1.5);
       line(x,[[p.x,p.y-6],[p.x,p.y+6]],s.canBuild?'#ffffc7':'#ffa49a',1.5);
    }
    for(const f of s.fx){x.globalAlpha=clamp(f.life,0,1);x.font='bold 15px Arial';x.textAlign='center';x.strokeStyle='#243936';x.lineWidth=3;x.strokeText(f.word,f.x,f.y);x.fillStyle=f.color;x.fillText(f.word,f.x,f.y);x.globalAlpha=1;}x.textAlign='start';
    if(s.flash){x.fillStyle='rgba(191,61,61,'+s.flash*.4+')';x.fillRect(0,0,W,H);}
  }
  return {W,H,land,draw};
})();
