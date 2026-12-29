import test from 'node:test';
import assert from 'node:assert/strict';
import {createWeek, errors, options, resolve, days, reasons} from '../dist/game.mjs';

test('La partida abre con una solicitud correcta y un segundo caso con error',()=>{
  const [monday]=createWeek();
  assert.deepEqual(errors(monday[0],0),[]);
  assert.equal(errors(monday[1],0).length,1);
  assert.equal(monday[0].id,'32.456.891');
});

test('Cada jornada agrega un documento, con ejemplos válidos, faltantes e incorrectos',()=>{
  for(let i=0;i<100;i++){
    const week=createWeek();
    assert.equal(week.length,5);
    week.forEach((queue,day)=>{
      assert.equal(queue.length,5);
      assert.equal(queue.filter(p=>!errors(p,day).length).length,2);
      const all=queue.flatMap(p=>errors(p,day));
      if(day){
        assert.ok(all.includes('bad'+(day-1)));
        assert.ok(all.includes('miss'+(day-1)));
      }
      for(const p of queue){
        assert.equal(p.papers.length,day);
        const wrong=errors(p,day);
        assert.ok(wrong.every(k=>options(day).includes(k)&&reasons[k]));
        assert.equal(resolve(p,day,true,[]).correct,!wrong.length);
        assert.equal(resolve(p,day,false,wrong).correct,!!wrong.length);
        assert.equal(resolve(p,day,false,wrong.slice(1)).correct,false);
        assert.equal(resolve(p,day,false,[...wrong,'sign']).correct,false);
      }
    });
  }
});

test('Un turno en otro día y un dato distinto requieren informar ambos errores',()=>{
  const p=createWeek()[1][0];
  p.data={name:p.name,id:'00.000.000',sign:true};
  p.papers=[days[0]];
  assert.deepEqual(errors(p,1),['id','bad0']);
  assert.ok(resolve(p,1,false,['bad0','id']).correct);
  assert.ok(!resolve(p,1,false,['id']).correct);
  p.data.id=p.id;
  p.papers[0]=days[1];
  assert.ok(resolve(p,1,true,[]).correct);
});
