import {days,extras,createWeek,resolve,options,reasons} from './game.mjs';
const $=id=>document.getElementById(id);
const key='ventanilla03-v1';
const fresh=()=>({week:createWeek(),day:0,i:0,scores:[0,0,0,0,0],marks:[],result:null});
let state, sound=true, ctx, tab=0;
try {
  sound=localStorage.getItem(key+'-sound')!=='off';
  state=JSON.parse(localStorage.getItem(key));
  if(!state?.week[state.day][state.i]) state=null;
} catch {state=null}
state??=fresh();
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
const mistakes=()=>processed()-state.scores[state.day];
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
  $('speech').textContent=result?(result.approved?'¡Gracias! Que tengas un lindo día.':result.correct?'Entiendo. Voy a corregirlo y vuelvo.':'¿Seguro? Voy a consultar en informes.'):
    marks.length?response(marks[0]):p.speech;
  $('ruleDay').textContent='Día '+pad(day+1);
  const short=['DNI y solicitud obligatorios.','Nombre y DNI deben coincidir.','Solicitud firmada.'];
  if(day) short.splice(0,3,'Nombre y DNI coincidentes.','Solicitud firmada.',extras[day-1][3]);
  $('rules').innerHTML=short.map(t=>'<li>'+t+'</li>').join('');
  $('book').textContent=day?'Ver las '+rules().length+' reglas':'Ver todo';
  const [first,...last]=p.name.split(' ');
  $('surname').textContent=last.join(' ');
  $('first').textContent=first;
  $('dni').textContent=p.id;
  paper();
  $('actions').hidden=!!result;
  $('feedback').hidden=!result;
  $('mark').lastElementChild.textContent=marks.length?'Errores ('+marks.length+')':'Marcar error';
  if(result){
    $('verdict').innerHTML='<strong>'+(result.correct?'¡Decisión correcta!':'Decisión incorrecta. Perdés una vida.')+'</strong> '+result.message;
    $('next').textContent=done()?'Ver cierre':'Siguiente';
  }
  save();
}
function response(mark){
  if(mark==='sign')return '¡Uy! Me olvidé de firmar. ¿Puedo volver más tarde?';
  if(mark==='name'||mark==='id')return '¿Me copiaron mal los datos? Voy a pedir otra solicitud.';
  if(mark.startsWith('miss'))return 'Ese papel me quedó en casa. ¿Puedo volver más tarde?';
  return 'No sabía que había cambiado el requisito. ¿Tengo que volver?';
}
function paper(){
  const p=person(),{result,day}=state;
  const tabs=['Solicitud',...extras.slice(0,day).map(x=>x[0])];
  $('tabs').innerHTML=day?tabs.map((t,j)=>'<button class="'+(j&&state.marks.some(k=>k.endsWith(j-1))?'observed':'')+'" aria-pressed="'+(j===tab)+'" data-index="'+j+'">'+t+'</button>').join(''):'';
  const flagged=k=>state.marks.some(m=>tab===0?({Titular:'name',DNI:'id',Firma:'sign'})[k]===m:m==='bad'+(tab-1)&&k===extras[tab-1][2]);
  const field=(k,v,style='')=>'<div class="field">'+k+'</div><b class="'+style+(flagged(k)?' flagged':'')+'">'+v+'</b>';
  let s;
  if(tab===0){
    const {name,id,sign}=p.data;
    s='<h2>Solicitud de trámite</h2>'+field('Trámite',p.type)+field('Titular',name)+field('DNI',id)+field('Firma',sign?name[0]+'. '+name.split(' ').slice(1).join(' '):'<span aria-label="Sin firma" role="img"></span>','signed')+'<div class="stamp" aria-hidden="true">ANSES</div>';
  }else{
    const j=tab-1, value=p.papers[j];
    const [,title,label]=extras[j];
    s='<h2>'+title+'</h2>'+(value?field('Titular',p.name)+field('DNI',p.id)+field(label,value)+'<div class="stamp" aria-hidden="true">ANSES</div>':'<div class="missing">Sin presentar</div>');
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
function markErrors(reject=false){
  const fields=options(state.day).map(k=>'<label><input type="checkbox" value="'+k+'" '+(state.marks.includes(k)?'checked':'')+'>'+reasons[k]+'</label>').join('');
  modal('Marcar errores','<p>Señalá todos los problemas que encontraste.</p>'+fields,
    [['Informar a '+person().name.split(' ')[0],()=>{
      state.marks=selected();
      render();
      if(!state.marks.length)return;
      if(reject)decide(false);
      else modal('Le informaste a '+person().name.split(' ')[0],list(state.marks.map(k=>reasons[k]))+'<p>«Ah, mirá. ¿Y ahora qué hacemos?»</p>',[['Volver a revisar'],['Rechazar',()=>decide(false),'red']]);
    }]]);
  const boxes=[...$('body').querySelectorAll('input')];
  const selected=()=>boxes.filter(b=>b.checked).map(b=>b.value);
  function update(){
    const values=selected();
    const b=$('body').lastElementChild;
    b.disabled=!values.length&&(!state.marks.length||reject);
    b.textContent=values.length||!state.marks.length?(reject?'Informar y rechazar':'Informar a '+person().name.split(' ')[0]):'Quitar marcas';
  }
  boxes.forEach(box=>box.onchange=update);
  update();
}
function decide(approved){
  if(state.result)return;
  effect('stamp');
  state.result=resolve(person(),state.day,approved,state.marks);
  if(state.result.correct)state.scores[state.day]++;
  tab=0;render();$('next').focus({preventScroll:true});
}
function reset(){state=fresh();tab=0;render();window.scrollTo(0,0)}
function advance(){
  if(done()){
    const failed=mistakes()>=3;
    const score=state.scores[state.day];
    const total=state.scores.reduce((a,b)=>a+b,0);
    if(failed){
      modal('Se cerró la ventanilla','<p>Perdiste tres vidas. La supervisora te pide repetir el día '+(state.day+1)+'.</p><p>Acertaste '+score+' de '+processed()+' decisiones.</p>',[['Repetir el día',()=>{
        state.week[state.day]=createWeek()[state.day];state.scores[state.day]=0;begin();
      }]],true);
    }else if(state.day===4){
      modal('¡Terminaste la semana!','<p>Atendiste 25 turnos. Acertaste '+total+' de 25 decisiones.</p>'+list(days.map((x,i)=>x+' · '+state.scores[i]+' de 5'))+'<p>¡Se acabó la fila! Ahora sí, unos mates.</p>',[['Jugar de nuevo',reset]],true);
    }else{
      modal('Cierre del día '+(state.day+1),'<p>Atendiste 5 turnos y acertaste '+score+' decisiones.</p><h2>'+days[state.day+1]+' · Nuevo requisito</h2><p>'+extras[state.day][1]+'. '+extras[state.day][3]+'</p><p>Revisá las pestañas de la solicitud. Siguen vigentes las reglas anteriores y recuperás las tres vidas.</p>',[['Empezar día '+(state.day+2),()=>{state.day++;begin()}]],true);
    }
    return;
  }
  state.i++;begin(false);
}
function begin(restart=true){
  if(restart)state.i=0;
  state.result=null;state.marks=[];tab=0;render();effect('bell');window.scrollTo(0,0);
}
const dialog=document.querySelector('dialog');
dialog.id='dialog';
$('close').onclick=()=>dialog.close();
$('tabs').onclick=e=>{
  if(e.target.dataset.index==null)return;
  tab=Number(e.target.dataset.index);paper();$('tabs').children[tab].focus({preventScroll:true});
};
$('audio').onclick=()=>{sound=!sound;soundIcon();save();if(sound)effect('bell')};
$('book').onclick=()=>modal('Reglamento',instructions(),[['Entendido']]);
$('help').onclick=()=>modal('Cómo jugar','<p>Atendé cinco turnos por día, de lunes a viernes. Cada mañana se suma un papel.</p><p>Compará el DNI con la solicitud y consultá el reglamento. Si está todo en orden, aprobá.</p><p>Si hay errores, marcalos todos, informá a la persona y rechazá. Una decisión equivocada te cuesta una vida. Si perdés tres, repetís el día.</p><p>Juego de ficción sin vínculo oficial con ANSES. Los datos y requisitos son inventados.</p>',[['Entendido']]);
$('pause').onclick=()=>modal('Pausa','<p>'+days[state.day]+' · '+processed()+' de 5 turnos atendidos.</p>',[['Continuar'],['Reiniciar semana',()=>modal('¿Reiniciar la semana?','<p>Se perderá el progreso de la partida.</p>',[['Cancelar'],['Reiniciar',reset,'red']]),'red']]);
$('mark').onclick=()=>markErrors();
$('reject').onclick=()=>state.marks.length?decide(false):markErrors(true);
$('accept').onclick=()=>state.marks.length?modal('Hay errores marcados','<p>¿Querés retirar las observaciones y aprobar el trámite?</p>',[['Cancelar'],['Retirar y aprobar',()=>{state.marks=[];decide(true)},'green']]):decide(true);
$('next').onclick=advance;
document.addEventListener('click',e=>{if(e.target.closest('button')&&!e.target.closest('#audio,#accept,#next'))effect()},true);
render();
