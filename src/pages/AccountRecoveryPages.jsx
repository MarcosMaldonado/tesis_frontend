import {useEffect,useState} from 'react'
import {NavLink} from 'react-router-dom'
import {KeyRound,MailCheck} from 'lucide-react'
import {api} from '../lib/api'
import {useAuth} from '../context/AuthContext'
import {errorMessage} from '../lib/management'

function Frame({title,description,children}){
  return <main className="registration-shell"><article className="registration-card"><span className="eyebrow green">Gestión de Incidencias · Acceso</span><h1>{title}</h1><p className="muted">{description}</p>{children}<NavLink className="registration-link" to="/login">Volver a ingresar</NavLink></article></main>
}

export function ForgotPasswordPage(){
  const [email,setEmail]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState('')
  const submit=async(e)=>{e.preventDefault();setBusy(true);setError('');setSuccess('');try{const {data}=await api.post('/auth/forgot-password',{email});setSuccess(data.message)}catch(err){setError(errorMessage(err))}finally{setBusy(false)}}
  return <Frame title="¿Olvidaste tu contraseña?" description="Ingresá el correo de tu cuenta para solicitar un enlace de recuperación."><form className="management-form" onSubmit={submit}><label>Correo electrónico<input type="email" autoComplete="email" required maxLength={255} value={email} onChange={e=>setEmail(e.target.value)}/></label>{error&&<div className="alert" role="alert">{error}</div>}{success&&<div className="success-notice" role="status">{success}</div>}<button className="primary wide" disabled={busy}><KeyRound size={17}/>{busy?'Solicitando…':'Enviar enlace de recuperación'}</button><p className="muted">El enlace vence en 60 minutos. Por seguridad no indicamos si una dirección está registrada. En la demo los mensajes llegan a Mailpit.</p></form></Frame>
}

export function ResetPasswordPage(){
  const {clearSession}=useAuth()
  const [link]=useState(()=>Object.fromEntries(new URLSearchParams(window.location.hash.slice(1))))
  const [form,setForm]=useState({password:'',password_confirmation:''}),[busy,setBusy]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState('')
  useEffect(()=>{if(window.location.hash)window.history.replaceState(null,'',window.location.pathname)},[])
  const valid=!!link.token&&!!link.email
  const submit=async(e)=>{e.preventDefault();setBusy(true);setError('');try{const {data}=await api.post('/auth/reset-password',{email:link.email,token:link.token,...form});setSuccess(data.message);setForm({password:'',password_confirmation:''});clearSession()}catch(err){setError(errorMessage(err))}finally{setBusy(false)}}
  return <Frame title="Restablecer contraseña" description="Elegí una contraseña nueva. Al guardarla se cerrarán las sesiones anteriores.">{!valid?<div className="alert">Falta el enlace de recuperación. <NavLink to="/olvide-contrasena">Solicitar un enlace nuevo</NavLink></div>:success?<div className="success-notice" role="status">{success}</div>:<form className="management-form" onSubmit={submit}><label>Correo de la cuenta<input type="email" value={link.email} readOnly autoComplete="username"/></label><label>Nueva contraseña<input type="password" autoComplete="new-password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required minLength={8} maxLength={128}/></label><label>Confirmar nueva contraseña<input type="password" autoComplete="new-password" value={form.password_confirmation} onChange={e=>setForm({...form,password_confirmation:e.target.value})} required minLength={8} maxLength={128}/></label>{error&&<div className="alert" role="alert">{error} <NavLink to="/olvide-contrasena">Solicitar otro enlace</NavLink></div>}<button className="primary wide" disabled={busy}>{busy?'Guardando…':'Guardar nueva contraseña'}</button></form>}</Frame>
}

export function VerifyEmailPage(){
  const {user,refreshUser}=useAuth()
  const [link]=useState(()=>Object.fromEntries(new URLSearchParams(window.location.hash.slice(1))))
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState(''),[verified,setVerified]=useState(false)
  useEffect(()=>{if(window.location.hash)window.history.replaceState(null,'',window.location.pathname)},[])
  const valid=/^\d+$/.test(link.id||'')&&/^[a-f0-9]{40}$/.test(link.hash||'')&&/^\d+$/.test(link.expires||'')&&/^[a-f0-9]{64}$/.test(link.signature||'')
  const verify=async()=>{setBusy(true);setError('');try{const {data}=await api.post(`/auth/verificar-correo/${link.id}/${link.hash}`,{expires:link.expires,signature:link.signature});setVerified(true);setSuccess(data.message);if(user&&Number(link.id)===Number(user.id_usuario))await refreshUser()}catch(err){setError(err.response?.status===403?'El enlace venció o no es válido. Solicitá uno nuevo.':errorMessage(err))}finally{setBusy(false)}}
  const resend=async()=>{setBusy(true);setError('');try{const {data}=await api.post('/auth/verification-notification');setSuccess(data.message)}catch(err){setError(errorMessage(err))}finally{setBusy(false)}}
  return <Frame title="Verificar correo" description="Confirmá la dirección donde recibirás avisos y enlaces de acceso.">{error&&<div className="alert" role="alert">{error}</div>}{success&&<div className="success-notice" role="status">{success}</div>}{verified||(!valid&&user?.email_verified_at)?<p className="notice"><MailCheck size={18}/>Tu correo ya está verificado.</p>:valid?<div className="management-form"><p>Usá este botón para confirmar la dirección del enlace recibido. No se modifica ninguna contraseña.</p><button className="primary wide" disabled={busy} onClick={verify}>{busy?'Verificando…':'Confirmar mi correo'}</button></div>:<div className="management-form">{user?<><p>Tu correo actual es <strong>{user.email}</strong>. Solicitá el enlace y abrilo desde tu bandeja.</p><button className="primary wide" disabled={busy||user.debe_cambiar_password} onClick={resend}>{busy?'Solicitando…':'Enviar enlace de verificación'}</button>{user.debe_cambiar_password&&<NavLink to="/cambiar-contrasena">Primero cambiá tu contraseña temporal</NavLink>}</>:<p className="notice">Ingresá a tu cuenta para solicitar un enlace nuevo, o abrí el enlace completo del correo recibido.</p>}</div>}{user&&<NavLink className="registration-link" to="/">Volver al sistema</NavLink>}</Frame>
}
