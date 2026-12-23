import {NavLink} from 'react-router-dom'
import {ArrowLeft,KeyRound} from 'lucide-react'
import {useAuth} from '../context/AuthContext'
import {userInitials,userProfileFields} from '../lib/user-profile'

export default function MyProfilePage(){
  const {user}=useAuth()
  return <>
    <NavLink className="back-link" to="/"><ArrowLeft size={17}/>Volver al inicio</NavLink>
    <div className="page-header"><div><span className="eyebrow green">Mi cuenta</span><h1>Mi perfil</h1><p>Consultá tus datos y la comunidad a la que pertenecés.</p></div></div>
    <article className="panel profile-section account-profile">
      <div className="account-profile-identity"><span className="avatar" aria-hidden="true">{userInitials(user?.nombre)}</span><div><h2>{user?.nombre}</h2><p className="muted">Información de tu cuenta</p></div></div>
      <dl className="profile-facts">{userProfileFields(user).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <div className="account-profile-actions"><NavLink className="secondary" to="/cambiar-contrasena"><KeyRound size={17}/>Cambiar contraseña</NavLink>{!user?.email_verified_at&&<NavLink className="secondary" to="/verificar-correo">Verificar correo</NavLink>}<p className="muted">Para actualizar tus datos de contacto o tu unidad, contactá a la administración.</p></div>
    </article>
  </>
}
