import {useCallback,useEffect,useRef,useState} from 'react'
import {NavLink,useParams} from 'react-router-dom'
import {ArrowLeft,CheckCircle2,Image,Upload,XCircle} from 'lucide-react'
import {api} from '../lib/api'
import {useAuth} from '../context/AuthContext'
import {errorMessage,label,loadCatalog,money} from '../lib/management'
import {SelectedPhotos} from '../components/IncidentPhotos'
import {MAX_UPLOAD_BYTES} from '../lib/upload-limits'
import {dateLabel,paymentState,periodLabel} from '../lib/paymentPresentation'

const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Asuncion',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())

function PayerAssignment({payment,onUpdated}){
  const [editing,setEditing]=useState(false),[resident,setResident]=useState(payment.pago_por_vecino),[payer,setPayer]=useState(String(payment.usuario_id)),[residents,setResidents]=useState([]),[busy,setBusy]=useState(false),[error,setError]=useState('')
  useEffect(()=>{let current=true;loadCatalog(`/cobros/vecinos?comunidad_id=${payment.comunidad_id}`).then(data=>{if(current)setResidents(data)}).catch(err=>{if(current)setError(errorMessage(err))});return()=>{current=false}},[payment.comunidad_id])
  const submit=async(e)=>{e.preventDefault();setBusy(true);setError('');try{await api.patch(`/presupuestos/${payment.id_pago}/responsable`,{pago_por_vecino:resident,...(resident?{vecino_id:Number(payer)}:{})});await onUpdated();setEditing(false)}catch(err){setError(errorMessage(err))}finally{setBusy(false)}}
  return <div className="payer-assignment"><button className="secondary" onClick={()=>setEditing(v=>!v)}>{editing?'Cerrar':'Cambiar responsable del pago'}</button>{editing&&<form className="management-form" onSubmit={submit}><label className="checkbox-label"><input type="checkbox" checked={resident} onChange={e=>setResident(e.target.checked)}/>El pago será realizado por el vecino</label>{resident&&<label>Vecino responsable<select value={payer} onChange={e=>setPayer(e.target.value)} required><option value="">Seleccionar vecino</option>{residents.map(v=><option key={v.id_usuario} value={v.id_usuario}>{v.nombre}{v.departamento?` · ${v.departamento}`:''}</option>)}</select></label>}{error&&<div className="alert" role="alert">{error}</div>}<button className="primary" disabled={busy}>{busy?'Guardando…':'Guardar responsable'}</button></form>}</div>
}

function ReceiptImage({receipt}){
  const [url,setUrl]=useState(''),[error,setError]=useState(''),dialog=useRef(null)
  useEffect(()=>{const controller=new AbortController();let localUrl
    api.get(`/comprobantes/${receipt.id}/imagen`,{responseType:'blob',signal:controller.signal}).then(({data})=>{
      if(controller.signal.aborted)return
      if(!['image/jpeg','image/png','image/webp'].includes(data.type)){setError('Formato de comprobante no disponible.');return}
      localUrl=URL.createObjectURL(data);setUrl(localUrl)
    }).catch(()=>{if(!controller.signal.aborted)setError('No se pudo cargar el comprobante.')})
    return()=>{controller.abort();if(localUrl)URL.revokeObjectURL(localUrl)}
  },[receipt.id])
  return <div className="receipt-image">{error?<p role="alert">{error}</p>:url?<><button type="button" onClick={()=>dialog.current.showModal()} aria-label={`Ampliar comprobante ${receipt.nombre_archivo}`}><img src={url} alt={`Comprobante: ${receipt.nombre_archivo}`}/></button><dialog className="photo-viewer" ref={dialog}><button className="secondary" onClick={()=>dialog.current.close()}>Cerrar comprobante</button><img src={url} alt={receipt.nombre_archivo}/></dialog></>:<p className="muted">Cargando imagen…</p>}</div>
}

export default function PaymentRecordPage(){
  const {id}=useParams(),{user}=useAuth(),manager=['administrador','superadministrador'].includes(user.role.nombre)
  const [payment,setPayment]=useState(null),[error,setError]=useState(''),[success,setSuccess]=useState(''),[busy,setBusy]=useState(false)
  const [form,setForm]=useState({fecha_declarada:today(),metodo:'transferencia',referencia:'',observacion:''}),[file,setFile]=useState(null),[nonce,setNonce]=useState(()=>crypto.randomUUID())
  const [review,setReview]=useState(null),[reason,setReason]=useState(''),[registering,setRegistering]=useState(false),input=useRef(null)
  const load=useCallback(async()=>{const {data}=await api.get(`/pagos/${id}/detalle`);setPayment(data)},[id])
  useEffect(()=>{load().catch(err=>setError(errorMessage(err)))},[load])
  const field=(key,value)=>{setForm(f=>({...f,[key]:value}));setNonce(crypto.randomUUID())}
  const choose=e=>{const selected=e.target.files[0];setError('');if(selected&&(selected.size>MAX_UPLOAD_BYTES||!['image/jpeg','image/png','image/webp'].includes(selected.type))){setError('Elegí una imagen JPG, PNG o WebP de hasta 5 MB.');e.target.value='';setFile(null);return}setFile(selected||null);setNonce(crypto.randomUUID())}
  const register=async(e)=>{
    e.preventDefault();if(!file){setError('Adjuntá la imagen del comprobante.');return}setBusy(true);setError('');setSuccess('')
    const data=new FormData();Object.entries(form).forEach(([key,value])=>{if(value)data.append(key,value)});data.append('solicitud_id',nonce);data.append('comprobante',file)
    try{await api.post(`/pagos/${id}/registrar`,data);await load();setRegistering(false);setFile(null);setNonce(crypto.randomUUID());if(input.current)input.current.value='';setSuccess('Pago registrado con comprobante. Está pendiente de verificación por la administración.')}
    catch(err){setError(errorMessage(err))}finally{setBusy(false)}
  }
  const decide=async()=>{
    setBusy(true);setError('')
    try{if(review.legacy)await api.patch(`/pagos/${id}/verificar-historico`,{motivo:reason});else await api.patch(`/comprobantes/${review.id}/revisar`,{decision:review.decision,motivo:reason||null});await load();setReview(null);setReason('');setSuccess(review.decision==='rechazar'?'Comprobante rechazado. El vecino puede presentar uno nuevo.':'Pago verificado y registrado en auditoría.')}
    catch(err){setError(errorMessage(err))}finally{setBusy(false)}
  }
  if(!payment)return <><NavLink className="back-link" to={user.role.nombre==='vecino'?'/mensualidades':'/presupuestos'}><ArrowLeft size={17}/>Volver a {user.role.nombre==='vecino'?'mis mensualidades':'presupuestos'}</NavLink>{error?<div className="alert" role="alert">{error}</div>:<p className="detail-loading">Cargando registro de pago…</p>}</>
  const monthly=payment.tipo!=='presupuesto',pending=payment.comprobantes.find(c=>c.estado_revision==='pendiente')
  const canRegister=payment.estado_pago==='pendiente'&&!pending&&!payment.verificado_en&&(manager||(user.role.nombre==='vecino'&&payment.pago_por_vecino&&payment.usuario_id===user.id_usuario))
  const openReview=(receipt,decision,legacy=false)=>{setReview({id:receipt?.id,decision,legacy});setReason('');setSuccess('')}
  return <><NavLink className="back-link" to={monthly?'/mensualidades':'/presupuestos'}><ArrowLeft size={17}/>Volver a {monthly?'mensualidades':'presupuestos'}</NavLink><div className="page-header"><div><span className="eyebrow green">{monthly?`${label(payment.tipo)} · ${periodLabel(payment.periodo)}`:'Presupuesto de incidencia'}</span><h1>{payment.concepto||payment.incidencia?.titulo||'Registro de pago'}</h1><p>{payment.comunidad.nombre} · {paymentState(payment)}</p></div>{canRegister&&<button className="primary" onClick={()=>setRegistering(v=>!v)}><Upload size={17}/>{registering?'Cerrar formulario':'Registrar pago'}</button>}</div>
    {error&&<div className="alert" role="alert">{error}</div>}{success&&<div className="success-notice" role="status">{success}</div>}
    <article className="panel profile-section payment-record-summary"><h2>{money(payment.monto)}</h2><dl className="profile-facts"><div><dt>Responsable</dt><dd>{payment.pago_por_vecino?payment.usuario?.nombre||'Vecino asignado':'Administración del edificio'}{payment.departamento?` · Unidad ${payment.departamento}`:''}</dd></div><div><dt>Vencimiento</dt><dd>{dateLabel(payment.vencimiento)}</dd></div>{monthly&&<div><dt>Período</dt><dd>{periodLabel(payment.periodo)}</dd></div>}{payment.incidencia&&<div><dt>Incidencia</dt><dd><NavLink to={`/incidencias/${payment.incidencia.id_incidencia}`}>#{payment.incidencia.id_incidencia} · {payment.incidencia.titulo}</NavLink></dd></div>}<div><dt>Estado</dt><dd>{paymentState(payment)}</dd></div></dl>
      {payment.verificado_en&&<div className="verified-payment"><button className="secondary" disabled><CheckCircle2 size={18}/>Pago verificado</button><p>Verificado por {payment.verificador?.nombre||'Administración'} el {new Date(payment.verificado_en).toLocaleString('es-PY',{timeZone:'America/Asuncion'})}.</p></div>}
      {manager&&!monthly&&payment.estado_pago==='pendiente'&&payment.comprobantes.length===0&&<PayerAssignment key={payment.usuario_id} payment={payment} onUpdated={load}/>}
      {manager&&payment.estado_pago==='pagado'&&!payment.verificado_en&&payment.origen==='pasarela'&&<div className="notice"><p>Pago histórico registrado como pagado. Falta su revisión administrativa; no se adjuntó un comprobante en el nuevo flujo.</p><button className="secondary" onClick={()=>openReview(null,'verificar',true)}><CheckCircle2 size={16}/>Marcar pago verificado</button></div>}
    </article>
    {registering&&canRegister&&<article className="panel management-panel"><div className="panel-head"><div><h2>Registrar pago</h2><p>Registro completo por {money(payment.monto)}. El comprobante será revisado.</p></div></div><form className="management-form" onSubmit={register}><div className="form-two"><label>Fecha del pago declarado<input type="date" value={form.fecha_declarada} max={today()} onChange={e=>field('fecha_declarada',e.target.value)} required/></label><label>Medio de pago<select value={form.metodo} onChange={e=>field('metodo',e.target.value)}><option value="transferencia">Transferencia</option><option value="deposito">Depósito</option><option value="efectivo">Efectivo</option><option value="otro">Otro</option></select></label><label>Referencia / número de operación<input maxLength={120} value={form.referencia} onChange={e=>field('referencia',e.target.value)}/></label><label>Observación<input maxLength={1000} value={form.observacion} onChange={e=>field('observacion',e.target.value)}/></label></div><label className="file-picker"><span><Image size={17}/>Imagen del comprobante<input ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} required/></span><small>JPG, PNG o WebP, máximo 5 MB. El comprobante no queda público.</small></label>{file&&<SelectedPhotos files={[file]}/>}<p className="muted">Adjuntar una imagen no acredita por sí solo la recepción del dinero. No se procesan pagos ni transferencias desde este botón.</p><div className="button-row"><button className="secondary" type="button" disabled={busy} onClick={()=>setRegistering(false)}>Cancelar</button><button className="primary" disabled={busy||!file}>{busy?'Registrando…':'Enviar comprobante y registrar pago'}</button></div></form></article>}
    {review&&<section className="panel confirmation-panel" role="alertdialog" aria-label="Revisar comprobante de pago"><h2>{review.decision==='rechazar'?'Rechazar comprobante':'Marcar pago verificado'}</h2><p>{review.decision==='rechazar'?'Indicá por qué se rechaza. El cargo seguirá pendiente y se conservará la imagen.':'Confirmá que revisaste el comprobante y contrastaste la recepción del importe completo. Esta acción registrará quién verificó el pago y cuándo.'}</p><div className="management-form review-payment-form"><label>{review.decision==='rechazar'||review.legacy?'Motivo / referencia de la revisión (obligatorio)':'Observación de la revisión (opcional)'}<textarea rows={3} maxLength={1000} value={reason} onChange={e=>setReason(e.target.value)}/></label><div className="button-row"><button className="secondary" disabled={busy} onClick={()=>setReview(null)}>Cancelar</button><button className="primary" disabled={busy||((review.decision==='rechazar'||review.legacy)&&reason.trim().length<5)} onClick={decide}>{busy?'Guardando…':review.decision==='rechazar'?'Confirmar rechazo':'Confirmar pago verificado'}</button></div></div></section>}
    <section className="receipt-history"><h2>Comprobantes y revisión</h2>{payment.comprobantes.length===0?<article className="panel"><p className="detail-loading">Sin comprobante registrado.</p></article>:payment.comprobantes.map(c=><article className="panel profile-section receipt-card" key={c.id}><div><h3>{c.estado_revision==='verificado'?'Comprobante verificado':c.estado_revision==='rechazado'?'Comprobante rechazado':'Comprobante por verificar'}</h3><p className="muted">Declarado el {dateLabel(c.fecha_declarada)} · {label(c.metodo)} · Registrado por {c.registrado_por?.nombre||'Usuario'}</p>{c.referencia&&<p>Referencia: {c.referencia}</p>}{c.observacion&&<p>Observación: {c.observacion}</p>}{c.revisor&&<p>Revisión: {c.revisor.nombre} · {new Date(c.revisado_en).toLocaleString('es-PY',{timeZone:'America/Asuncion'})}</p>}{c.motivo_revision&&<p>Motivo: {c.motivo_revision}</p>}{manager&&c.estado_revision==='pendiente'&&payment.estado_pago==='pendiente'&&<div className="button-row"><button className="primary" disabled={busy} onClick={()=>openReview(c,'verificar')}><CheckCircle2 size={17}/>Marcar pago verificado</button><button className="secondary danger-text" disabled={busy} onClick={()=>openReview(c,'rechazar')}><XCircle size={17}/>Rechazar comprobante</button></div>}</div><ReceiptImage receipt={c}/></article>)}</section>
  </>
}
