import {useEffect,useState} from 'react'
import {NavLink,useNavigate} from 'react-router-dom'
import {ArrowLeft,Building2,Ticket} from 'lucide-react'
import {api} from '../lib/api'
import {useAuth} from '../context/AuthContext'

export default function RegisterPage(){
  const {user,acceptSession,logout}=useAuth()
  const navigate=useNavigate()
  const [code,setCode]=useState(()=>new URLSearchParams(window.location.hash.slice(1)).get('codigo')||'')
  const [invitation,setInvitation]=useState(null)
  const [form,setForm]=useState({nombre:'',email:'',telefono:'',password:'',password_confirmation:''})
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  useEffect(()=>{
    const initialCode=new URLSearchParams(window.location.hash.slice(1)).get('codigo')
    if(!initialCode)return
    let current=true
    api.post('/invitaciones/validar',{codigo:initialCode}).then(({data})=>{
      if(current){setInvitation(data);setForm(f=>({...f,email:data.email||''}))}
    }).catch(err=>{if(current)setError(err.response?.data?.message||'No pudimos validar la invitación.')})
    return()=>{current=false}
  },[])
  const validate=async(e)=>{
    e.preventDefault();setBusy(true);setError('')
    try{const {data}=await api.post('/invitaciones/validar',{codigo:code.trim()});setInvitation(data);setForm(f=>({...f,email:data.email||''}))}
    catch(err){setError(err.response?.data?.message||'No pudimos validar la invitación.')}
    finally{setBusy(false)}
  }
  const submit=async(e)=>{
    e.preventDefault();setBusy(true);setError('')
    try{const {data}=await api.post('/auth/register',{...form,codigo:code.trim()});acceptSession(data);window.history.replaceState(null,'','/registro');navigate('/')}
    catch(err){setError(Object.values(err.response?.data?.errors||{}).flat().join(' ')||err.response?.data?.message||'No se pudo crear la cuenta.')}
    finally{setBusy(false)}
  }
  const field=(key,value)=>setForm(f=>({...f,[key]:value}))
  return <main className="registration-shell"><section className="registration-card">
    <div className="brand"><span className="brand-mark"><Ticket/></span><span>Gestión de <b>Incidencias</b></span></div>
    <span className="eyebrow green">Tu comunidad, conectada</span><h1>Creá tu cuenta de vecino</h1>
    <p className="muted">Usá la invitación que te entregó la administración de tu edificio.</p>
    {error&&<div className="alert" role="alert">{error}</div>}
    {user?<div className="notice"><p>Tenés una sesión abierta como {user.nombre}. Para registrar una cuenta nueva, primero cerrá esa sesión.</p><button className="secondary" onClick={logout}>Cerrar sesión</button></div>:invitation?<>
      <div className="invitation-community"><Building2/><div><strong>{invitation.comunidad}</strong><span>{invitation.departamento?`Departamento ${invitation.departamento}`:'Vinculación a la comunidad'}</span></div></div>
      <form className="management-form" onSubmit={submit}>
        <label>Nombre y apellido<input autoComplete="name" value={form.nombre} onChange={e=>field('nombre',e.target.value)} required maxLength={120}/></label>
        <label>Correo electrónico<input autoComplete="email" type="email" value={form.email} onChange={e=>field('email',e.target.value)} readOnly={!!invitation.email} required/></label>
        <label>Teléfono (opcional)<input autoComplete="tel" value={form.telefono} onChange={e=>field('telefono',e.target.value)} maxLength={40}/></label>
        <label>Contraseña<input autoComplete="new-password" type="password" value={form.password} onChange={e=>field('password',e.target.value)} minLength={8} required/></label>
        <label>Confirmar contraseña<input autoComplete="new-password" type="password" value={form.password_confirmation} onChange={e=>field('password_confirmation',e.target.value)} minLength={8} required/></label>
        <button className="primary wide" disabled={busy}>{busy?'Creando cuenta…':'Crear mi cuenta'}</button>
      </form>
    </>:<form className="management-form" onSubmit={validate}><label>Código de invitación<input value={code} onChange={e=>setCode(e.target.value)} autoComplete="off" required maxLength={128}/></label><button className="primary wide" disabled={busy}>{busy?'Validando…':'Validar invitación'}</button></form>}
    <NavLink className="back-link" to="/login"><ArrowLeft size={16}/>Ya tengo una cuenta</NavLink>
  </section></main>
}
