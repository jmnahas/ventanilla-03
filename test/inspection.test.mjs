import test from 'node:test';
import assert from 'node:assert/strict';
import {createWeek,errors} from '../dist/game.mjs';
import {compare,evidence,answer,conversation,assignOffers,acceptDeal} from '../dist/inspection.mjs';

test('Cada error se puede señalar en los dos sentidos',()=>{
  for(const [day,queue] of createWeek().entries()){
    for(const p of queue){
      assert.equal(compare(p,day,'form-sign','dni-id'),undefined);
      for(const key of errors(p,day)){
        const link=evidence(p,day).find(row=>row.key===key);
        assert.ok(link);
        assert.deepEqual(compare(p,day,link.a,link.b),link);
        assert.deepEqual(compare(p,day,link.b,link.a),link);
        assert.notEqual(link.left,link.right);
        const [formal,direct]=conversation(key,p);
        assert.notEqual(formal,direct);
        assert.notEqual(answer(p,day,key,0),answer(p,day,key,1));
      }
    }
  }
});

test('El control se decide una sola vez por oferta, incluso si se restaura la partida',()=>{
  for(const luck of [0,.32,.34,.999]){
    const week=assignOffers(createWeek(),()=>luck);
    assert.ok(week[0][1].deal);
    assert.deepEqual(assignOffers(structuredClone(week)),week);
    week.forEach((queue,day)=>{
      const candidates=queue.filter(p=>p.deal);
      assert.equal(candidates.length,1);
      const p=candidates[0];
      assert.ok(errors(p,day).length);
      const r=acceptDeal(p.deal);
      assert.ok(r.approved&&!r.correct);
      assert.equal(r.caught,luck<1/3);
      assert.equal(r.paid,r.caught?0:p.deal.amount);
    });
  }
});
