/* oxlint-disable react/only-export-components */
import {createContext,useCallback,useContext,useEffect,useMemo,useState} from 'react'
import {api} from '../lib/api'

const AuthContext=createContext(null)
const storedUser=()=>{try{return JSON.parse(localStorage.getItem('gestion_incidencias_user')||'null')}catch{return null}}

export function AuthProvider({children}){
  const [user,setUser]=useState(storedUser)
  const [checking,setChecking]=useState(!!localStorage.getItem('gestion_incidencias_token'))
  const clear=useCallback(()=>{
    localStorage.removeItem('gestion_incidencias_token')
    localStorage.removeItem('gestion_incidencias_user')
    setUser(null)
  },[])
  const acceptSession=useCallback(data=>{
    localStorage.setItem('gestion_incidencias_token',data.token)
    localStorage.setItem('gestion_incidencias_user',JSON.stringify(data.user))
    setUser(data.user)
  },[])
  useEffect(()=>{
    window.addEventListener('auth:expired',clear)
    if(localStorage.getItem('gestion_incidencias_token')){
      api.get('/auth/me').then(({data})=>{
        localStorage.setItem('gestion_incidencias_user',JSON.stringify(data));setUser(data)
      }).catch(()=>clear()).finally(()=>setChecking(false))
    }else{clear();setChecking(false)}
    return()=>window.removeEventListener('auth:expired',clear)
  },[clear])
  const login=useCallback(async(email,password)=>{const {data}=await api.post('/auth/login',{email,password});acceptSession(data)},[acceptSession])
  const logout=useCallback(async()=>{try{await api.post('/auth/logout')}finally{clear()}},[clear])
  const refreshUser=useCallback(async()=>{const {data}=await api.get('/auth/me');localStorage.setItem('gestion_incidencias_user',JSON.stringify(data));setUser(data);return data},[])
  const value=useMemo(()=>({user,checking,login,logout,acceptSession,refreshUser,clearSession:clear}),[user,checking,login,logout,acceptSession,refreshUser,clear])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export const useAuth=()=>useContext(AuthContext)
