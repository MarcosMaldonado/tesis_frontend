import {useCallback,useEffect,useState} from 'react'
import {api} from '../lib/api'

export default function NotificationsPage(){
  const [data,setData]=useState(null),[error,setError]=useState('')
  const load=useCallback(async(page=1)=>{const response=await api.get('/notificaciones',{params:{page}});setData(response.data)},[])
  useEffect(()=>{load().catch(()=>setError('No se pudieron cargar los avisos.'))},[load])
  const read=async(item)=>{try{await api.patch(`/notificaciones/${item.id_notificacion}/leer`);await load(data.avisos.current_page)}catch{setError('No se pudo marcar el aviso.')}}
  return <><div className="page-header"><div><span className="eyebrow green">Seguimiento personal</span><h1>Notificaciones</h1><p>{data?`${data.no_leidas} avisos sin leer`:'Cargando avisos…'}</p></div></div>{error&&<div className="alert" role="alert">{error}</div>}<section className="notification-list">{data?.avisos.data.map(item=><article className={`panel notification-item ${item.leida?'read':''}`} key={item.id_notificacion}><div><h2>{item.asunto}</h2><p>{item.mensaje}</p><small>{new Date(item.fecha_envio).toLocaleString('es-PY')}</small></div>{!item.leida&&<button className="secondary" onClick={()=>read(item)}>Marcar leído</button>}</article>)}</section>{data?.avisos.data.length===0&&<p className="detail-loading">Todavía no tenés notificaciones.</p>}{data&&<div className="pagination"><button className="secondary" disabled={data.avisos.current_page===1} onClick={()=>load(data.avisos.current_page-1).catch(()=>setError('No se pudo cargar la página.'))}>Anterior</button><span>Página {data.avisos.current_page} de {data.avisos.last_page}</span><button className="secondary" disabled={data.avisos.current_page===data.avisos.last_page} onClick={()=>load(data.avisos.current_page+1).catch(()=>setError('No se pudo cargar la página.'))}>Siguiente</button></div>}</>
}
