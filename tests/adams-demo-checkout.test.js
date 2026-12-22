import test from 'node:test'
import assert from 'node:assert/strict'
import {demoMethodSelection,nextDemoCardEnding,sandboxCheckoutUrl} from '../src/lib/adams-demo-checkout.js'

test('method choice is explicit and only returns fictional display metadata',()=>{
  assert.equal(demoMethodSelection(null),null)
  assert.equal(demoMethodSelection('invalid'),null)
  assert.deepEqual(demoMethodSelection('demo'),{id:'demo',label:'Tarjeta demo · 8989',ending:'8989'})
  assert.deepEqual(demoMethodSelection('other'),{id:'other',label:'Otro · Simulador sin tarjeta',ending:null})
  assert.equal(demoMethodSelection('new'),null)
  assert.equal(demoMethodSelection('new','4111111111111111'),null)
  const ending=nextDemoCardEnding()
  assert.deepEqual(demoMethodSelection('new',ending),{id:'new',label:`Nueva tarjeta demo · ${ending}`,ending})
  assert.notEqual(nextDemoCardEnding(ending),ending)
})

test('only a pending sandbox order can open a hosted checkout',()=>{
  const url='https://staging.adamspay.com/pay/demo/debt/qa'
  assert.equal(sandboxCheckoutUrl({estado:'pendiente',url_pago:url}),url)
  for(const estado of ['creando','pagado','cancelado','revision','expirado'])assert.equal(sandboxCheckoutUrl({estado,url_pago:url}),null)
})
test('preview cannot open missing, production, credentialed or unrelated URLs',()=>{
  assert.equal(sandboxCheckoutUrl(null),null)
  for(const url_pago of [null,'invalid','http://staging.adamspay.com/pay/qa','https://checkout.adamspay.com/pay/qa','https://staging.adamspay.com.ejemplo.test/pay/qa','https://user:pass@staging.adamspay.com/pay/qa','https://staging.adamspay.com:8443/pay/qa','https://staging.adamspay.com/api/v1/debts']){
    assert.equal(sandboxCheckoutUrl({estado:'pendiente',url_pago}),null)
  }
})
