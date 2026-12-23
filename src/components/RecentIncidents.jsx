import {NavLink} from 'react-router-dom'
import {ChevronRight} from 'lucide-react'
import './RecentIncidents.css'

const label=value=>String(value||'').replaceAll('_',' ').replace(/^./,text=>text.toUpperCase())

export default function RecentIncidents({items,children}){
  return <><div className="recent-incidents-table">{children}</div>{items.length>0&&<ul className="recent-incidents-cards" aria-label="Actividad reciente de incidencias">{items.map(item=><li key={item.id_incidencia}><NavLink className="recent-incident-card" to={`/incidencias/${item.id_incidencia}`} aria-label={`Ver incidencia #${item.id_incidencia}: ${item.titulo}`}>
    <div className="recent-incident-heading"><strong>#{String(item.id_incidencia).padStart(4,'0')} · {item.titulo}</strong><ChevronRight size={18} aria-hidden="true"/></div>
    <p>{item.descripcion}</p><div className="recent-incident-badges"><span className={`priority ${item.prioridad}`}>{label(item.prioridad)}</span><span className={`badge ${item.estado_actual}`}>{label(item.estado_actual)}</span></div>
    <dl><div><dt>Proveedor</dt><dd>{item.proveedor?.nombre_completo||'Sin asignar'}</dd></div><div><dt>Fecha</dt><dd>{new Date(item.fecha_creacion).toLocaleDateString('es-PY')}</dd></div></dl>
  </NavLink></li>)}</ul>}</>
}
