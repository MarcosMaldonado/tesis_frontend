import test from 'node:test'
import assert from 'node:assert/strict'
import {loginDestination} from '../src/lib/login-destination.js'

test('an authenticated email link returns to its incident detail',()=>{
  for(const id of [1,13,123456])assert.equal(loginDestination(`/incidencias/${id}`),`/incidencias/${id}`)
})

test('external ambiguous malformed and unrecognized destinations fall back to home',()=>{
  for(const value of [undefined,null,{},'/','/login','//evil.test','https://evil.test','/incidencias/0','/incidencias/-1','/incidencias/13?next=evil','/incidencias/13#x','/incidencias/13\n','/%2f%2fevil.test','/incidencias/13/../../login']){
    assert.equal(loginDestination(value),'/')
  }
})
