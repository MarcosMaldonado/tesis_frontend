import test from 'node:test'
import assert from 'node:assert/strict'
import {adamsReturnOrderId} from '../src/lib/adamspay-return.js'

const id='5bddb99d-262b-4471-9784-dd33ec60c9bf'
test('actual AdamsPay doc_id and legacy doc both identify an order',()=>{
  assert.equal(adamsReturnOrderId(new URLSearchParams({intent:'pay-debt',merchant:'demo',app:'website',type:'debt',doc_id:id})),id)
  assert.equal(adamsReturnOrderId(new URLSearchParams({doc:id})),id)
  assert.equal(adamsReturnOrderId(new URLSearchParams({doc_id:id,doc:id})),id)
})
test('missing, malformed or conflicting return IDs are rejected',()=>{
  for(const query of ['','paid=true','doc_id=../../otra','doc_id='+('a'.repeat(36)),`doc_id=${id}&doc=00000000-0000-0000-0000-000000000000`,`doc_id=${id}&doc_id=other`]){
    assert.equal(adamsReturnOrderId(new URLSearchParams(query)),null)
  }
})
test('payment-looking parameters do not affect the order identifier or confirm payment',()=>{
  assert.equal(adamsReturnOrderId(new URLSearchParams({doc_id:id,paid:'true',status:'paid',amount:'1'})),id)
})
