const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||'msedge'});
 try{
   const page=await browser.newPage({reducedMotion:'no-preference',viewport:{width:1280,height:720}});
   await page.goto(process.argv[2]||'http://127.0.0.1:8158/');
   await page.waitForSelector('#visitor[src]');
   await page.evaluate(()=>{
     window.stepsSeen=[];
     addEventListener('animationstart',e=>{
       if(['leaving','arriving'].includes(e.animationName))
         stepsSeen.push([e.animationName,document.querySelector('main').inert,document.querySelector('#number').textContent]);
     });
   });
   await page.click('#accept');
   await page.click('#next');
   for(const phase of ['leaving','arriving']){
     await page.waitForSelector('main[data-walk="'+phase+'"]');
     await page.waitForTimeout(210);
     if(process.env.CAPTURE)await page.screenshot({path:'.qa/'+phase+'.png'});
     await page.mouse.click(1020,675);
   }
   await page.waitForSelector('main:not([inert]) #mark');
   assert.deepEqual(await page.evaluate(()=>stepsSeen),[['leaving',true,'A-001'],['arriving',true,'A-002']]);
   assert.equal(await page.innerText('#count'),'1 / 5');
   assert.equal(await page.innerText('#name'),'Raúl Benítez');
   await page.click('#mark');
   await page.click('#pause');await page.click('#body .red');await page.click('#body .red');
   assert.ok(await page.isVisible('#mark'));
   assert.equal(await page.innerText('#count'),'0 / 5');
   console.log('Salida, entrada, bloqueo durante los pasos y reinicio en inspección OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
