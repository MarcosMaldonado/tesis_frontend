import {useEffect,useState} from 'react'
import {NavLink,useNavigate} from 'react-router-dom'
import {ChevronRight,Plus,Search} from 'lucide-react'
import {api} from '../lib/api'
import {useAuth} from '../context/AuthContext'

const label=s=>s.replaceAll('_',' ').replace(/^./,x=>x.toUpperCase())
export default function IncidentsPage(){
  const {user}=useAuth()
  const navigate=useNavigate()
  const [query,setQuery]=useState(''),[state,setState]=useState(''),[priority,setPriority]=useState(''),[page,setPage]=useState(1)
  const [data,setData]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true)
  useEffect(()=>{
    let current=true
    const timer=setTimeout(()=>{
      setLoading(true);setError('')
      api.get('/incidencias',{params:{buscar:query||undefined,estado_actual:state||undefined,prioridad:priority||undefined,page}})
        .then(r=>{if(current)setData(r.data)}).catch(()=>{if(current)setError('No se pudieron cargar las incidencias. Revisá la conexión e intentá nuevamente.')})
        .finally(()=>{if(current)setLoading(false)})
    },250)
    return()=>{current=false;clearTimeout(timer)}
  },[query,state,priority,page])
  const filter=(setter,value)=>{setter(value);setPage(1)}
  return <><div className="page-header"><div><span className="eyebrow green">Gestión operativa</span><h1>Incidencias</h1><p>Buscá y recorré todos los reportes que podés consultar.</p></div>{user.role.nombre!=='proveedor'&&<NavLink to="/incidencias/nueva" className="primary"><Plus size={18}/>Nueva incidencia</NavLink>}</div>
    <article className="panel"><div className="filters"><label className="search"><span className="sr-only">Buscar incidencias</span><Search/><input placeholder="Buscar por título o descripción" value={query} onChange={e=>filter(setQuery,e.target.value)}/></label>
      <select aria-label="Filtrar por estado" value={state} onChange={e=>filter(setState,e.target.value)}><option value="">Todos los estados</option>{['pendiente','asignado','en_proceso','requiere_repuesto','resuelto','cerrado'].map(s=><option value={s} key={s}>{label(s)}</option>)}</select>
      <select aria-label="Filtrar por prioridad" value={priority} onChange={e=>filter(setPriority,e.target.value)}><option value="">Todas las prioridades</option>{['baja','media','alta','urgente'].map(s=><option value={s} key={s}>{label(s)}</option>)}</select>
    </div>
    {error&&<div className="alert" role="alert">{error}</div>}
    {loading?<p className="detail-loading" role="status">Cargando incidencias…</p>:data?.data.length?<div className="table-wrap"><table><thead><tr><th>Incidencia</th><th>Prioridad</th><th>Estado</th><th>Proveedor</th><th>Fecha</th></tr></thead><tbody>{data.data.map(item=><tr className="incident-row" key={item.id_incidencia} onClick={e=>{if(!e.target.closest("a"))navigate(`/incidencias/${item.id_incidencia}`)}}><td><NavLink className="incident-title-link" to={`/incidencias/${item.id_incidencia}`}><strong>#{String(item.id_incidencia).padStart(4,'0')} · {item.titulo}</strong><ChevronRight size={16}/></NavLink><span>{item.descripcion}</span></td><td><span className={`priority ${item.prioridad}`}>{label(item.prioridad)}</span></td><td><span className={`badge ${item.estado_actual}`}>{label(item.estado_actual)}</span></td><td>{item.proveedor?.nombre_completo||'Sin asignar'}</td><td>{new Date(item.fecha_creacion).toLocaleDateString('es-PY')}</td></tr>)}</tbody></table></div>:!error&&<p className="detail-loading">No hay incidencias que coincidan con la búsqueda.</p>}
    {data&&<div className="pagination"><button className="secondary" disabled={page===1||loading} onClick={()=>setPage(p=>p-1)}>Anterior</button><span>Página {data.current_page} de {data.last_page} · {data.total} reportes</span><button className="secondary" disabled={page>=data.last_page||loading} onClick={()=>setPage(p=>p+1)}>Siguiente</button></div>}
    </article>
  </>
}
