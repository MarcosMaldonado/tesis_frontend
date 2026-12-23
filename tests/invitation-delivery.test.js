import test from 'node:test'
import assert from 'node:assert/strict'
import {invitationRequest} from '../src/lib/invitation-delivery.js'

const invite={email:' vecino@example.test ',departamento:'3B',comunidad_id:'',dias:7}
test('code action never selects email delivery, even with a bound recipient',()=>{
  assert.deepEqual(invitationRequest(invite,'codigo'),{email:'vecino@example.test',departamento:'3B',dias:7,entrega:'codigo'})
})
test('invitation action selects email or a shareable link explicitly',()=>{
  assert.equal(invitationRequest(invite,'invitacion').entrega,'correo')
  assert.deepEqual(invitationRequest({...invite,email:'  ',comunidad_id:'3'},'invitacion'),{email:'',departamento:'3B',dias:7,entrega:'enlace',comunidad_id:'3'})
})
test('optional custom invitation code is trimmed without changing its case',()=>{
  for(const action of ['codigo','invitacion']){
    assert.equal(invitationRequest({...invite,codigo_personalizado:'  Arasy-3B-2026  '},action).codigo_personalizado,'Arasy-3B-2026')
    assert.equal(Object.hasOwn(invitationRequest({...invite,codigo_personalizado:'   '},action),'codigo_personalizado'),false)
  }
})
test('selected catalog unit is sent by ID, not by a client-supplied label',()=>{
  const data=invitationRequest({...invite,unidad_id:7,departamento:'untrusted label'},'codigo')
  assert.equal(data.unidad_id,7)
  assert.equal(Object.hasOwn(data,'departamento'),false)
  assert.equal(data.entrega,'codigo')
})
test('explicit random mode never submits an old custom draft',()=>{
  const data=invitationRequest({...invite,tipo_codigo:'aleatorio',codigo_personalizado:'BienvenidoArasy26'},'codigo')
  assert.equal(data.tipo_codigo,'aleatorio')
  assert.equal(Object.hasOwn(data,'codigo_personalizado'),false)
})
test('explicit custom mode preserves the exact requested example',()=>{
  const data=invitationRequest({...invite,tipo_codigo:'personalizado',codigo_personalizado:' BienvenidoArasy26 '},'codigo')
  assert.equal(data.tipo_codigo,'personalizado')
  assert.equal(data.codigo_personalizado,'BienvenidoArasy26')
  assert.equal(data.entrega,'codigo')
})
