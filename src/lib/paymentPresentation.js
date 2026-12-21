import {label} from './management'

export const paymentState=p=>p.verificado_en?'Pago verificado':p.estado_pago==='pagado'?'Pagado · sin revisión administrativa':p.estado_pago==='pendiente'&&p.comprobantes?.some(c=>c.estado_revision==='pendiente')?'Por verificar':label(p.estado_pago)
export const dateLabel=value=>value?String(value).slice(0,10).split('-').reverse().join('/'):'Sin fecha'
export const periodLabel=value=>value?String(value).slice(0,7).split('-').reverse().join('/'):'—'
