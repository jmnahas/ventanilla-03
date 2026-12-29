export const days = ['Lunes','Martes','Miércoles','Jueves','Viernes'];
export const extras = [
  ['Turno','Comprobante de turno','Día del turno','El turno debe ser de hoy.'],
  ['CBU','Constancia de CBU','Cuenta','La cuenta debe estar activa.'],
  ['Recibo','Recibo de haberes','Sello','El recibo debe tener sello.'],
  ['Aval','Aval de residencia','Zona','Solo se admite la zona Sur.']
];
export const reasons = {
  name:'El nombre no coincide con el DNI.',
  id:'El número de DNI no coincide.',
  sign:'Falta la firma de la solicitud.',
  miss0:'Falta el comprobante de turno.',bad0:'El turno es de otro día.',
  miss1:'Falta la constancia de CBU.',bad1:'La cuenta está inactiva.',
  miss2:'Falta el recibo de haberes.',bad2:'El recibo no tiene sello.',
  miss3:'Falta el aval de residencia.',bad3:'El aval es de otra zona.'
};
export const options = day => Object.keys(reasons).slice(0,3+2*day);
const names = ['Marta Quiroga','Raúl Benítez','Elsa Sosa','Nico Paredes','Hugo Díaz','Carla Romero',
  'Lucas Acosta','Luz Medina','Rubén Torres','Inés Gómez','Osvaldo Ruiz','Vera Paz',
  'Nora Silva','Leo Vidal','Ana Pérez','Joel Luna','Omar Herrera','Eva Castro','Franco Arias',
  'Julia Alonso','Pedro Suárez','Sara Gil','Ángel Del Río','Belén Vera','Rosa Molina'];
const jobs = [
  ['Asignación familiar','Vengo a tramitar la asignación familiar.'],
  ['Cambio de banco','Quiero cambiar el banco donde cobro.'],
  ['Ayuda escolar','Traje los papeles para la ayuda escolar.'],
  ['Jubilación','Quisiera iniciar mi jubilación.'],
  ['Actualización de datos','Vengo a actualizar mis datos.']
];
export function createWeek(random=Math.random) {
  const choose = a => a[Math.floor(random()*a.length)];
  const shuffle = a => {
    for (let i=a.length-1;i>0;i--) {
      const j=Math.floor(random()*(i+1));
      [a[j],a[i]]=[a[i],a[j]];
    }
    return a;
  };
  return days.map((_,day)=>{
    const tickets=shuffle([0,1,2,3,4]);
    const wrong=shuffle(['name','id','sign']);
    const newest=day-1;
    const cases=day===0 ? [[],[wrong[0]],...shuffle([[],[wrong[1]],[wrong[2]]])] :
      shuffle([[],[],['miss'+newest],['bad'+newest],day<2?[wrong[0]]:[wrong[0],choose(['miss','bad'])+Math.floor(random()*newest)]]);
    return cases.map((issues,i)=>{
      const idx=day*5+i;
      const job=idx===0?0:tickets[i];
      const [type,request]=jobs[job];
      const greeting=idx===0?'¡Buen día!':choose(['Buenas.','¡Hola!','Buen día.','Disculpá la demora.']);
      const name=names[idx];
      const num=idx===0?32456891:randID(random);
      const print=n=>n.toLocaleString('es-AR');
      const data={
        name:issues.includes('name')?name.split(' ')[0]+' Ríos':name,
        id:print(num+(issues.includes('id')?choose([10,100,1000]):0)),
        sign:!issues.includes('sign')
      };
      const papers=extras.slice(0,day).map((_,k)=>{
        if (issues.includes('miss'+k)) return null;
        return issues.includes('bad'+k)?[days[(day+1)%5],'Inactiva','Sin sello','Norte'][k]:[days[day],'Activa','Presente','Sur'][k];
      });
      return {name,id:print(num),avatar:idx%12,type,speech:greeting+' '+request,data,papers};
    });
  });
}
function randID(random){return 12000000+Math.floor(random()*31000000)}
export function errors(person, day) {
  const out=[];
  if(person.name!==person.data.name)out.push('name');
  if(person.id!==person.data.id)out.push('id');
  if(!person.data.sign)out.push('sign');
  person.papers.forEach((value,k)=>{
    if(!value)out.push('miss'+k);
    else if(value!==[days[day],'Activa','Presente','Sur'][k])out.push('bad'+k);
  });
  return out;
}
export function resolve(person, day, approved, marks) {
  const actual=errors(person,day);
  const correct=approved?actual.length===0:actual.length>0 && marks.length===actual.length && actual.every(k=>marks.includes(k));
  const message=actual.length?actual.map(k=>reasons[k]).join(' '):'Todos los papeles están en regla.';
  return {correct,approved,message};
}
