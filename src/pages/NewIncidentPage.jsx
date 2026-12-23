import {useEffect,useRef,useState} from 'react'
import {useNavigate} from 'react-router-dom'
import {ChevronRight,Paperclip} from 'lucide-react'
import {api} from '../lib/api'
import {useAuth} from '../context/AuthContext'
import {SelectedPhotos} from '../components/IncidentPhotos'
import {loadCatalog} from '../lib/management'
import {validateUploads} from '../lib/upload-limits'

export default function NewIncidentPage(){
  const navigate=useNavigate(),{user}=useAuth()
  const [form,setForm]=useState({titulo:'',descripcion:'',prioridad:'media',comunidad_id:''})
  const [files,setFiles]=useState([]),[communities,setCommunities]=useState([]),[error,setError]=useState(''),[busy,setBusy]=useState(false)
  const [fileError,setFileError]=useState(''),fileInput=useRef(null)
  const isSuper=user.role.nombre==='superadministrador'
  useEffect(()=>{if(isSuper)loadCatalog('/comunidades').then(items=>setCommunities(items.filter(c=>c.activa))).catch(()=>setError('No se pudieron cargar las comunidades.'))},[isSuper])
  const field=(key,value)=>setForm(f=>({...f,[key]:value}))
  const chooseFiles=e=>{
    const selected=Array.from(e.target.files)
    if(!selected.length)return
    const validation=validateUploads(selected)
    if(validation){setFileError(validation);e.target.value='';return}
    setFileError('');setError('');setFiles(selected)
  }
  const clearFiles=()=>{setFiles([]);setFileError('');if(fileInput.current)fileInput.current.value=''}
  const submit=async(e)=>{
    e.preventDefault();if(fileError||busy)return;setBusy(true);setError('')
    const data=new FormData()
    for(const [key,value] of Object.entries(form))if(value)data.append(key,value)
    files.forEach(file=>data.append('archivos[]',file))
    data.append('cantidad_archivos',String(files.length))
    try{const response=await api.post('/incidencias',data);navigate(`/incidencias/${response.data.id_incidencia}`)}
    catch(err){setError(Object.values(err.response?.data?.errors||{}).flat().join(' ')||err.response?.data?.message||'No se pudo registrar la incidencia. Podés reintentar sin perder el formulario.')}
    finally{setBusy(false)}
  }
  return <><div className="page-header"><div><span className="eyebrow green">Nuevo reporte</span><h1>Contanos qué ocurrió</h1><p>Describí el problema y adjuntá evidencia para facilitar su atención.</p></div></div>
    <article className="panel management-panel"><form className="management-form" onSubmit={submit}>
      {isSuper&&<label>Comunidad<select value={form.comunidad_id} onChange={e=>field('comunidad_id',e.target.value)} required><option value="">Seleccionar comunidad</option>{communities.map(c=><option value={c.id_comunidad} key={c.id_comunidad}>{c.nombre}</option>)}</select></label>}
      <label>Título<input value={form.titulo} onChange={e=>field('titulo',e.target.value)} maxLength={160} required/></label>
      <label>Descripción<textarea value={form.descripcion} onChange={e=>field('descripcion',e.target.value)} maxLength={5000} required rows={5}/></label>
      <label>Prioridad<select value={form.prioridad} onChange={e=>field('prioridad',e.target.value)}>{['baja','media','alta','urgente'].map(s=><option key={s} value={s}>{s[0].toUpperCase()+s.slice(1)}</option>)}</select></label>
      <label className="file-picker"><span><Paperclip size={17}/>Fotografías o documentos (opcional)</span><input ref={fileInput} type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" multiple onChange={chooseFiles} disabled={busy} aria-invalid={!!fileError} aria-describedby={fileError?'incident-file-error':undefined}/><small>Hasta 5 archivos de 5 MB cada uno. JPG, PNG, WebP o PDF.</small></label>
      {fileError&&<div className="alert" id="incident-file-error" role="alert">{fileError}</div>}
      {(files.length>0||fileError)&&<button className="secondary" type="button" disabled={busy} onClick={clearFiles}>{fileError?'Descartar selección y continuar sin adjuntos':'Quitar adjuntos'}</button>}
      {files.length>0&&<ul className="selected-files">{files.map((file,i)=><li key={i}>{file.name} ({Math.ceil(file.size/1024)} KB)</li>)}</ul>}
      <SelectedPhotos files={files}/>
      {error&&<div className="alert" role="alert">{error}</div>}
      <div className="button-row"><button className="secondary" type="button" onClick={()=>navigate('/incidencias')}>Cancelar</button><button className="primary" disabled={busy||!!fileError}>{busy?'Registrando…':'Registrar incidencia'}<ChevronRight size={17}/></button></div>
    </form></article>
  </>
}
