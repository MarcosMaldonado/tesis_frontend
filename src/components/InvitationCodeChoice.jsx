import {useId} from 'react'
import './invitation-code-choice.css'

export default function InvitationCodeChoice({type,value,onTypeChange,onChange,disabled=false,error=''}){
  const id=useId()
  return <fieldset className="invitation-code-choice" disabled={disabled}>
    <legend>Tipo de código de invitación</legend>
    <div className="button-row">
      <label className="checkbox-label"><input type="radio" name="tipo_codigo" value="aleatorio" checked={type==='aleatorio'} onChange={()=>onTypeChange('aleatorio')}/>Código aleatorio</label>
      <label className="checkbox-label"><input type="radio" name="tipo_codigo" value="personalizado" checked={type==='personalizado'} onChange={()=>onTypeChange('personalizado')}/>Código personalizado</label>
    </div>
    {type==='personalizado'?<><label htmlFor={id}>Escribí tu código de invitación<input id={id} name="codigo_personalizado" value={value} onChange={event=>onChange(event.target.value)} placeholder="Ej.: BienvenidoArasy26" autoComplete="off" autoCapitalize="none" spellCheck={false} required minLength={12} maxLength={64} aria-invalid={!!error} aria-describedby={`${id}-help`}/></label><p className="muted" id={`${id}-help`}>Se usará exactamente el código que escribas, por ejemplo BienvenidoArasy26. Entre 12 y 64 caracteres: letras, números y guiones, con al menos una letra y un número. Distingue mayúsculas y minúsculas.</p>{error&&<p className="alert" role="alert">{error}</p>}</>:<p className="muted">El sistema creará un código aleatorio al generar la invitación.</p>}
    <p className="muted">Ambos tipos son de un solo uso y vencen según la vigencia indicada.</p>
  </fieldset>
}
