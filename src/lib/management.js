import {api} from './api'

export const errorMessage=err=>Object.values(err.response?.data?.errors||{}).flat().join(' ')||err.response?.data?.message||'No fue posible completar la operación.'
export const label=value=>String(value||'').replaceAll('_',' ').replace(/^./,s=>s.toUpperCase())
export const money=value=>new Intl.NumberFormat('es-PY',{style:'currency',currency:'PYG',maximumFractionDigits:0}).format(value||0)
export async function loadCatalog(path){
  const items=[];let page=1,last=1
  do{const {data}=await api.get(path,{params:{page,per_page:100}});items.push(...data.data);last=data.last_page;page++}while(page<=last)
  return items
}
export function saveBlob(blob,name){
  const url=URL.createObjectURL(blob),anchor=document.createElement('a')
  anchor.href=url;anchor.download=name;document.body.appendChild(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
}

export async function blobError(err){
  if(err.response?.data instanceof Blob){try{const data=JSON.parse(await err.response.data.text());return Object.values(data.errors||{}).flat().join(' ')||data.message}catch{return 'No se pudo generar el PDF.'}}
  return errorMessage(err)
}
