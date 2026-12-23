// Explicit delivery prevents the code-only action from accidentally sending email.
export function invitationRequest(invite,action){
  const email=invite.email.trim()
  const data={email,departamento:invite.departamento,dias:invite.dias,
    entrega:action==='codigo'?'codigo':email?'correo':'enlace'}
  if(invite.comunidad_id)data.comunidad_id=invite.comunidad_id
  if(invite.unidad_id){data.unidad_id=invite.unidad_id;delete data.departamento}
  if(invite.tipo_codigo)data.tipo_codigo=invite.tipo_codigo
  const customCode=invite.codigo_personalizado?.trim()
  if(invite.tipo_codigo!=='aleatorio'&&customCode)data.codigo_personalizado=customCode
  return data
}
