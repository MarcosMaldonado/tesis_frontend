import {useEffect,useId,useRef,useState} from 'react'
import {NavLink} from 'react-router-dom'
import {ChevronDown,KeyRound,LogOut,UserRound} from 'lucide-react'
import {useAuth} from '../context/AuthContext'
import {userInitials} from '../lib/user-profile'
import './UserMenu.css'

export default function UserMenu(){
  const {user,logout}=useAuth()
  const [open,setOpen]=useState(false),[busy,setBusy]=useState(false)
  const root=useRef(null),trigger=useRef(null),panelId=useId()
  const role=user?.role?.nombre||'usuario'
  useEffect(()=>{
    if(!open)return
    const outside=event=>{if(!root.current?.contains(event.target))setOpen(false)}
    const escape=event=>{if(event.key==='Escape'){setOpen(false);trigger.current?.focus()}}
    document.addEventListener('pointerdown',outside)
    document.addEventListener('focusin',outside)
    document.addEventListener('keydown',escape)
    return()=>{
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('focusin',outside)
      document.removeEventListener('keydown',escape)
    }
  },[open])
  const signOut=async()=>{
    if(busy)return
    setBusy(true)
    try{await logout()}
    catch{/* AuthProvider also clears this device's session if the request fails. */}
    finally{setBusy(false);setOpen(false)}
  }
  return <div className="account-menu" ref={root}>
    <button ref={trigger} type="button" className="account-trigger" aria-label={`Menú de usuario de ${user?.nombre||'mi cuenta'}`} aria-expanded={open} aria-controls={panelId} onClick={()=>setOpen(value=>!value)}>
      <span className="avatar" aria-hidden="true">{userInitials(user?.nombre)}</span>
      <span className="user-meta"><strong>{user?.nombre}</strong><span>{role[0].toUpperCase()+role.slice(1)}</span></span>
      <ChevronDown size={16} aria-hidden="true" className={open?'account-chevron expanded':'account-chevron'}/>
    </button>
    {open&&<div className="account-dropdown" id={panelId}>
      <div className="account-summary"><strong>{user?.nombre}</strong><span>{user?.email}</span></div>
      <nav aria-label="Opciones de mi cuenta">
        <NavLink to="/perfil" onClick={()=>setOpen(false)}><UserRound size={18} aria-hidden="true"/>Mi perfil</NavLink>
        <NavLink to="/cambiar-contrasena" onClick={()=>setOpen(false)}><KeyRound size={18} aria-hidden="true"/>Cambiar contraseña</NavLink>
        <button type="button" className="account-signout" disabled={busy} onClick={signOut}><LogOut size={18} aria-hidden="true"/>{busy?'Cerrando sesión…':'Cerrar sesión'}</button>
      </nav>
    </div>}
  </div>
}
