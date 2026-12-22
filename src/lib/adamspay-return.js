export function adamsReturnOrderId(params){
  const ids=[...params.getAll('doc_id'),...params.getAll('doc')]
  if(!ids.length||new Set(ids).size!==1)return null
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(ids[0])?ids[0]:null
}
