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
