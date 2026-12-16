// Normalize physical keys and letter-only events to the same game actions.
const actions = {KeyJ:'KeyJ',KeyZ:'KeyJ',KeyK:'KeyK',KeyX:'KeyK'}
const legacy = {74:'KeyJ',75:'KeyK',90:'KeyZ',88:'KeyX'}
function binding(event){
 const letter=event.key?.toUpperCase()
 if(['J','K','Z','X'].includes(letter))return 'Key'+letter
 return event.code && event.code!=='Unidentified'?event.code:legacy[event.keyCode]
}

export function createActionInput(trigger){
 const held=new Map()
 function handle(e,playing){
  const key=binding(e)
  const action=actions[key]
  if(!action)return false
  const up=e.type==='keyup'
  const wasDown=held.has(key)
  if(up)held.delete(key)
  if(!playing||e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return true
  e.preventDefault()
  e.stopPropagation()
  // Some shortcut handlers consume keydown but let keyup through.
  // A fresh, non-repeating press must also work after a lost release.
  if(up){
   if(!wasDown)trigger(action)
  }else{
   held.set(key,action)
   if(!e.repeat||!wasDown)trigger(action)
  }
  return true
 }
 return {
  handle,
  firing:()=>held.has('KeyJ')||held.has('KeyZ'),
  clear:()=>held.clear()
 }
}
