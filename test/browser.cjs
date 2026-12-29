// Prueba de integración con la interfaz visible, sin leer el estado guardado.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:8158/';
const width=Number(process.argv[3])||1366;
const days=['Lunes','Martes','Miércoles','Jueves','Viernes'];
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||'msedge'});
 try {
  const page=await browser.newPage({viewport:{width,height:width<600?812:768},reducedMotion:'reduce'});
  const failures=[];
  page.on('pageerror',err=>failures.push(err.message));
  page.on('response',r=>{if(r.status()>=400)failures.push(r.url())});
  page.setDefaultTimeout(5000);
  const get=q=>page.locator(q);
  const click=q=>get(q).click();
  const point=id=>click('[data-point="'+id+'"] .target >> nth=0');
  const pair=async (a,b)=>{await point(a);await point(b)};
  const txt=q=>get(q).innerText();
  const shot=name=>process.env.CAPTURE?page.screenshot({path:'.qa/'+name+width+'.png',fullPage:true}):null;
  assert.equal((await page.goto(base)).status(),200);
  await page.waitForSelector('#visitor[src]');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  assert.equal(await get('#audio').getAttribute('aria-pressed'),'false');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  assert.equal(await txt('#title'),'Cómo jugar');
  await page.keyboard.press('Escape');
  await click('#book');await click('#close');
  await click('#pause');await click('#body .red');await click('#body .amber');
  await click('#mark');
  await point('dni-id');await point('form-name');
  assert.match(await txt('#guide'),/no se comparan/);
  await click('#undo');await pair('form-name','dni-name');
  await click('.line:first-child');
  assert.equal(await get('.flagged').count(),3);
  assert.equal(await get('#deal').isVisible(),false);
  await click('#accept');await click('#body .green');
  await page.reload();
  assert.equal(await txt('#count'),'1 / 5');
  await click('#next');
  let offers=0;
  for(let day=0;day<5;day++){
    for(let i=day===0?1:0;i<5;i++){
      assert.equal(await txt('#day'),'Día 0'+(day+1));
      const wrong=[];
      const fields=await get('#paper b').allInnerTexts();
      if(fields[1].toUpperCase()!==(await txt('#first'))+' '+(await txt('#surname')))wrong.push('name');
      if(fields[2]!==await txt('#dni'))wrong.push('id');
      if(!fields[3].trim())wrong.push('sign');
      if(day===4&&i===0)await shot('viernes');
      for(let j=0;j<day;j++){
        await click('#tabs button[data-index="'+(j+1)+'"]');
        if(await get('.missing').count())wrong.push('miss'+j);
        else if(await txt('#paper b:last-of-type')!==[days[day],'Activa','Presente','Sur'][j])wrong.push('bad'+j);
      }
      assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
      if(!wrong.length)await click('#accept');
      else{
        for(const key of wrong){
          const j=Number(key.at(-1));
          if(day)await click('#tabs button[data-index="'+(Number.isInteger(j)?j+1:0)+'"]');
          await click('#mark');
          const [a,b]=({id:['dni-id','form-id'],name:['dni-name','form-name'],sign:['rule-sign','form-sign']})[key]||['rule-'+j,'extra-'+j];
          await point(i%2?a:b);
          await get('[data-point="'+(i%2?b:a)+'"] .target').first().hover();
          if(day===0&&i===1)await shot('inspeccion');
          await point(i%2?b:a);
          if(day===0&&i===1){
            await shot('frases');
            await get('#words').fill('Mirá este dato, no está en regla.');
            await click('#own button');
            assert.match(await txt('#said'),/Mirá este dato/);
          }else await get('.line').nth(i%2).click();
          if(await get('#deal').isVisible()){
            offers++;
            if(day===0){await shot('coima');await page.reload();await page.waitForSelector('#deal:not([hidden])')}
            await click('#refuse');
          }
        }
        await click('#reject');await click('#body .red');
      }
      assert.match(await txt('#verdict'),/correcta!/);
      if(day===3&&i===1)await shot('sello');
      await click('#next');
    }
    console.log(days[day], '5/5');
    if(day===4)assert.match(await txt('#body'),/25 de 25/);
    await click('#body .btn');
  }
  assert.equal(offers,5);
  await click('#reject');await pair('rule-sign','form-sign');await click('.line:first-child');
  await click('#reject');await click('#body .red');
  for(let i=0;i<5;i++){
    await click('#next');
    if(await get('dialog[open]').count())break;
    await click('#accept');
  }
  assert.match(await txt('#title'),/cerró/);
  await click('#body .btn');
  assert.equal(await txt('#count'),'0 / 5');
  await click('#pause');await click('#body .red');await click('#body .red');
  assert.equal(await txt('#number'),'A-001');
  await click('#accept');await click('#next');
  const values=await get('#paper b').allInnerTexts();
  await click('#mark');
  if(!values[3].trim())await pair('form-sign','rule-sign');
  else if(values[2]!==await txt('#dni'))await pair('form-id','dni-id');
  else await pair('form-name','dni-name');
  await click('.line:first-child');
  await click('#take');
  assert.equal(await txt('.seal'),'APROBADO');
  assert.match(await txt('#verdict'),/Cobraste|descubrieron/);
  const verdict=await txt('#verdict');
  await page.reload();
  await page.waitForSelector('#verdict:not(:empty)');
  assert.equal(await txt('#verdict'),verdict);
  assert.deepEqual(failures,[]);
  console.log(width,'OK · controles, recarga, semana completa, derrota y reinicio');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
