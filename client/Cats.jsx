import React, {useEffect, useRef, useState} from 'react'
import {X, ArrowUpFromDot, Rabbit, RotateCw, Fish, Sparkles, Star, PartyPopper, Orbit, Gift, Snowflake, Disc3, WandSparkles} from 'lucide-react'
import './cats.css'
import {SoundButton} from './Encore'
import {Props,Backdrop} from './Props'
import {silence,unlock,playScore} from './catAudio'

export const tricks = [
 ['balloon','Balloon ride',PartyPopper],
 ['ufo','UFO pickup',Orbit],
 ['gift','Surprise box',Gift],
 ['sneeze','Snow sneeze',Snowflake],
 ['dj','DJ paws',Disc3],
 ['magic','Magic hats',WandSparkles],
 ['climb','Rail climb',ArrowUpFromDot],
 ['jump','Bunny hops',Rabbit],
 ['lick','Paw wash',Sparkles],
 ['roll','Barrel roll',RotateCw],
 ['bonk','Wall bonk',Star],
 ['feed','Feed fish',Fish]
]

export function CatMenu({Kitty,send,disabled,cat,choose,dialog}){
 return <dialog className="catMenu" ref={dialog} aria-label="Cat tricks"
   onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
  <div>
   <button aria-label="Close" className="close" onClick={()=>dialog.current.close()}><X/></button>
   <h2>Pick your party cat</h2>
   <div className="twins">
    {['ginger','midnight'].map(id=>
     <button key={id} aria-pressed={cat===id} onClick={()=>choose(id)}>
      <Kitty cat={id}/>{id==='ginger'?'Ginger':'Midnight'}
     </button>)}
   </div>
   <div className="soundRow">Room tricks<SoundButton/></div>
   <div className="tricks">{tricks.map(([id,title,Icon])=>
    <button key={id} disabled={disabled} onClick={()=>{
     unlock()
     dialog.current.close()
     send('cat:'+cat+':'+id)
    }}><Icon/>{title}</button>)}</div>
  </div>
 </dialog>
}

export function CatShow({socket,Kitty}){
 const [scene,show]=useState(null)
 const sequence=useRef(0)
 useEffect(()=>{
  let timer
  function play(value){
   if(typeof value!=='string'||!value.startsWith('cat:'))return
   const [,cat,move]=value.split(':')
   const rect=document.querySelector('aside').getBoundingClientRect()
   const fixed=rect.bottom>innerHeight+75||rect.top< -60
   const still=matchMedia('(prefers-reduced-motion: reduce)').matches
   if(!still)playScore(move)
   else silence()
   show({cat,move,fixed,still,key:++sequence.current})
   clearTimeout(timer)
   timer=setTimeout(()=>show(null),still?1600:move==="jump"?6700:5200)
  }
  window.addEventListener('click',unlock)
  socket.on('react',play)
  return ()=>{silence();window.removeEventListener("click",unlock);socket.off('react',play);clearTimeout(timer)}
 },[socket])
 if(!scene)return null
 const {cat,move,key,still,fixed}=scene
 if(still)return <div className="stillCat"><Kitty cat={cat}/>{tricks.find(t=>t[0]===move)?.[1]}</div>
 if(move==='climb')return <div key={key} className={'race '+(fixed?'viewport':'')}>
  <div className="climber"><Kitty cat={cat}/><span>Meow!</span></div>
 </div>
 return <div key={key} className={'stage '+move} aria-hidden="true">
   <Backdrop move={move}/>
   <div className="actor">
    <Kitty cat={cat} move={move}/>
    <Props move={move}/>
    {move==='bonk'&&<>
     <div className="orbit">{[0,1,2,3].map(i=><span key={i} style={{'--delay':-i*.27+'s'}}>★</span>)}</div>
     <b>Bonk!</b></>}
    {move==='lick'&&<b>Purrr…</b>}
    {move==='feed'&&<><span className="fish">🐟</span><b>Nom!</b></>}
    {move==='jump'&&<span className="yarn">🧶</span>}
   </div>
   {move==='feed'&&Array.from({length:32},(_,i)=>
    <span key={i} className="love" style={{'--x':((i*37)%95-47)+'vw','--y':-(27+i*23%64)+'vh','--delay':(1.65+i*.06)+'s',fontSize:18+i%5*5}}>
     {['💗','💕','💖','❤️'][i%4]}</span>)}
 </div>
}

export {Lights} from './Garland'
