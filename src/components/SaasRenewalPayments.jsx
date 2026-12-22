import {useCallback,useEffect,useState} from 'react'
import {NavLink,useSearchParams} from 'react-router-dom'
import {api} from '../lib/api'
import {errorMessage,label} from '../lib/management'
import {adamsReturnOrderId} from '../lib/adamspay-return'
import AdamsDemoCardPreview from './AdamsDemoCardPreview'

const amount=(value,currency)=>new Intl.NumberFormat('es-PY',{style:'currency',currency:currency||'USD',maximumFractionDigits:2}).format(value||0)
const calendar=value=>value?value.slice(0,10).split('-').reverse().join('/'):'—'
const time=value=>value?new Date(value).toLocaleString('es-PY'):'—'

function OrderCard({order,onConsult,onRetry,onDiscard,planName=null,busy,enabled=true}){
  const [showDemo,setShowDemo]=useState(false)
  const open=['creando','pendiente'].includes(order.estado)
  return <article className="panel saas-payment-card"><div className="saas-current-heading"><div><span className="eyebrow green">AdamsPay · Pruebas</span><h3>{amount(order.monto,order.moneda)} · {label(order.estado)}</h3></div><small>Orden {order.id}</small></div>
    <p>Creada {time(order.created_at)}. La deuda tiene vigencia hasta {time(order.expira_en)}.</p>
    {order.moneda!=='USD'&&<p>Referencia SaaS: {amount(order.precio_usd,'USD')} · Tipo de cambio de prueba: {order.tasa_usd_pyg} PYG/USD.</p>}
    {order.renovado_en&&<p className="success-notice">Renovación registrada el {time(order.renovado_en)}. Nuevo vencimiento: {calendar(order.vencimiento_nuevo)}.</p>}
    {order.incidencia&&<p className="alert" role="alert">{order.incidencia}</p>}
    {open&&<div className="button-row">{order.url_pago&&<button className="primary" disabled={busy||!enabled} onClick={()=>setShowDemo(true)}>Elegir método simulado y continuar</button>}<button className="secondary" disabled={busy||!enabled} onClick={()=>onConsult(order.id)}>Consultar y confirmar estado</button>{order.estado==='creando'&&onRetry&&<button className="secondary" disabled={busy||!enabled} onClick={()=>onRetry(order)}>Recuperar la misma orden</button>}</div>}
    {showDemo&&<AdamsDemoCardPreview quote={order} planName={planName} order={order} busy={busy} onClose={()=>setShowDemo(false)}/>}
    {order.estado==='creando'&&!order.url_pago&&onDiscard&&<button className="secondary" disabled={busy||!enabled} onClick={()=>onDiscard(order)}>Revisar y descartar intento no creado</button>}
    <p className="muted">No se mueve dinero real. Abrir el enlace o volver a la aplicación no confirma el pago: el servidor consulta AdamsPay antes de renovar.</p>
  </article>
}

export default function SaasRenewalPayments({communityId,subscription,settings,onChanged,communityActive}){
  const [previewOnly,setPreviewOnly]=useState(false)
  const [discarding,setDiscarding]=useState(null)
  const [result,setResult]=useState(null),[page,setPage]=useState(1),[busy,setBusy]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState(''),[confirmation,setConfirmation]=useState(null)
  const load=useCallback(async()=>{const {data}=await api.get(`/comunidades/${communityId}/suscripcion/cobros`,{params:{page}});setResult(data)},[communityId,page])
  useEffect(()=>{let current=true;api.get(`/comunidades/${communityId}/suscripcion/cobros`,{params:{page}}).then(({data})=>{if(current)setResult(data)}).catch(err=>{if(current)setError(errorMessage(err))});return()=>{current=false}},[communityId,page])
  const enabled=settings?.habilitado&&settings.listo&&communityActive
  const canRenew=subscription&&['activa','vencida'].includes(subscription.estado),quote=settings?.cotizacion
  const openOrder=result?.data.find(order=>['creando','pendiente'].includes(order.estado))
  const begin=()=>{setError('');setSuccess('');setConfirmation({nonce:crypto.randomUUID(),version:subscription.version,quote})}
  const create=async(existing=null)=>{
    const request=existing?{nonce:crypto.randomUUID(),version:existing.version_suscripcion,quote:{moneda:existing.moneda,monto:existing.monto}}:confirmation
    if(!request?.quote)return
    setBusy(true);setError('');setSuccess('')
    try{const {data}=await api.post(`/comunidades/${communityId}/suscripcion/checkout`,{version:request.version,solicitud_id:request.nonce,confirmar:true,moneda_confirmada:request.quote.moneda,monto_confirmado:request.quote.monto});await load();await onChanged();setSuccess(data.renovado_en?'Pago de pruebas confirmado y renovación registrada.':'Orden preparada. Continuá desde la vista de tarjeta demo hacia AdamsPay; el vencimiento todavía no cambió.');return data}
    catch(err){setError(errorMessage(err));await load().catch(()=>{})}finally{setBusy(false)}
  }
  const consult=async id=>{setBusy(true);setError('');setSuccess('');try{const {data}=await api.post(`/saas/cobros/${id}/consultar`);await load();await onChanged();setSuccess(data.estado==='pagado'?'Pago confirmado en AdamsPay de pruebas. La renovación se aplicó una sola vez.':data.estado==='revision'?'La operación requiere revisión administrativa.':`Estado consultado: ${label(data.estado)}. No se renovó por una simple redirección.`)}catch(err){setError(errorMessage(err))}finally{setBusy(false)}}
  const discard=async()=>{setBusy(true);setError('');setSuccess('');try{await api.post(`/saas/cobros/${discarding.id}/descartar-no-creada`,{confirmar:true});setDiscarding(null);setConfirmation(null);await load();setSuccess('Intento cerrado: la deuda no existe en AdamsPay. Su importe original se conserva en el historial. Podés confirmar la nueva orden en guaraníes.')}catch(err){setError(errorMessage(err))}finally{setBusy(false)}}
  return <section className="saas-section"><article className="panel management-panel"><div className="panel-head"><div><h2>Renovación con AdamsPay · Pruebas</h2><p>Cobro simulado en el panel del proveedor, separado de alquiler y expensas.</p></div></div><div className="management-form">
    {!settings?.habilitado&&<div className="notice">Integración preparada, todavía desactivada. No se enviarán deudas a AdamsPay hasta confirmar moneda y activar las credenciales privadas de Pruebas. La renovación local anterior continúa disponible.</div>}
    {settings?.habilitado&&!settings.listo&&<div className="alert">Falta confirmar la moneda o completar la configuración privada. No se sustituirá por una renovación sin pago.</div>}
    {quote&&<p><strong>Importe a confirmar: {amount(quote.monto,quote.moneda)}</strong> por un mes. Tarifa SaaS de referencia: {amount(quote.precio_usd,'USD')}.{quote.tasa_usd_pyg?` Conversión de prueba acordada: ${quote.tasa_usd_pyg} PYG/USD.`:''}</p>}
    <p>El método se elige dentro del checkout alojado por AdamsPay. No se almacenan tarjetas completas ni CVV en este sistema; las tarjetas guardadas requieren confirmar soporte de tokenización.</p>
    <p>AdamsPay se abre en otra pestaña. Si no hay retorno automático, cerrá esa pestaña o volvé a “Mi suscripción” y presioná “Consultar y confirmar estado” en la orden. No hace falta una URL de retorno para esta consulta manual.</p>
    {settings?.habilitado&&!settings.webhook_listo&&<p className="muted">Webhook pendiente de configuración. Para esta demo local podrás volver y usar “Consultar y confirmar estado”; la consulta se valida desde el servidor.</p>}
    {openOrder&&<p className="notice">Ya hay un intento abierto de {amount(openOrder.monto,openOrder.moneda)}. Consultá esa orden o, si no llegó a crearse, usá “Revisar y descartar intento no creado” más abajo antes de iniciar otro cobro. Su importe no se convertirá automáticamente.</p>}
    <div className="button-row"><button className="primary" disabled={!enabled||!canRenew||busy||!quote||!!openOrder||!result} onClick={begin}>Renovar suscripción</button>{quote&&<button className="secondary" disabled={busy} onClick={()=>setPreviewOnly(true)}>Ver métodos de pago demo</button>}</div>
    {confirmation&&<AdamsDemoCardPreview quote={confirmation.quote} planName={subscription?.plan.nombre} busy={busy} error={error} onPrepare={()=>create()} onClose={()=>setConfirmation(null)}/>}
    {previewOnly&&quote&&<AdamsDemoCardPreview quote={quote} planName={subscription?.plan.nombre} previewOnly onClose={()=>setPreviewOnly(false)}/>}
  </div></article>
    {error&&<div className="alert" role="alert">{error}</div>}{success&&<div className="success-notice" role="status">{success}</div>}
    {discarding&&<section className="panel confirmation-panel" role="alertdialog" aria-label="Confirmar revisión de intento"><h3>Revisar intento de {amount(discarding.monto,discarding.moneda)}</h3><p>Se consultará AdamsPay. Solo si la deuda no existe se cerrará este intento local, conservando su moneda, importe e historial. No cancela deudas externas ni pagos; después podrás confirmar una nueva orden en guaraníes.</p><div className="button-row"><button className="secondary" disabled={busy} onClick={()=>setDiscarding(null)}>Volver</button><button className="primary" disabled={busy} onClick={discard}>Consultar y descartar si no existe</button></div></section>}
    {result?.data.map(order=><OrderCard key={order.id} order={order} planName={Number(order.plan_id)===Number(subscription?.plan.id_plan)?subscription?.plan.nombre:null} onConsult={consult} onRetry={order.moneda===quote?.moneda&&Number(order.monto)===Number(quote?.monto)?create:null} onDiscard={setDiscarding} busy={busy} enabled={!!enabled}/>)}
    {result?.total===0&&<p className="muted">Todavía no hay órdenes de renovación enviadas a AdamsPay desde esta comunidad.</p>}
    {result&&result.last_page>1&&<div className="pagination"><button className="secondary" disabled={busy||page===1} onClick={()=>setPage(p=>p-1)}>Anterior</button><span>Página {result.current_page} de {result.last_page}</span><button className="secondary" disabled={busy||page>=result.last_page} onClick={()=>setPage(p=>p+1)}>Siguiente</button></div>}
  </section>
}

export function SaasPaymentReturnPage(){
  const [params]=useSearchParams(),id=adamsReturnOrderId(params),valid=!!id
  const [order,setOrder]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false)
  useEffect(()=>{let current=true;setError('');setOrder(null);if(valid)api.get(`/saas/cobros/${id}`).then(({data})=>{if(current)setOrder(data)}).catch(err=>{if(current)setError(errorMessage(err))});else setError('El retorno no identifica una orden SaaS válida. Consultá el historial de Mi suscripción.');return()=>{current=false}},[id,valid])
  const consult=async()=>{setBusy(true);setError('');try{const {data}=await api.post(`/saas/cobros/${id}/consultar`);setOrder(data)}catch(err){setError(errorMessage(err))}finally{setBusy(false)}}
  return <><div className="page-header"><div><span className="eyebrow green">AdamsPay · Pruebas</span><h1>Estado de tu renovación</h1><p>Volver desde AdamsPay no acredita por sí solo un pago.</p></div></div><div className="notice">Consultá el estado para que el servidor verifique la deuda con AdamsPay. Ningún parámetro de esta URL puede marcar la suscripción como pagada.</div>{error&&<div className="alert" role="alert">{error}</div>}{order&&<OrderCard order={order} onConsult={consult} busy={busy}/>}<NavLink className="secondary" to={order?`/planes?comunidad=${order.comunidad_id}`:'/planes'}>Volver a mi suscripción</NavLink></>
}
