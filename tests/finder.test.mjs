import test from 'node:test';
import assert from 'node:assert/strict';
import {matchSessions} from '../finder.mjs';
import {createSessionDesk} from '../sessions.mjs';
const catalog=createSessionDesk().listSessions();
const find=(query,day)=>matchSessions(catalog,{query,day}).map(s=>s.id);
test('identifies problems and matching tools',()=>{
  assert.deepEqual(find('flat tyre'),['cycle']);
  assert.deepEqual(find('My torn jeans'),['textile']);
  assert.deepEqual(find('multimeter','Friday'),[]);
  assert.deepEqual(find('loose battery cover','Saturday'),['electronics']);
  assert.deepEqual(find('welding'),[]);
});
test('mine shows only reserved sessions',()=>{
  assert.equal(matchSessions(catalog,{mine:true}).length,0);
  assert.equal(matchSessions([{...catalog[0],reserved:true}],{mine:true}).length,1);
});
test('cancellation restores one place without affecting other bookings',async()=>{
  const target=new EventTarget();
  globalThis.dispatchEvent=target.dispatchEvent.bind(target);
  const {reserveDemoSlot,cancelDemoSlot,previewReservation}=await import('../desk.mjs');
  assert.equal(reserveDemoSlot('electronics').status,'confirmed');
  assert.equal(reserveDemoSlot('electronics').status,'already_reserved');
  reserveDemoSlot('cycle');
  assert.equal(cancelDemoSlot('electronics'),true);
  assert.equal(cancelDemoSlot('electronics'),false);
  assert.equal(previewReservation('electronics').session.available,1);
  assert.equal(previewReservation('cycle').status,'already_reserved');
});
