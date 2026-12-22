const number=value=>new Intl.NumberFormat('es-PY',{maximumFractionDigits:0}).format(value)

export default function SaasReferencePrice({reference,showRate=true}){
  if(!reference)return null
  return <span className="saas-reference-price">Gs. {number(reference.monto)} / mes · referencia{showRate&&<small>USD 1 = Gs. {number(reference.tasa_usd_pyg)} · tipo de cambio de referencia acordado</small>}</span>
}
