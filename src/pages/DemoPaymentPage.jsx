import {useEffect,useState} from 'react'
import {NavLink,useParams} from 'react-router-dom'
import {ArrowLeft,CheckCircle2,ShieldCheck} from 'lucide-react'
import {api} from '../lib/api'

const money=value=>new Intl.NumberFormat('es-PY',{style:'currency',currency:'PYG',maximumFractionDigits:0}).format(value)

export default function DemoPaymentPage(){
  const {debtId}=useParams()
  const [payment,setPayment]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false)
  useEffect(()=>{
    let current=true
    api.get(`/pagos/demo/${encodeURIComponent(debtId)}`).then(({data})=>{if(current)setPayment(data)})
      .catch(err=>{if(current)setError(err.response?.status===403||err.response?.status===404?'Este pago no está disponible para tu cuenta.':'No se pudo cargar el pago. Intentá nuevamente.')})
    return()=>{current=false}
  },[debtId])
  const confirm=async()=>{
    setBusy(true);setError('')
    try{const {data}=await api.post(`/pagos/${payment.id_pago}/confirmar-demo`);setPayment({...payment,...data})}
    catch(err){setError(err.response?.data?.message||'No se pudo confirmar el pago de prueba.')}
    finally{setBusy(false)}
  }
  return <>
    <NavLink to="/pagos" className="back-link"><ArrowLeft size={17}/>Volver a pagos</NavLink>
    <div className="page-header"><div><h1>Pago de demostración</h1><p>Probá el recorrido de pago sin utilizar dinero real.</p></div></div>
    {error&&<div className="alert" role="alert">{error}</div>}
    {payment?<article className="panel demo-checkout">
      <div className="demo-payment-notice"><ShieldCheck size={22}/><span>Entorno de prueba. No ingreses datos de tarjeta ni información bancaria.</span></div>
      <span className="muted">Documento {payment.doc_id}</span>
      <h2>{money(payment.monto)}</h2><p>{payment.incidencia?.titulo||'Pago de la comunidad'}</p>
      {payment.estado_pago==='pendiente'?<button className="primary" disabled={busy} onClick={confirm}>{busy?'Confirmando…':'Confirmar pago de prueba'}</button>:payment.estado_pago==='pagado'?<div className="success-notice" role="status"><CheckCircle2 size={19}/>Pago de prueba confirmado.</div>:<p>Este pago ya no está pendiente.</p>}
    </article>:!error&&<p className="detail-loading" role="status">Cargando pago…</p>}
  </>
}
