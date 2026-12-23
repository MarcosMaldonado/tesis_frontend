export function userInitials(name){
  return String(name||'').trim().split(/\s+/u).filter(Boolean).slice(0,2).map(word=>Array.from(word)[0]).join('').toLocaleUpperCase('es-PY')||'U'
}

export function userProfileFields(user){
  const role=user?.role?.nombre
  return [
    ['Nombre y apellido',user?.nombre||'Sin nombre registrado'],
    ['Correo electrónico',user?.email||'Sin correo registrado'],
    ['Teléfono',user?.telefono||'Sin teléfono registrado'],
    ['Perfil',role?role[0].toUpperCase()+role.slice(1):'Usuario'],
    ['Comunidad',user?.comunidad?.nombre||(role==='superadministrador'?'Administración global':'Sin comunidad vinculada')],
    ['Departamento o unidad',user?.departamento||'Sin unidad indicada'],
    ['Verificación de correo',user?.email_verified_at?'Correo verificado':'Pendiente de verificación'],
  ]
}
