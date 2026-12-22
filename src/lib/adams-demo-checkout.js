const newDemoEndings=['4545','6767','2323']

export function nextDemoCardEnding(previous=null){
  return newDemoEndings[(newDemoEndings.indexOf(previous)+1)%newDemoEndings.length]
}

// Only fictional, fixed display metadata. Never a PAN, expiry, CVV or payment token.
export function demoMethodSelection(method,newEnding=null){
  if(method==='demo')return {id:'demo',label:'Tarjeta demo · 8989',ending:'8989'}
  if(method==='other')return {id:'other',label:'Otro · Simulador sin tarjeta',ending:null}
  if(method==='new'&&newDemoEndings.includes(newEnding))return {id:'new',label:`Nueva tarjeta demo · ${newEnding}`,ending:newEnding}
  return null
}

export function sandboxCheckoutUrl(order){
  if(order?.estado!=='pendiente'||typeof order.url_pago!=='string')return null
  try{
    const url=new URL(order.url_pago)
    return url.protocol==='https:'&&url.hostname==='staging.adamspay.com'&&!url.username&&!url.password
      &&(!url.port||url.port==='443')&&url.pathname.startsWith('/pay/')?url.href:null
  }catch{return null}
}
