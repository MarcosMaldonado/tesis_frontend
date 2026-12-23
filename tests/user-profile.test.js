import test from 'node:test'
import assert from 'node:assert/strict'
import {userInitials,userProfileFields} from '../src/lib/user-profile.js'

test('avatar initials handle whitespace, names with accents and absent names',()=>{
  assert.equal(userInitials('  Ana   Administradora  '),'AA')
  assert.equal(userInitials('José Técnico'),'JT')
  assert.equal(userInitials('Marcos'),'M')
  assert.equal(userInitials('  '),'U')
  assert.equal(userInitials(null),'U')
})

test('profile fields show only account information and never credentials',()=>{
  const fields=userProfileFields({nombre:'Carlos',email:'vecino@example.test',telefono:'+595981000001',departamento:'3B',role:{nombre:'vecino'},comunidad:{nombre:'Arasy'},email_verified_at:'2026-12-23',password_hash:'not-for-display',token:'not-for-display',credencial_version:'not-for-display'})
  assert.equal(fields.length,7)
  assert.deepEqual(fields.find(([label])=>label==='Comunidad'),['Comunidad','Arasy'])
  assert.deepEqual(fields.find(([label])=>label==='Departamento o unidad'),['Departamento o unidad','3B'])
  assert.deepEqual(fields.find(([label])=>label==='Verificación de correo'),['Verificación de correo','Correo verificado'])
  assert.ok(!JSON.stringify(fields).includes('not-for-display'))
})

test('global administration and missing optional profile data have clear fallbacks',()=>{
  assert.deepEqual(userProfileFields({role:{nombre:'superadministrador'}}).find(([label])=>label==='Comunidad'),['Comunidad','Administración global'])
  assert.deepEqual(userProfileFields(null).find(([label])=>label==='Teléfono'),['Teléfono','Sin teléfono registrado'])
  assert.deepEqual(userProfileFields(null).find(([label])=>label==='Verificación de correo'),['Verificación de correo','Pendiente de verificación'])
})
