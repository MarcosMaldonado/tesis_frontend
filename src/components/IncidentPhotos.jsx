import {useEffect,useRef,useState} from 'react'
import {Camera,ImageOff,Upload,X} from 'lucide-react'
import {api} from '../lib/api'
import {useAuth} from '../context/AuthContext'
import {validateUploads} from '../lib/upload-limits'

const isPhoto=file=>['image/jpeg','image/png','image/webp'].includes(file.tipo_archivo)

function LocalPhoto({file}){
  const [url,setUrl]=useState('')
  useEffect(()=>{const localUrl=URL.createObjectURL(file);setUrl(localUrl);return()=>URL.revokeObjectURL(localUrl)},[file])
  return <figure><img src={url||undefined} alt={`Vista previa de ${file.name}`}/><figcaption>{file.name}</figcaption></figure>
}
export function SelectedPhotos({files}){
  const images=files.filter(file=>['image/jpeg','image/png','image/webp'].includes(file.type))
  return images.length>0&&<div className="photo-grid selected-photos">{images.map((file,i)=><LocalPhoto file={file} key={`${file.name}-${i}`}/>)}</div>
}

function PrivatePhoto({file}){
  const [url,setUrl]=useState(''),[error,setError]=useState('')
  const dialog=useRef(null)
  useEffect(()=>{
    const controller=new AbortController();let localUrl
    api.get(`/archivos/${file.id_archivo}/descargar`,{responseType:'blob',signal:controller.signal}).then(({data})=>{
      if(controller.signal.aborted)return
      if(!['image/jpeg','image/png','image/webp'].includes(data.type)){setError('Formato de foto no disponible.');return}
      localUrl=URL.createObjectURL(data);setUrl(localUrl)
    }).catch(()=>{if(!controller.signal.aborted)setError('No se pudo cargar la foto. Intentá recargar la incidencia.')})
    return()=>{controller.abort();if(localUrl)URL.revokeObjectURL(localUrl)}
  },[file.id_archivo])
  return <figure>{error?<p role="alert">{error}</p>:url?<><button type="button" className="photo-thumbnail" onClick={()=>dialog.current.showModal()} aria-label={`Ampliar foto ${file.nombre_archivo}`}><img src={url} alt={file.nombre_archivo}/></button><dialog className="photo-viewer" ref={dialog}><button className="secondary" onClick={()=>dialog.current.close()}><X size={18}/>Cerrar foto</button><img src={url} alt={file.nombre_archivo}/><p>{file.nombre_archivo}</p></dialog></>:<div className="photo-loading">Cargando foto…</div>}<figcaption>{file.nombre_archivo}</figcaption></figure>
}

export default function IncidentPhotos({item,onUpdated}){
  const {user}=useAuth()
  const photos=(item.archivos||[]).filter(isPhoto),input=useRef(null)
  const [files,setFiles]=useState([]),[error,setError]=useState(''),[busy,setBusy]=useState(false)
  const canUpload=item.estado_actual!=='cerrado'&&(item.archivos?.length||0)<5&&(['administrador','superadministrador','proveedor'].includes(user.role.nombre)||Number(item.vecino_id)===Number(user.id_usuario))
  const choose=e=>{
    const chosen=Array.from(e.target.files),remaining=5-(item.archivos?.length||0)
    if(!chosen.length)return
    const validation=validateUploads(chosen,{photosOnly:true,maxCount:remaining})
    if(validation){setError(validation);e.target.value='';setFiles([]);return}
    setFiles(chosen);setError('')
  }
  const upload=async(e)=>{
    e.preventDefault();setBusy(true);setError('');const data=new FormData();files.forEach(file=>data.append('archivos[]',file))
    data.append('cantidad_archivos',String(files.length))
    try{await api.post(`/incidencias/${item.id_incidencia}/fotos`,data);setFiles([]);if(input.current)input.current.value='';await onUpdated()}
    catch(err){setError(Object.values(err.response?.data?.errors||{}).flat().join(' ')||err.response?.data?.message||'No se pudieron guardar las fotos.')}
    finally{setBusy(false)}
  }
  return <section className="incident-photos"><h3><Camera size={19}/>Fotografías de la incidencia</h3>{photos.length?<div className="photo-grid">{photos.map(file=><PrivatePhoto file={file} key={file.id_archivo}/>)}</div>:<div className="photo-empty"><ImageOff size={30}/><strong>Sin foto</strong><p>No se adjuntaron fotografías a esta incidencia.</p></div>}{canUpload&&<form className="management-form photo-upload" onSubmit={upload}><label className="file-picker"><span><Camera size={17}/>Agregar fotos</span><input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={choose} disabled={busy}/><small>JPG, PNG o WebP, hasta 5 MB por foto. Máximo 5 archivos por incidencia.</small></label><SelectedPhotos files={files}/>{files.length>0&&<button className="primary" disabled={busy}><Upload size={16}/>{busy?'Subiendo…':'Guardar fotos'}</button>}</form>}{error&&<div className="alert" role="alert">{error}</div>}</section>
}
