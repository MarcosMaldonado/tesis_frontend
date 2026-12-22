// Explicit delivery prevents the code-only action from accidentally sending email.
export function invitationRequest(invite,action){
  const email=invite.email.trim()
  const data={email,departamento:invite.departamento,dias:invite.dias,
    entrega:action==='codigo'?'codigo':email?'correo':'enlace'}
  if(invite.comunidad_id)data.comunidad_id=invite.comunidad_id
  return data
}
