import {days,extras,createWeek,resolve,errors,reasons} from './game.mjs';
const $=id=>document.getElementById(id);
import {assignOffers,acceptDeal,proposal,pesos,answer,conversation,compare,evidence} from './inspection.mjs';
const emptyAccount=()=>({taken:0,caught:0,cash:0});
const balance=()=>state.ledger.reduce((n,v)=>n+v.cash,0);
const key='ventanilla03-v1';
const fresh=()=>({week:assignOffers(createWeek()),ledger:days.map(emptyAccount),day:0,i:0,scores:[0,0,0,0,0],marks:[],result:null});
let state, sound=true, ctx, tab=0;
try {
  sound=localStorage.getItem(key+'-sound')!=='off';
  state=JSON.parse(localStorage.getItem(key));
  if(!state?.week[state.day][state.i]) state=null;
} catch {state=null}
state??=fresh();
if(!state.ledger){
  state.ledger=days.map(emptyAccount);
  assignOffers(state.week);
}
function save(){
  try {
    localStorage.setItem(key,JSON.stringify(state));
    localStorage.setItem(key+'-sound',sound?'on':'off');
  } catch { /* Con almacenamiento bloqueado se juega en memoria. */ }
}
function effect(type='tap'){
  if(!sound || !window.AudioContext)return;
  ctx??=new AudioContext();
  if(ctx.state==='suspended')ctx.resume();
  // Un golpe de sello, un botón mecánico o el timbre del turnero.
  const stamp=type==='stamp',bell=type==='bell';
  const duration=stamp?.14:bell?.22:.06;
  const src=ctx.createOscillator(),gain=ctx.createGain();
  const now=ctx.currentTime;
  src.type=bell?'sine':'triangle';
  src.frequency.setValueAtTime(bell?840:stamp?165:460,now);
  if(!bell)src.frequency.exponentialRampToValueAtTime(stamp?32:145,now+duration);
  gain.gain.setValueAtTime(stamp?.45:.11,now);
  gain.gain.exponentialRampToValueAtTime(.001,now+duration);
  src.connect(gain).connect(ctx.destination);src.start();src.stop(now+duration);
}
const pad=n=>String(n).padStart(2,'0');
const person=()=>state.week[state.day][state.i];
const processed=()=>state.i+Number(!!state.result);
const mistakes=()=>processed()-state.scores[state.day]-state.ledger[state.day].taken+state.ledger[state.day].caught;
const done=()=>processed()===5||mistakes()>=3;
function soundIcon(){
  $('audio').setAttribute('aria-pressed',String(sound));
  $('audio').firstChild.src='assets/'+(sound?'sonido':'silencio')+'.png';
}
const baseRules=['Nombre y DNI deben coincidir en ambos papeles.','La solicitud debe estar firmada.'];
const rules=()=>[...baseRules,...extras.slice(0,state.day).map(v=>v[3])];
const list=arr=>'<ul>'+arr.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
function render(){
  const {day,i,marks,result}=state;
  const p=person();
  soundIcon();
  $('day').textContent='Día '+pad(day+1);
  $('hour').textContent=pad(8+processed())+':00';
  $('count').textContent=processed()+' / 5';
  $('lives').innerHTML=[0,1,2].map(j=>'<img alt="" src="assets/vida.png" class="'+(j>=3-mistakes()?'lost':'')+'">').join('');
  $('lives').setAttribute('aria-label',(3-mistakes())+' vidas');
  $('number').textContent='A-'+String(1+day*5+i).padStart(3,'0');
  $('name').textContent=p.name;
  $('visitor').src=$('photo').src='assets/persona'+p.avatar+'.png';
  const select=lines=>lines[(i+day)%lines.length];
  $('wallet').textContent=pesos(balance());
  $('wallet').hidden=!balance();
  $('said').hidden=true;
  $('speech').textContent=result?
    result.bribe?(result.caught?'¡Uh! ¿La supervisora vio todo?':'Gracias. Acá no pasó nada, ¿eh?'):
    result.approved?select(['¡Gracias! Que tengas un lindo día.','¡Por fin! Ahora sí me voy a casa.','¡Listo! Justo llego al colectivo.','Me salvaste la mañana. Gracias.']):
    result.correct?select(['Voy a corregirlo y vuelvo.','Bueno, otra vez a hacer la fila.','¿Mañana atienden a la misma hora?','Qué macana. Hasta mañana.']):
    select(['¿Seguro? Voy a consultar en informes.','¿Me pasás con tu supervisora?']):
    state.offered?proposal(p):state.reply||p.speech;
  $('ruleDay').textContent='Día '+pad(day+1);
  showRules();
  const [first,...last]=p.name.split(' ');
  $('surname').textContent=last.join(' ');
  $('first').textContent=first;
  $('dni').textContent=p.id;
  paper();
  targets();
  $('deal').hidden=!state.offered;
  if(state.offered)$('price').textContent=pesos(p.deal.amount);
  $('actions').hidden=!!result||inspecting||!!state.offered;
  $('feedback').hidden=!result;
  $('mark').lastElementChild.textContent=marks.length?'Errores ('+marks.length+')':'Marcar error';
  if(result){
    $('verdict').innerHTML='<strong>'+(result.bribe?(result.caught?'¡Te descubrieron!':'Cobraste '+pesos(result.paid)+'.'):result.correct?'¡Decisión correcta!':'Decisión incorrecta. Perdés una vida.')+'</strong> '+result.message;
    $('next').textContent=done()?'Ver cierre':'Siguiente';
  }
  save();
}
function paper(){
  const p=person(),{result,day}=state;
  const tabs=['Solicitud',...extras.slice(0,day).map(x=>x[0])];
  $('tabs').innerHTML=day?tabs.map((t,j)=>'<button class="'+(j&&state.marks.some(k=>k.endsWith(j-1))?'observed':'')+'" aria-pressed="'+(j===tab)+'" data-index="'+j+'">'+t+'</button>').join(''):'';
  const field=(k,v,style='')=>{
    const point=tab?(k===extras[tab-1][2]?'extra-'+(tab-1):null):({Titular:'form-name',DNI:'form-id',Firma:'form-sign'})[k];
    return '<div class="field">'+k+'</div><b class="'+style+'"'+(point?' data-point="'+point+'"':'')+'>'+v+'</b>';
  };
  let s;
  if(tab===0){
    const {name,id,sign}=p.data;
    s='<h2>Solicitud de trámite</h2>'+field('Trámite',p.type)+field('Titular',name)+field('DNI',id)+field('Firma',sign?name[0]+'. '+name.split(' ').slice(1).join(' '):'<span aria-label="Sin firma" role="img"></span>','signed')+'<div class="stamp" aria-hidden="true">ANSES</div>';
  }else{
    const j=tab-1, value=p.papers[j];
    const [,title,label]=extras[j];
    s='<h2>'+title+'</h2>'+(value?field('Titular',p.name)+field('DNI',p.id)+field(label,value)+'<div class="stamp" aria-hidden="true">ANSES</div>':'<div class="missing" data-point="extra-'+j+'">Sin presentar</div>');
  }
  if(result)s+='<div class="seal '+(result.approved?'':'denied')+'">'+(result.approved?'APROBADO':'RECHAZADO')+'</div>';
  $('paper').innerHTML=s;
}
function modal(title,html,buttons=[],locked=false){
  $('title').textContent=title;
  $('body').innerHTML=html;
  $('close').hidden=locked;
  $('dialog').oncancel=e=>{if(locked)e.preventDefault()};
  buttons.forEach(([label,fn,color='amber'])=>{
    const b=document.createElement('button');
    b.className='btn '+color;b.textContent=label;
    b.onclick=()=>{$('dialog').close();fn?.()};
    $('body').append(b);
  });
  if(!$('dialog').open)$('dialog').showModal();
}
const instructions=()=>'<p>'+days[state.day]+', día '+(state.day+1)+'</p><p>Pedí DNI y solicitud'+(state.day?', además de los papeles de hoy.':'.')+'</p>'+list(rules());
let inspecting=false, firstPoint=null, preview=null;
const pointLabel={
  'dni-id':'Número del DNI','dni-name':'Nombre del DNI','form-id':'DNI de la solicitud',
  'form-name':'Titular de la solicitud','rule-sign':'Regla de firma','form-sign':'Firma de la solicitud'
};
extras.forEach(([label],j)=>{
  pointLabel['extra-'+j]=label;
  pointLabel['rule-'+j]='Regla de '+label;
});

function showRules(){
  const day=state.day;
  const active=tab?tab-1:day-1;
  const regular=['DNI y solicitud obligatorios.','Nombre y DNI deben coincidir.','Solicitud firmada.'];
  if(day)regular.splice(0,3,'Nombre y DNI coincidentes.','Solicitud firmada.',extras[active][3]);
  const entries=inspecting?[
    ['','Compará nombre y DNI.'],['rule-sign','Solicitud firmada.'],
    ...(day?[['rule-'+active,active===0?'Turno para el '+days[day].toLowerCase()+'.':extras[active][3]]]:[])
  ]:regular.map((t,i)=>[i===(day?1:2)?'rule-sign':day&&i===2?'rule-'+active:'',t]);
  $('rules').innerHTML=entries.map(([point,t])=>'<li'+(point?' data-point="'+point+'"':'')+'>'+t+'</li>').join('');
  $('book').textContent=day?'Ver las '+rules().length+' reglas':'Ver todo';
}

function drawThread(){
  const svg=$('thread');
  const find=id=>document.querySelector('[data-point="'+id+'"]');
  const a=find(firstPoint),b=find(preview);
  svg.hidden=!inspecting||!a||!b||a===b;
  if(svg.hidden)return;
  const center=el=>{
    const box=el.getBoundingClientRect();
    return [box.left+box.width/2,box.top+box.height/2];
  };
  const [x,y]=center(a),[u,v]=center(b);
  const path='M'+x+' '+y+' Q'+((x+u)/2+Math.min(100,Math.abs(y-v)*.45))+' '+(Math.min(y,v)+Math.abs(y-v)/2-32)+' '+u+' '+v;
  for(const line of svg.querySelectorAll("path"))line.setAttribute('d',path);
}

function targets(){
  const all=evidence(person(),state.day);
  const marked=all.filter(row=>state.marks.includes(row.key));
  for(const node of document.querySelectorAll('[data-point]')){
    const id=node.dataset.point;
    const flagged=marked.some(row=>row.a===id||row.b===id);
    node.classList.toggle('flagged',flagged);
    node.classList.toggle('picked',id===firstPoint);
    let btn=node.querySelector('.target');
    if(!inspecting){btn?.remove();continue}
    if(!btn){
      btn=document.createElement('button');
      btn.className='target';
      btn.setAttribute('aria-label',pointLabel[id]+' · '+(node.textContent||'En blanco'));
      btn.onclick=()=>pick(id);
      btn.onpointerenter=btn.onfocus=()=>{preview=id;drawThread()};
      btn.onpointerleave=btn.onblur=()=>{preview=null;drawThread()};
      node.append(btn);
    }
    btn.setAttribute('aria-pressed',String(firstPoint===id));
  }
  $('undo').hidden=!state.marks.length&&!firstPoint;
  $('guide').textContent=firstPoint?'2. '+pointLabel[firstPoint]+' · Marcá el otro dato o su regla.':
    tab?'1. Compará el papel con el reglamento.':'1. Marcá un dato del DNI, la solicitud o el reglamento.';
  drawThread();
}

function inspect(on){
  inspecting=on;firstPoint=null;preview=null;
  $('desk').classList.toggle('inspecting',on);
  $('actions').hidden=on||!!state.result||state.offered;
  $('inspect').hidden=!on;
  showRules();targets();
  if(on)$('desk').querySelector('.target')?.focus({preventScroll:true});
  else if(!$('actions').hidden)$('mark').focus({preventScroll:true});
}

function pick(id){
  if(!inspecting)return;
  if(!firstPoint||id===firstPoint){
    firstPoint=firstPoint?null:id;
    targets();return;
  }
  const row=compare(person(),state.day,firstPoint,id);
  if(!row){
    $('guide').textContent='Esos datos no se comparan. Probá con otro campo.';
    return;
  }
  if(state.marks.includes(row.key)){
    removeMark(row.key);return;
  }
  preview=id;drawThread();
  const lines=conversation(row.key,person());
  modal('¿Qué le decís a '+person().name.split(' ')[0]+'?',
    '<div class="evidence"><span></span><span></span></div><div class="lines"></div>'+
    '<form id="own"><label for="words">O decilo con tus palabras</label><div><input id="words" maxlength="100" required autocomplete="off" placeholder="Escribí tu observación"><button class="btn amber">Decir</button></div></form>');
  const spans=document.querySelectorAll('.evidence span');
  spans[0].textContent=row.left;spans[1].textContent=row.right;
  lines.slice(0,2).forEach((line,i)=>{
    const b=document.createElement('button');
    b.className='line';b.textContent='«'+line+'»';
    b.onclick=()=>inform(row.key,i,line);
    document.querySelector('.lines').append(b);
  });
  $('own').onsubmit=e=>{
    e.preventDefault();
    if($('words').value.trim())inform(row.key,2,$('words').value.trim());
  };
}

function removeMark(key){
  state.marks=state.marks.filter(k=>k!==key);
  state.reply='A ver, revisémoslo de nuevo.';
  firstPoint=null;preview=null;
  render();
  $('guide').textContent='Marca retirada. Podés comparar otros datos.';
}

function inform(key,tone,phrase){
  dialog.close();
  const p=person();
  state.marks.push(key);
  state.reply=answer(p,state.day,key,tone);
  if(p.deal&&!state.declined&&errors(p,state.day).includes(key)){
    state.offered=true;
  }
  inspect(false);render();
  // La frase libre se muestra solo durante este intercambio y nunca se guarda.
  $('said').textContent='Vos · «'+phrase+'»';
  $('said').hidden=false;
  if(state.offered)$('refuse').focus({preventScroll:true});
  window.scrollTo(0,0);
}

function offerDecision(accept){
  if(!state.offered||state.result)return;
  state.offered=false;
  if(accept){decide(true,true);return}
  state.declined=true;
  state.reply=['Está bien, me guardo la plata.','Bueno, no dije nada.','Perdón. ¿Qué me falta entonces?'][person().avatar%3];
  render();$('mark').focus({preventScroll:true});
}
function decide(approved,bribe=false){
  if(state.result||changing)return;
  effect('stamp');
  state.result=bribe?acceptDeal(person().deal):resolve(person(),state.day,approved,state.marks);
  if(state.result.correct)state.scores[state.day]++;
  if(bribe){
    const ledger=state.ledger[state.day];
    ledger.taken++;
    if(state.result.caught)ledger.caught++;
    ledger.cash+=state.result.paid;
  }
  tab=0;render();$('next').focus({preventScroll:true});
}
function summary(){
  const taken=state.ledger.reduce((n,v)=>n+v.taken,0);
  const caught=state.ledger.reduce((n,v)=>n+v.caught,0);
  return taken?'<p>Coimas aceptadas: '+taken+'. Descubiertas: '+caught+'. Plata en el bolsillo: '+pesos(balance())+'.</p>':'';
}
function reset(){state=fresh();tab=0;inspect(false);render();window.scrollTo(0,0)}
function advance(){
  if(changing||!state.result)return;
  if(done()){
    const failed=mistakes()>=3;
    const score=state.scores[state.day];
    const total=state.scores.reduce((a,b)=>a+b,0);
    if(failed){
      modal('Se cerró la ventanilla','<p>Perdiste tres vidas. La supervisora te pide repetir el día '+(state.day+1)+'.</p><p>Acertaste '+score+' de '+processed()+' decisiones. Se anulan los cobros de hoy.</p>',[['Repetir el día',()=>changeTurn(()=>{
        state.week[state.day]=assignOffers(createWeek())[state.day];state.scores[state.day]=0;
        state.ledger[state.day]=emptyAccount();state.i=0;
      })]],true);
    }else if(state.day===4){
      modal('¡Terminaste la semana!','<p>Atendiste 25 turnos. Acertaste '+total+' de 25 decisiones.</p>'+list(days.map((x,i)=>x+' · '+state.scores[i]+' de 5'))+summary()+'<p>¡Se acabó la fila! Ahora sí, unos mates.</p>',[['Jugar de nuevo',()=>changeTurn(()=>{state=fresh()})]],true);
    }else{
      modal('Cierre del día '+(state.day+1),'<p>Atendiste 5 turnos y acertaste '+score+' decisiones.</p>'+summary()+'<h2>'+days[state.day+1]+' · Nuevo requisito</h2><p>'+extras[state.day][1]+'. '+extras[state.day][3]+'</p><p>Revisá las pestañas de la solicitud. Siguen vigentes las reglas anteriores y recuperás las tres vidas.</p>',[['Empezar día '+(state.day+2),()=>changeTurn(()=>{state.day++;state.i=0})]],true);
    }
    return;
  }
  changeTurn(()=>state.i++);
}

let changing=false;
async function changeTurn(update){
  if(changing)return;
  changing=true;
  const main=document.querySelector('main');
  main.inert=true;
  window.scrollTo(0,0);
  // Esperar solo el paso del personaje, nunca la respiración en bucle.
  async function walk(phase){
    main.dataset.walk=phase;
    const steps=$('visitor').getAnimations().filter(a=>a.animationName===phase);
    await Promise.allSettled(steps.map(a=>a.finished));
  }
  try{
    const queue=state.week[state.day];
    if(state.i<queue.length-1){
      const next=new Image();
      next.src='assets/persona'+queue[state.i+1].avatar+'.png';
    }
    await walk('leaving');
    update();
    state.result=null;state.marks=[];state.reply='';state.offered=false;state.declined=false;
    tab=0;render();effect('bell');
    await walk('arriving');
  }finally{
    delete main.dataset.walk;
    main.inert=false;
    changing=false;
  }
  $('mark').focus({preventScroll:true});
}

const dialog=document.querySelector('dialog');
dialog.id='dialog';
$('close').onclick=()=>dialog.close();
$('tabs').onclick=e=>{
  if(e.target.dataset.index==null)return;
  tab=Number(e.target.dataset.index);paper();showRules();targets();$('tabs').children[tab].focus({preventScroll:true});
};
$('audio').onclick=()=>{sound=!sound;soundIcon();save();if(sound)effect('bell')};
$('book').onclick=()=>modal('Reglamento',instructions(),[['Entendido']]);
$('help').onclick=()=>modal('Cómo jugar','<p>Atendé cinco turnos por día. Con tres errores repetís la jornada.</p><p>Elegí Marcar error y tocá dos puntos. Compará el apellido o el número del DNI con la solicitud. Para una firma ausente, tocá el espacio en blanco y la regla de firma.</p><p>En las otras pestañas, compará el dato o “Sin presentar” con la regla de la izquierda. Elegí cómo explicarlo o escribí tu frase. El juego evalúa las marcas, no el texto.</p><p>Marcá todos los problemas antes de rechazar. Si está todo en orden, aprobá.</p><p>Una coima deja pasar el trámite sin sumar un acierto. Hay una posibilidad en tres de perder el pago y una vida.</p><p>Juego de ficción sin vínculo oficial con ANSES.</p>',[['Entendido']]);
$('pause').onclick=()=>modal('Pausa','<p>'+days[state.day]+' · '+processed()+' de 5 turnos atendidos.</p>'+summary(),[['Continuar'],['Reiniciar semana',()=>modal('¿Reiniciar la semana?','<p>Se perderá el progreso de la partida.</p>',[['Cancelar'],['Reiniciar',reset,'red']]),'red']]);
$('mark').onclick=()=>inspect(true);
$('cancel').onclick=()=>inspect(false);
$('undo').onclick=()=>{if(firstPoint){firstPoint=null;targets()}else removeMark(state.marks.at(-1))};
$('take').onclick=()=>offerDecision(true);
$('refuse').onclick=()=>offerDecision(false);
$('reject').onclick=()=>{
  if(!state.marks.length){inspect(true);$('guide').textContent='Para rechazar, marcá dos datos y explicá el error.';return}
  modal('¿Rechazar el trámite?',list(state.marks.map(k=>reasons[k])),[['Seguir revisando'],['Rechazar',()=>decide(false),'red']]);
};
$('accept').onclick=()=>state.marks.length?modal('Hay errores marcados','<p>¿Querés retirar las observaciones y aprobar el trámite?</p>',[['Cancelar'],['Retirar y aprobar',()=>{state.marks=[];decide(true)},'green']]):decide(true);
$('next').onclick=advance;
window.addEventListener('resize',drawThread);
window.addEventListener('scroll',drawThread,{passive:true});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&inspecting&&!dialog.open)inspect(false);
});
document.addEventListener('click',e=>{if(e.target.closest('button')&&!e.target.closest('#audio,#accept,#next'))effect()},true);
render();
