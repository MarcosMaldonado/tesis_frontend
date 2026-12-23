// Email links may return only to an incident detail in this app, never an external URL.
export function loginDestination(value){
  return typeof value==='string'&&value===value.trim()&&/^\/incidencias\/[1-9][0-9]*$/.test(value)?value:'/'
}
