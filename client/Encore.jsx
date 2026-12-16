import React,{useSyncExternalStore} from 'react'
import {Volume2,VolumeX} from 'lucide-react'
import {soundsOn,unlock,silence} from './catAudio'
import './encore.css'
import {secrets} from './Secrets'
import {rides} from './Rides'
import {festival} from './Festival'

function subscribe(fn){
 window.addEventListener('party-audio',fn)
 window.addEventListener('storage',fn)
 return ()=>{
  window.removeEventListener('party-audio',fn)
  window.removeEventListener('storage',fn)
 }
}
export function SoundButton({compact=false}){
 const on=useSyncExternalStore(subscribe,soundsOn)
 function toggle(){
  localStorage.catSounds=on?'off':'on'
  if(on)silence()
  else unlock()
  window.dispatchEvent(new Event('party-audio'))
 }
 if(compact){
  const label=on?"Mute effects":"Enable effects"
  return <button className="tip soundSwitch" data-tip={label} aria-label={label} aria-pressed={on} onClick={toggle}>{on?<Volume2/>:<VolumeX/>}</button>
 }
 return <button className="soundSwitch" aria-pressed={on} onClick={toggle}>
  {on?<Volume2/>:<VolumeX/>}Sound {on?'on':'off'}
 </button>
}

const repeat=(n,render)=>Array.from({length:n},(_,i)=>render(i))
function Hug({Kitty}){
 return <div className="encore cuddle">
  <div className="hugPair">
   {['ginger','midnight'].map(cat=><div className="friend" key={cat}><Kitty cat={cat}/></div>)}
   <div className="hugHeart">💖</div>
   <strong>Big hug for you!</strong>
  </div>
  {repeat(22,i=><span key={i} style={{'--dx':(i*37%86-43)+'vw','--dy':-(20+i*21%53)+'vh','--lag':1.6+i*.09+'s'}}>{['♥','✧','♡'][i%3]}</span>)}
 </div>
}

function Duck({leader}){
 return <svg className="duck" viewBox="0 0 125 108" stroke="#602844" strokeWidth="3" strokeLinejoin="round">
  <path fill="#ffbe31" d="M8 50 Q25 64 47 52 C99 22 115 86 80 93 Q18 111 8 50Z"/>
  <circle cx="77" cy="42" r="33" fill="#ffe44a"/>
  <path d="M94 48 Q103 41 120 47 Q116 62 96 57Z" fill="#ff7e38"/>
  <path className="wing" d="M69 72 Q54 53 27 65 Q36 97 69 72Z" fill="#fff493"/>
  <ellipse cx="71" cy="54" rx="7" ry="4" stroke="none" fill="#ff9277"/>
  {leader?<g fill="#24103f" stroke="#61fff6">
   <path d="M50 30H81Q80 55 59 45ZM84 30H110Q104 53 90 45Z"/>
   <path d="M63 34l-5 5M70 34l-7 7M96 34l-5 5" stroke="white"/>
  </g>:<path d="M74 41q6-11 12 0" fill="none" strokeLinecap="round"/>}
  <path d="M53 15L40 0 58 6 64 0 70 15Z" fill="#ff52b1"/>
 </svg>
}
function Parade(){
 return <div className="encore duckPond">
  <div className="water"/>
  <div className="flock">
   {repeat(5,i=><div key={i} className="swimmer" style={{'--lag':-i*.17+'s'}}>
    <Duck leader={!i}/><span>{i%2?'♫':'♪'}</span>
   </div>)}
  </div>
  {repeat(26,i=><div key={i} className="suds" style={{left:(i*31%99)+'%',width:10+i%5*8,'--lag':i*.16+'s'}}/>)}
 </div>
}

function Sunshine(){
 return <div className="encore sunnyDay">
  <svg className="rainbowArc" viewBox="0 0 500 255">
   {['#ff508e','#ff934f','#ffde56','#63efa3','#57d7ff','#b489ff'].map((stroke,i)=>
    <path key={stroke} d={'M'+(12+i*13)+' 246 A'+(238-i*13)+' '+(238-i*13)+' 0 0 1 '+(488-i*13)+' 246'} stroke={stroke} fill="none" strokeWidth="14" strokeLinecap="round" pathLength="1"/>)}
  </svg>
  <div className="smilingSun">
   <svg viewBox="0 0 100 100" fill="#ffda4e">
    <circle cx="50" cy="50" r="39"/>
    <g stroke="#692841" strokeWidth="4" strokeLinecap="round" fill="none">
     <path d="M27 46q6-14 12 0M61 46q6-14 12 0M40 58Q50 73 60 58"/>
    </g>
    <g fill="#ff8d77"><ellipse cx="26" cy="56" rx="7" ry="4"/><ellipse cx="74" cy="56" rx="7" ry="4"/></g>
   </svg>
  </div>
  {[-1,1].map(side=><div className="puff" key={side} style={{'--side':side}}>☁️</div>)}
  {repeat(17,i=><span className="bloom" key={i} style={{left:i*6+'%',animationDelay:(2.3+Math.sin(i)*.32)+'s'}}>{['🌷','🌼','🌻','🌸'][i%4]}</span>)}
 </div>
}

export const extras=[['💞','Big hug',Hug],['🦆','Duck parade',Parade],['🌈','Sunshine',Sunshine]]
export function Encore({active,Kitty}){
 return [...extras,...festival,...rides,...secrets].map(([symbol,,Scene])=>active[symbol]&&<Scene key={symbol+active[symbol].now} Kitty={Kitty}/>)
}





