import {errors,extras,days} from './game.mjs';

// Cada marca enlaza dos lugares concretos, aunque se inspeccionen en orden inverso.
export function evidence(person,day){
  const points=[
    ['name','dni-name','form-name',person.name,person.data.name],
    ['id','dni-id','form-id',person.id,person.data.id],
    ['sign','rule-sign','form-sign','Firma obligatoria',person.data.sign?'Firmada':'Sin firma']
  ];
  person.papers.forEach((value,j)=>{
    const rule=['Turno del '+days[day].toLowerCase(),'Cuenta activa','Recibo sellado','Zona Sur'][j];
    points.push([(value?'bad':'miss')+j,'rule-'+j,'extra-'+j,rule,value||'Sin presentar']);
  });
  return points.map(([key,a,b,left,right])=>({key,a,b,left,right}));
}

export function compare(person,day,first,second){
  return evidence(person,day).find(({a,b})=>
    (first===a&&second===b)||(first===b&&second===a));
}

// Una propuesta por jornada. El resultado del control se fija antes de la oferta.
export function assignOffers(week,random=Math.random){
  week.forEach((queue,day)=>{
    if(queue.some(p=>p.deal))return;
    const candidates=queue.filter(p=>errors(p,day).length);
    const visitor=candidates[day===0?0:Math.floor(random()*candidates.length)];
    if(visitor)visitor.deal={
      amount:500*(2+day+Math.floor(random()*4)),
      caught:random()<1/3
    };
  });
  return week;
}

export function acceptDeal(deal){
  return {correct:false,approved:true,bribe:true,caught:deal.caught,
    paid:deal.caught?0:deal.amount,
    message:deal.caught?'La supervisora vio el pago. Perdiste una vida y te retiraron el dinero.':
      'Pasó sin control. El trámite queda fuera de tus aciertos.'};
}

export const pesos=amount=>'$'+amount.toLocaleString('es-AR');
export function proposal(p){
  const amount=pesos(p.deal.amount);
  return [
    '¿Y si te dejo '+amount+' y lo aprobás igual?',
    'Mirá, tengo '+amount+'. ¿Me hacés pasar?',
    '¿Podemos arreglarlo por '+amount+'?',
    'Por '+amount+', ¿no podés hacer la vista gorda?',
    'Te doy '+amount+' si me lo sellás ahora.'
  ][p.avatar%5];
}

const lines={
  name:['El apellido de la solicitud es distinto al del DNI.','Acá figura otro apellido. ¿Me explicás qué pasó?',
    'Se ve que cargaron mal mi apellido.','Me lo llenó mi primo. Ni lo miré.'],
  id:['El número de documento está mal copiado.','Estos números no son iguales. ¿Lo viste?',
    'Me comí un número al copiarlo.','¡Otra vez! No traje los anteojos.'],
  sign:['Falta tu firma al pie de la solicitud.','¿Quién tenía que firmar acá? Está en blanco.',
    'Pensé que se firmaba acá adelante.','¡Uy! Me prestaron la lapicera y me olvidé.'],
  bad0:['El turno no corresponde a hoy.','¿Viste para qué día sacaste el turno?',
    '¡Vine un día equivocado!','¿No me podés hacer un lugar hoy?'],
  bad1:['La cuenta de tu constancia está inactiva.','Con esa cuenta no vas a poder cobrar.',
    'Me dijeron que ya estaba habilitada.','Entonces tengo que volver al banco.'],
  bad2:['El recibo necesita un sello.','Acá falta el sello. ¿Quién te dio esto?',
    'Así me lo dieron en el trabajo.','Pensé que con la copia alcanzaba.'],
  bad3:['Esta oficina solo atiende a la zona Sur.','Este aval corresponde a otra zona.',
    'Me mandaron acá desde la otra sede.','¡Pero si me mudé hace un mes!']
};

export function conversation(key,p){
  if(key.startsWith('miss')){
    const title=extras[Number(key.at(-1))][1].toLowerCase();
    const article=['el','la','el','el'][Number(key.at(-1))];
    return ['Te falta presentar '+article+' '+title+'.',
      '¿Dónde está tu '+title+'? No lo encuentro.',
      'Me quedó en la fotocopiadora.','Ese papel no estaba en la lista de ayer.'];
  }
  if(key==='id')return ['En el DNI leo '+p.id+' y acá figura '+p.data.id+'.',...lines.id.slice(1)];
  return lines[key];
}

export function answer(p,day,key,tone){
  if(!errors(p,day).includes(key))return ['¿Dónde? Para mí está todo bien.','Revisalo otra vez, por favor.'][tone%2];
  return conversation(key,p)[2+((tone+p.avatar)%2)];
}
