import {useState} from 'react'
import {Navigate,useLocation,useNavigate} from 'react-router-dom'
import {KeyRound} from 'lucide-react'
import {api} from '../lib/api'
import {useAuth} from '../context/AuthContext'
import {loginDestination} from '../lib/login-destination'

export default function ChangePasswordPage(){
  const {user,checking,acceptSession,logout}=useAuth(),navigate=useNavigate(),location=useLocation()
  const [form,setForm]=useState({password_actual:'',password:'',password_confirmation:''})
  const [error,setError]=useState(''),[busy,setBusy]=useState(false)
  if(checking)return <p className="detail-loading">Validando sesión…</p>
  if(!user)return <Navigate to="/login" replace/>
  const submit=async(e)=>{
    e.preventDefault();setBusy(true);setError('')
    try{const {data}=await api.post('/auth/cambiar-password',form);acceptSession(data);setForm({password_actual:'',password:'',password_confirmation:''});navigate(loginDestination(location.state?.from),{replace:true})}
    catch(err){setError(Object.values(err.response?.data?.errors||{}).flat().join(' ')||err.response?.data?.message||'No se pudo cambiar la contraseña.')}
    finally{setBusy(false)}
  }
  const cancel=()=>{setForm({password_actual:'',password:'',password_confirmation:''});setError('');navigate('/',{replace:true})}
  return <main className="registration-shell"><article className="registration-card"><span className="eyebrow green">Seguridad de tu cuenta</span><h1><KeyRound size={25}/> Cambiar contraseña</h1><p className="muted">{user.debe_cambiar_password?'Debés elegir tu propia contraseña para empezar a usar el sistema.':'Elegí una nueva contraseña diferente de la actual.'}</p><form className="management-form" onSubmit={submit}>
    <label>Contraseña actual o temporal<input type="password" autoComplete="current-password" value={form.password_actual} onChange={e=>setForm({...form,password_actual:e.target.value})} required maxLength={128}/></label>
    <label>Nueva contraseña<input type="password" autoComplete="new-password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required minLength={8} maxLength={128}/></label>
    <label>Confirmar nueva contraseña<input type="password" autoComplete="new-password" value={form.password_confirmation} onChange={e=>setForm({...form,password_confirmation:e.target.value})} required minLength={8} maxLength={128}/></label>
    <p className="muted">Mínimo 8 caracteres. Al guardar se cerrarán tus sesiones anteriores.</p>{error&&<div className="alert" role="alert">{error}</div>}<button className="primary wide" disabled={busy}>{busy?'Guardando…':'Guardar y continuar'}</button><div className="button-row">{!user.debe_cambiar_password&&<button className="secondary" type="button" disabled={busy} onClick={cancel}>Cancelar</button>}<button className="secondary" type="button" disabled={busy} onClick={logout}>Cerrar sesión</button></div>
  </form></article></main>
}
