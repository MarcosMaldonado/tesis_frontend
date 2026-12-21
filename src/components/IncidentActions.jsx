import {useState} from 'react'
import {CheckCircle2,Download} from 'lucide-react'
import {api} from '../lib/api'

const label=s=>s.replaceAll('_',' ').replace(/^./,x=>x.toUpperCase())
export default function IncidentActions({item,onUpdated}){
  const [state,setState]=useState(''),[comment,setComment]=useState('')
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState('')
  const submit=async(e)=>{
    e.preventDefault();setBusy(true);setError('');setSuccess('')
    try{
      await api.patch(`/incidencias/${item.id_incidencia}/estado`,{estado:state,estado_anterior:item.estado_actual,comentario:comment})
      await onUpdated();setState('');setComment('');setSuccess('El avance quedó registrado en el historial.')
    }catch(err){
      setError(Object.values(err.response?.data?.errors||{}).flat().join(' ')||err.response?.data?.message||'No se pudo actualizar la incidencia.')
      if(err.response?.status===409)await onUpdated()
    }finally{setBusy(false)}
  }
  if(!item.transiciones?.length&&!success)return null
  return <section className="workflow-panel"><h3>Actualizar seguimiento</h3>
    {error&&<div className="alert" role="alert">{error}</div>}{success&&<div className="success-notice" role="status">{success}</div>}
    {!!item.transiciones?.length&&<form className="management-form" onSubmit={submit}>
      <label>Nuevo estado<select value={state} onChange={e=>setState(e.target.value)} required><option value="">Seleccionar siguiente paso</option>{item.transiciones.map(s=><option key={s} value={s}>{label(s)}</option>)}</select></label>
      <label>Observación<textarea rows={3} maxLength={1000} value={comment} onChange={e=>setComment(e.target.value)} placeholder="Describí el avance o la validación del trabajo" required={['resuelto','cerrado'].includes(state)||item.estado_actual==='resuelto'}/></label>
      <button className="primary" disabled={busy||!state}><CheckCircle2 size={17}/>{busy?'Registrando…':'Registrar avance'}</button>
    </form>}
  </section>
}

export function AttachmentDownload({file}){
  const [busy,setBusy]=useState(false),[error,setError]=useState('')
  const download=async()=>{
    setBusy(true);setError('')
    try{
      const {data}=await api.get(`/archivos/${file.id_archivo}/descargar`,{responseType:'blob'})
      const url=URL.createObjectURL(data),anchor=document.createElement('a')
      anchor.href=url;anchor.download=file.nombre_archivo;document.body.appendChild(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
    }catch{setError('No se pudo descargar el archivo.')}finally{setBusy(false)}
  }
  return <div className="download-item"><button className="secondary" onClick={download} disabled={busy}><Download size={15}/>{busy?'Descargando…':file.nombre_archivo}</button>{error&&<span role="alert">{error}</span>}</div>
}
