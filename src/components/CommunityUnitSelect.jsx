import {useEffect,useState} from 'react'
import {NavLink} from 'react-router-dom'
import {loadCatalog} from '../lib/management'

export default function CommunityUnitSelect({communityId,value,currentLabel='',legacyLabel='',onChange,disabled=false}){
  const [catalog,setCatalog]=useState({community:'',items:[],error:''}),[retry,setRetry]=useState(0)
  const community=String(communityId||'')
  useEffect(()=>{
    if(!community)return
    let active=true
    loadCatalog(`/comunidades/${community}/unidades`).then(items=>{
      if(active)setCatalog({community,items,error:''})
    }).catch(()=>{if(active)setCatalog({community,items:[],error:'No se pudieron cargar las unidades del edificio.'})})
    return()=>{active=false}
  },[community,retry])
  const ready=catalog.community===community,items=ready?catalog.items:[],loading=!!community&&!ready
  const selected=value?String(value):legacyLabel&&currentLabel===legacyLabel?'__legacy__':''
  const change=event=>{
    const id=event.target.value
    if(id==='__legacy__'){onChange({unidad_id:'',departamento:legacyLabel});return}
    const unit=items.find(item=>String(item.id)===id)
    onChange({unidad_id:unit?.id||'',departamento:unit?.codigo||''})
  }
  return <div><label>Departamento o unidad<select value={selected} disabled={disabled||!community||loading||!!(ready&&catalog.error)} onChange={change}>
    <option value="">{!community?'Seleccioná primero un edificio':loading?'Cargando unidades…':'Sin unidad vinculada'}</option>
    {legacyLabel&&<option value="__legacy__">{legacyLabel} · dato anterior, sin vincular</option>}
    {value&&!items.some(item=>String(item.id)===String(value))&&<option value={String(value)} disabled>{currentLabel||`Unidad #${value}`} · vínculo actual</option>}
    {items.filter(item=>item.activa||String(item.id)===String(value)).map(item=><option key={item.id} value={item.id} disabled={!item.activa}>{item.codigo}{item.activa?'':' · inactiva (vínculo actual)'}</option>)}
  </select></label>{ready&&catalog.error?<p className="muted" role="alert">{catalog.error} <button type="button" className="secondary" onClick={()=>{setCatalog({community:'',items:[],error:''});setRetry(number=>number+1)}}>Reintentar</button></p>:community&&ready&&!items.some(item=>item.activa)&&<p className="muted">No hay unidades activas. Podés registrarlas en <NavLink to="/planes">Mi suscripción / Planes SaaS</NavLink>.</p>}</div>
}
