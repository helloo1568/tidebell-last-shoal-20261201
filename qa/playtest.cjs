/* Playwright acceptance: all gameplay changes use actual keyboard/mouse actions. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..');
const captures=process.env.CAPTURE==='1';
const shotDir=path.join(root,'screenshots');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try {
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,offline:true});
 const failures=[],requests=[];
 page.on('pageerror',e=>failures.push(e.message));
 page.on('console',msg=>{if(msg.type()==='error')failures.push(msg.text());});
 page.on('request',request=>requests.push(request.url()));
 await page.clock.install({time:new Date('2026-12-01T12:00:00Z')});
 await page.goto(pathToFileURL(path.join(root,'game','index.html')).href);
 await page.clock.pauseAt(new Date('2026-12-01T12:00:02Z'));
 assert.equal(await page.title(),'Tidebell · The Last Shoal');
 const state=()=>page.locator('#world').evaluate(e=>({...e.dataset}));
 const run=ms=>page.clock.runFor(ms);
 const key=async code=>{await page.keyboard.press(code);await run(90);};
 const coord=async(x,y)=>{
  const b=await page.locator('#sea').boundingBox();return [b.x+x*b.width/1120,b.y+y*b.height/770];
 };
 const click=async(x,y)=>{await page.mouse.click(...await coord(x,y));await run(100);};
 async function go(x,y){
   // Two-axis land route; no positioning through the page context.
   let t=await state();
   const dx=x-t.x,dy=y-t.y;
   if(Math.abs(dx)>7&&Math.abs(dy)>7){
     const kx=dx>0?'d':'a',ky=dy>0?'s':'w';
     await page.keyboard.down(kx);await page.keyboard.down(ky);
     await run(Math.round(Math.min(Math.abs(dx),Math.abs(dy))*Math.SQRT2/147*1000));
     await page.keyboard.up(kx);await page.keyboard.up(ky);await run(85);t=await state();
   }
   for(const [prop,dest,neg,pos] of [['x',x,'a','d'],['y',y,'w','s']]){
     const d=dest-Number(t[prop]); if(Math.abs(d)>3){const k=d>0?pos:neg;await page.keyboard.down(k);await run(Math.round(Math.abs(d)/147*1000));await page.keyboard.up(k);await run(85);}
     t=await state();
   }
   assert.ok(Math.hypot(t.x-x,t.y-y)<13,'blocked at '+JSON.stringify(t)+' trying '+[x,y]);
 }
 function value(id){return page.locator('#'+id).textContent().then(Number);}
 async function gather(x,y,id,approachX=x,approachY=y){await go(approachX,approachY);const before=await value(id);await key('e');assert.ok(await value(id)>before,'gather '+id+' at '+[x,y]);}
 async function build(n,x,y){const before=+(await state()).builds;await key(String(n));await click(x,y);assert.equal(+(await state()).builds,before+1,'build '+n+' at '+[x,y]);}
 async function shoot(name){if(captures){fs.mkdirSync(shotDir,{recursive:true});await page.screenshot({path:path.join(shotDir,name),type:'jpeg',quality:86});}}
 assert.equal((await state()).mode,'ready');
 await page.locator('#start').click();
 assert.equal((await state()).mode,'play');
 await page.locator('#sound').click(); assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'true');
 await gather(542,410,'reed',537,419);
 await gather(597,396,'flint',587,397);
 await go(552,441);
 await build(1,548,483);
 assert.equal(await value('reed'),0);
 await gather(579,434,'reed',583,435);
 await build(2,613,453);
 await gather(630,384,'reed',628,385);
 await gather(657,410,'flint',657,411);
 await gather(687,407,'fruit',683,407);
 await go(632,438);
 await shoot('02-low-tide.jpg');
 await go(519,441);
 await go(345,434);await go(220,379);
 await go(178,369);await go(149,355);await go(119,347);
 await gather(100,347,'glass',101,348);
 assert.equal(await value('glass'),1);
 await go(120,347);await go(153,356);await go(178,366);await go(226,379);
 await go(488,556);
 await go(487,583);await go(490,618);await go(494,643);
 await gather(502,660,'glass',502,660);
 assert.equal(await value('glass'),2);
 await shoot('03-glass-bank.jpg');
 await go(494,641);await go(490,607);await go(489,583);await go(488,552);
 await go(538,444);
 await build(3,566,409);
 assert.equal(await value('glass'),0);
 const before=+(await state()).seconds;await key('p');assert.equal((await state()).mode,'pause');await run(1100);
 assert.ok(+(await state()).seconds-before<.18);
 await key('p');assert.equal((await state()).mode,'play');
 const food=await value('hunger');await key('f');assert.ok(await value('hunger')>food);
 await go(549,432);
 const s=await state();await run(Math.max(0,57200-Number(s.seconds)*1000));
 assert.equal((await state()).surge,'true');
 await shoot('01-storm-surge.jpg');
 for(let i=0;i<23;i++){
   let q=await state();if(q.mode!=='play')break;
   for(const [xx,yy] of [[585,398],[515,410],[602,451],[531,478]]){await click(xx,yy);await run(310);}
   if(await value('health')<70 && await value('fruit')>0)await key('f');
 }
 assert.equal((await state()).mode,'win','survive full rescue: '+JSON.stringify(await state())+' log: '+await page.locator('#log').innerText());
 assert.ok(+(await state()).gathers>=8);assert.equal(+(await state()).builds,3);
 await shoot('04-rescue.jpg');
 const victory=await state();
 await page.locator('#start').click();assert.equal((await state()).mode,'play');assert.equal(+(await state()).builds,0);
 // A fresh unmaintained watch must eventually fail.
 await run(145000);
 assert.equal((await state()).mode,'lose');
 assert.ok(requests.every(url=>url.startsWith('file:')||url.startsWith('data:')),requests.join('\n'));
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify({chrome:browser.version(),networkRequests:requests.filter(url=>/^https?:/.test(url)).length,victory,loss:(await state()).mode,errors:failures},null,2));
 } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
