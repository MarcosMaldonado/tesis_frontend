import {useCallback,useEffect,useState} from 'react'
import {CheckCircle2,Copy,Mail,Ticket,UserPlus,Users} from 'lucide-react'
import {api} from '../lib/api'
import {useAuth} from '../context/AuthContext'
import {loadCatalog} from '../lib/management'
import {invitationRequest} from '../lib/invitation-delivery'
import CommunityUnitSelect from '../components/CommunityUnitSelect'
import InvitationCodeChoice from '../components/InvitationCodeChoice'

const blank={nombre:'',email:'',telefono:'',departamento:'',unidad_id:'',password:'',password_confirmation:'',rol:'vecino',comunidad_id:'',proveedor_id:'',debe_cambiar_password:true,enviar_acceso_correo:true}
const randomIndex=length=>{const value=new Uint8Array(1),limit=256-(256%length);do{crypto.getRandomValues(value)}while(value[0]>=limit);return value[0]%length}
const randomCharacter=alphabet=>alphabet[randomIndex(alphabet.length)]
const newPassword=()=>{
  const groups=['ABCDEFGHJKLMNPQRSTUVWXYZ','abcdefghijkmnopqrstuvwxyz','23456789','!@#$%*-_']
  const chars=groups.map(randomCharacter),alphabet=groups.join('')
  while(chars.length<18)chars.push(randomCharacter(alphabet))
  for(let i=chars.length-1;i>0;i--){const index=randomIndex(i+1);[chars[i],chars[index]]=[chars[index],chars[i]]}
  return chars.join('')
}
const message=err=>Object.values(err.response?.data?.errors||{}).flat().join(' ')||err.response?.data?.message||'No fue posible completar la operación.'
const invitationState=i=>i.usada_en?'Utilizada':i.revocada_en?'Revocada':new Date(i.vence_en)<new Date()?'Vencida':'Disponible'

export default function UsersPage(){
  const {user}=useAuth()
  const isSuper=user.role.nombre==='superadministrador'
  const [users,setUsers]=useState(null),[invitations,setInvitations]=useState(null)
  const [communities,setCommunities]=useState([]),[providers,setProviders]=useState([])
  const [tab,setTab]=useState('usuarios'),[mode,setMode]=useState(''),[editing,setEditing]=useState(null)
  const [form,setForm]=useState(blank),[invite,setInvite]=useState({email:'',departamento:'',comunidad_id:'',dias:7,tipo_codigo:'aleatorio',codigo_personalizado:'',unidad_id:''})
  const [result,setResult]=useState(null),[error,setError]=useState(''),[success,setSuccess]=useState(''),[busy,setBusy]=useState(false)
  const [codeError,setCodeError]=useState('')
  const [showPassword,setShowPassword]=useState(false),[deleting,setDeleting]=useState(null)
  const [deletedUsers,setDeletedUsers]=useState(false),[removingUser,setRemovingUser]=useState(null)
  const load=useCallback(async(page=1,invitationPage=1)=>{
    const [u,i]=await Promise.all([api.get('/usuarios',{params:{page,eliminados:deletedUsers?1:0}}),api.get('/invitaciones',{params:{page:invitationPage}})])
    setUsers(u.data);setInvitations(i.data)
  },[deletedUsers])
  useEffect(()=>{load().catch(err=>setError(message(err)));if(isSuper)Promise.all([loadCatalog('/comunidades'),loadCatalog('/proveedores')]).then(([c,p])=>{setCommunities(c);setProviders(p)}).catch(err=>setError(message(err)))},[load,isSuper])
  const field=(key,value)=>setForm(f=>key==='comunidad_id'?{...f,[key]:value,unidad_id:'',departamento:''}:{...f,[key]:value})
  const open=(kind,target=null)=>{
    setMode(kind);setEditing(target);setError('');setSuccess('');setResult(null);setShowPassword(false)
    setInvite(previous=>({...previous,tipo_codigo:'aleatorio',codigo_personalizado:''}));setCodeError('')
    setForm(target?{...blank,...target,rol:target.role.nombre,password:'',password_confirmation:'',debe_cambiar_password:true,comunidad_id:target.comunidad_id||'',proveedor_id:target.proveedor_id||'',telefono:target.telefono||'',departamento:target.departamento||''}:blank)
  }
  const saveUser=async(e)=>{
    e.preventDefault();setBusy(true);setError('')
    const data={...form,unidad_id:form.unidad_id||null};if(data.unidad_id)delete data.departamento
    if(!data.password){delete data.password;delete data.password_confirmation;delete data.debe_cambiar_password;delete data.enviar_acceso_correo}
    if(!isSuper){delete data.comunidad_id;delete data.proveedor_id;data.rol='vecino'}
    else{if(!data.proveedor_id)delete data.proveedor_id;if(!data.comunidad_id)delete data.comunidad_id}
    // Only form fields are sent; relation objects and server-managed IDs stay on the server.
    for(const key of Object.keys(data))if(!Object.hasOwn(blank,key))delete data[key]
    try{const response=editing?await api.patch(`/usuarios/${editing.id_usuario}`,data):await api.post('/usuarios',data);await load();setMode('');setForm(blank);setShowPassword(false);setSuccess((editing?'Usuario actualizado.':'Usuario dado de alta correctamente.')+(response.data.correo_acceso==='encolado'?' El correo de acceso quedó encolado.':''))}
    catch(err){setError(message(err))}finally{setBusy(false)}
  }
  const saveInvite=async(e)=>{
    e.preventDefault();if(busy)return;setBusy(true);setError('');setCodeError('');setSuccess('');setResult(null)
    const data=invitationRequest(invite,e.nativeEvent.submitter?.value||'invitacion')
    try{const response=await api.post('/invitaciones',data);setResult(response.data);setInvite(previous=>({...previous,codigo_personalizado:''}));await load();setTab('invitaciones');setSuccess(response.data.correo==='encolado'?'Invitación creada. El correo quedó encolado.':data.entrega==='codigo'?'Código de invitación generado. No se envió ningún correo.':'Enlace de invitación generado. Compartilo con el vecino; no se envió ningún correo.')}
    catch(err){setError(message(err));setCodeError((err.response?.data?.errors?.codigo_personalizado||[]).join(' '))}finally{setBusy(false)}
  }
  const toggle=async(target)=>{
    setBusy(true);setError('')
    try{await api.patch(`/usuarios/${target.id_usuario}`,{activo:!target.activo});await load();setSuccess(target.activo?'Cuenta desactivada y sesiones revocadas.':'Cuenta habilitada.')}
    catch(err){setError(message(err))}finally{setBusy(false)}
  }
  const revoke=async(target)=>{
    setBusy(true);setError('')
    try{await api.patch(`/invitaciones/${target.id_invitacion}/revocar`);await load();setSuccess('Invitación revocada.')}
    catch(err){setError(message(err))}finally{setBusy(false)}
  }
  const removeInvitation=async()=>{
    setBusy(true);setError('')
    try{await api.delete(`/invitaciones/${deleting.id_invitacion}`);await load();if(result?.invitacion.id_invitacion===deleting.id_invitacion)setResult(null);setDeleting(null);setSuccess('Invitación eliminada del listado. Se conservó la auditoría y ya no puede utilizarse.')}
    catch(err){setError(message(err))}finally{setBusy(false)}
  }
  const generatePassword=()=>{const password=newPassword();setForm(f=>({...f,password,password_confirmation:password,debe_cambiar_password:true}));setShowPassword(true)}
  const removeUser=async()=>{
    if(!removingUser||busy)return
    setBusy(true);setError('');setSuccess('')
    try{const {data}=await api.delete(`/usuarios/${removingUser.id_usuario}`);await load();if(editing?.id_usuario===removingUser.id_usuario){setMode('');setEditing(null);setForm(blank)}setRemovingUser(null);setSuccess(data.message)}
    catch(err){setError(message(err))}finally{setBusy(false)}
  }
  const restoreUser=async(target)=>{
    setBusy(true);setError('');setSuccess('')
    try{const {data}=await api.patch(`/usuarios/${target.id_usuario}/restaurar`);await load();setSuccess(data.message)}
    catch(err){setError(message(err))}finally{setBusy(false)}
  }
  const copy=async(value)=>{try{await navigator.clipboard.writeText(value);setSuccess('Copiado al portapapeles.')}catch{setSuccess('Podés seleccionar y copiar el enlace o código que aparece debajo.')}}
  const communitySelect=(value,onChange)=>isSuper&&<label>Edificio o comunidad<select value={value} onChange={onChange} required><option value="">Seleccionar comunidad</option>{communities.filter(c=>c.activa).map(c=><option key={c.id_comunidad} value={c.id_comunidad}>{c.nombre}</option>)}</select></label>
  const pagination=tab==='usuarios'?users:invitations
  const changePage=async(page)=>{setBusy(true);try{await load(tab==='usuarios'?page:users?.current_page||1,tab==='invitaciones'?page:invitations?.current_page||1)}catch(err){setError(message(err))}finally{setBusy(false)}}
  return <>
    <div className="page-header"><div><span className="eyebrow green">Administración de acceso</span><h1>Usuarios e invitaciones</h1><p>Vinculá a cada vecino con su edificio y departamento.</p></div><div className="button-row"><button className="secondary" onClick={()=>open('usuario')}><UserPlus size={17}/>Alta directa</button><button className="primary" onClick={()=>open('invitacion')}><Mail size={17}/>Invitar vecino</button></div></div>
    {error&&<div className="alert" role="alert">{error}</div>}{success&&<div className="success-notice" role="status"><CheckCircle2 size={17}/>{success}</div>}
    {removingUser&&<section className="panel confirmation-panel" role="alertdialog" aria-label="Eliminar usuario"><h2>¿Eliminar a {removingUser.nombre}?</h2><p>Se cerrarán sus sesiones y no podrá ingresar. Desaparecerá del listado habitual, pero se conservarán sus incidencias, pagos y auditoría. Podés recuperarlo desde Usuarios eliminados; su correo seguirá reservado.</p><div className="button-row"><button className="secondary" disabled={busy} onClick={()=>setRemovingUser(null)}>Cancelar</button><button className="primary" disabled={busy} onClick={removeUser}>Confirmar eliminación de usuario</button></div></section>}
    {deleting&&<section className="panel confirmation-panel" role="alertdialog" aria-label="Eliminar invitación"><h2>¿Eliminar esta invitación?</h2><p>{deleting.email||'Código personal'}. Desaparecerá del listado y no podrá usarse. La auditoría y los registros del alta se conservan.</p><div className="button-row"><button className="secondary" disabled={busy} onClick={()=>setDeleting(null)}>Cancelar</button><button className="primary" disabled={busy} onClick={removeInvitation}>Confirmar eliminación</button></div></section>}
    {mode&&<article className="panel management-panel"><div className="panel-head"><div><h2>{mode==='invitacion'?'Nueva invitación':editing?'Editar usuario':'Alta directa de usuario'}</h2><p>{mode==='invitacion'?'Un solo uso. La comunidad y el departamento quedan fijados.':'La cuenta se vincula directamente a la comunidad indicada.'}</p></div><button className="secondary" onClick={()=>{setMode('');setForm(blank);setShowPassword(false)}}>Cerrar</button></div>
      {mode==='invitacion'?<form className="management-form" onSubmit={saveInvite}>{communitySelect(invite.comunidad_id,e=>setInvite({...invite,comunidad_id:e.target.value,unidad_id:'',departamento:''}))}<div className="form-two"><label>Correo del vecino (opcional)<input type="email" value={invite.email} onChange={e=>setInvite({...invite,email:e.target.value})}/></label><CommunityUnitSelect communityId={isSuper?invite.comunidad_id:user.comunidad_id} value={invite.unidad_id} currentLabel={invite.departamento} disabled={busy} onChange={unit=>setInvite(previous=>({...previous,...unit}))}/></div><InvitationCodeChoice type={invite.tipo_codigo} value={invite.codigo_personalizado} disabled={busy} error={codeError} onTypeChange={type=>{setInvite(previous=>({...previous,tipo_codigo:type}));setCodeError('')}} onChange={value=>{setInvite(previous=>({...previous,codigo_personalizado:value}));setCodeError('')}}/><label>Vigencia en días<input type="number" min={1} max={30} value={invite.dias} onChange={e=>setInvite({...invite,dias:Number(e.target.value)})} required/></label><p className="muted"><strong>Generar invitación:</strong> con correo, envía el enlace al destinatario; sin correo, genera un enlace para compartir. <strong>Generar código de invitación:</strong> muestra un código para entregar personalmente y nunca envía correos. Si indicás un correo, solo esa dirección podrá registrarse, en ambos casos.</p><div className="button-row"><button className="primary" type="submit" name="accion" value="invitacion" disabled={busy}><Mail size={17}/>{busy?'Creando…':'Generar invitación'}</button><button className="secondary" type="submit" name="accion" value="codigo" disabled={busy}><Ticket size={17}/>Generar código de invitación</button></div></form>:<form className="management-form" onSubmit={saveUser}>
        {communitySelect(form.comunidad_id,e=>field('comunidad_id',e.target.value))}
        <div className="form-two"><label>Nombre y apellido<input value={form.nombre} onChange={e=>field('nombre',e.target.value)} required maxLength={120}/></label><label>Correo electrónico<input type="email" value={form.email} onChange={e=>field('email',e.target.value)} required/></label><CommunityUnitSelect communityId={isSuper?form.comunidad_id:user.comunidad_id} value={form.unidad_id} currentLabel={form.departamento} legacyLabel={editing&&!editing.unidad_id?editing.departamento||'':''} disabled={busy} onChange={unit=>setForm(previous=>({...previous,...unit}))}/><label>Teléfono<input value={form.telefono} onChange={e=>field('telefono',e.target.value)} maxLength={40}/></label></div>
        {isSuper&&<label>Perfil<select value={form.rol} onChange={e=>field('rol',e.target.value)}><option value="vecino">Vecino</option><option value="administrador">Administrador</option><option value="proveedor">Proveedor</option></select></label>}
        {isSuper&&form.rol==='proveedor'&&<label>Proveedor vinculado<select value={form.proveedor_id} onChange={e=>field('proveedor_id',e.target.value)} required><option value="">Seleccionar proveedor</option>{providers.map(p=><option value={p.id_proveedor} key={p.id_proveedor}>{p.nombre_completo}</option>)}</select></label>}
        <div className="button-row"><button className="secondary" type="button" onClick={generatePassword}>Generar contraseña segura</button><button className="secondary" type="button" onClick={()=>setShowPassword(v=>!v)}>{showPassword?'Ocultar contraseña':'Mostrar contraseña'}</button>{form.password&&<button className="secondary" type="button" onClick={()=>copy(form.password)}><Copy size={15}/>Copiar contraseña</button>}</div>
        <div className="form-two"><label>{editing?'Nueva contraseña (opcional)':'Contraseña inicial'}<input type={showPassword?'text':'password'} autoComplete="new-password" value={form.password} onChange={e=>field('password',e.target.value)} minLength={8} maxLength={128} required={!editing}/></label><label>Confirmar contraseña<input type={showPassword?'text':'password'} autoComplete="new-password" value={form.password_confirmation} onChange={e=>field('password_confirmation',e.target.value)} minLength={8} maxLength={128} required={!editing||!!form.password}/></label></div>
        <label className="checkbox-label"><input type="checkbox" checked={form.debe_cambiar_password} onChange={e=>field('debe_cambiar_password',e.target.checked)} disabled={!form.password}/>Obligar a cambiar la contraseña en el primer ingreso</label>
        <label className="checkbox-label"><input type="checkbox" checked={form.enviar_acceso_correo} onChange={e=>field('enviar_acceso_correo',e.target.checked)} disabled={!form.password||!form.email}/>Enviar el acceso al correo del usuario</label>
        <p className="muted">Podés generar una contraseña o escribirla manualmente. El envío usa SendGrid si está configurado; en la demo llega a Mailpit. No se envía ningún correo al editar datos sin cambiar la contraseña.</p><button className="primary" disabled={busy}>{busy?'Guardando…':'Guardar usuario'}</button>
      </form>}
      {result&&<div className="invitation-result"><p className="muted">Un solo uso. Vence el {new Date(result.invitacion.vence_en).toLocaleString('es-PY')}.</p><strong>{result.entrega==='codigo'?'Guardá este código antes de cerrar:':'Guardá este enlace de invitación antes de cerrar:'}</strong>{result.entrega==='codigo'?<><label>Código de invitación<input value={result.codigo} readOnly/></label><button className="secondary" onClick={()=>copy(result.codigo)}><Copy size={16}/>Copiar código</button><p className="muted">El vecino debe entrar a la pantalla de registro e ingresar este código. No se envió ningún correo.</p></>:<><label>Enlace de registro<textarea value={result.url} readOnly rows={2}/></label><button className="secondary" onClick={()=>copy(result.url)}><Copy size={16}/>Copiar enlace</button></>}</div>}
    </article>}
    <div className="tabs"><button className={tab==='usuarios'?'active':''} onClick={()=>setTab('usuarios')}><Users size={17}/>Usuarios</button><button className={tab==='invitaciones'?'active':''} onClick={()=>setTab('invitaciones')}><Mail size={17}/>Invitaciones</button></div>
    {tab==='usuarios'&&<label className="checkbox-label"><input type="checkbox" checked={deletedUsers} disabled={busy} onChange={e=>{setDeletedUsers(e.target.checked);setUsers(null);setMode('');setRemovingUser(null)}}/>Usuarios eliminados</label>}
    <article className="panel"><div className="table-wrap">{tab==='usuarios'?<table><thead><tr><th>Usuario</th><th>Edificio / unidad</th><th>Perfil</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>{users?.data.map(u=><tr key={u.id_usuario}><td><strong>{u.nombre}</strong><span>{u.email}</span></td><td>{u.comunidad?.nombre||'Global'}{u.departamento&&<span>{u.departamento}{u.unidad_id?' · unidad vinculada':''}</span>}</td><td>{u.role?.nombre}</td><td>{u.deleted_at?'Eliminado':u.activo?'Activo':'Deshabilitado'}</td><td>{u.id_usuario!==user.id_usuario&&u.role?.nombre!=='superadministrador'&&(isSuper||u.role?.nombre==='vecino')&&<div className="button-row">{u.deleted_at?<button className="secondary" disabled={busy} onClick={()=>restoreUser(u)}>Restaurar</button>:<><button className="secondary" disabled={busy} onClick={()=>open('usuario',u)}>Editar</button><button className="secondary" disabled={busy} onClick={()=>toggle(u)}>{u.activo?'Desactivar':'Activar'}</button><button className="secondary danger-text" aria-label={`Eliminar usuario ${u.nombre}`} disabled={busy} onClick={()=>{setRemovingUser(u);setError('');setSuccess('')}}>Eliminar</button></>}</div>}</td></tr>)}</tbody></table>:<table><thead><tr><th>Destinatario</th><th>Edificio / unidad</th><th>Vencimiento</th><th>Estado / correo</th><th>Acciones</th></tr></thead><tbody>{invitations?.data.map(i=><tr key={i.id_invitacion}><td>{i.email||'Código personal'}</td><td>{i.comunidad?.nombre}<span>{i.departamento||'Sin unidad indicada'}</span></td><td>{new Date(i.vence_en).toLocaleString('es-PY')}</td><td>{invitationState(i)}<span>{i.envios?.[0]?.estado||'Sin envío por correo'}</span></td><td><div className="button-row">{invitationState(i)==='Disponible'&&<button className="secondary" disabled={busy} onClick={()=>revoke(i)}>Revocar</button>}<button className="secondary danger-text" disabled={busy} onClick={()=>setDeleting(i)}>Eliminar</button></div></td></tr>)}</tbody></table>}</div>
    {pagination&&<div className="pagination"><button className="secondary" disabled={pagination.current_page===1||busy} onClick={()=>changePage(pagination.current_page-1)}>Anterior</button><span>Página {pagination.current_page} de {pagination.last_page}</span><button className="secondary" disabled={pagination.current_page===pagination.last_page||busy} onClick={()=>changePage(pagination.current_page+1)}>Siguiente</button></div>}
    {tab==='usuarios'&&users?.data.length===0&&<p className="detail-loading">{deletedUsers?'No hay usuarios eliminados.':'No hay usuarios registrados.'}</p>}{tab==='usuarios'&&!users&&<p className="detail-loading">Cargando usuarios…</p>}{tab==='invitaciones'&&invitations?.data.length===0&&<p className="detail-loading">Todavía no hay invitaciones.</p>}
    </article>
  </>
}
