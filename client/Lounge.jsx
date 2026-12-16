import React,{useEffect,useRef,useState} from 'react'
import {Headphones,Pause,Play,SlidersHorizontal,Volume2,X} from 'lucide-react'
import './lounge.css'

const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')

export function Lounge(){
 const track=useRef(null),box=useRef(null)
 const [playing,setPlaying]=useState(false)
 const [open,setOpen]=useState(false)
 const [time,seek]=useState(0)
 const [volume,setVolume]=useState(.42)
 const [error,report]=useState(false)
 useEffect(()=>{
  track.current.volume=.42
  const outside=e=>{if(!box.current.contains(e.target))setOpen(false)}
  const escape=e=>{if(e.key==='Escape')setOpen(false)}
  document.addEventListener('pointerdown',outside)
  document.addEventListener('keydown',escape)
  return ()=>{
   document.removeEventListener('pointerdown',outside)
   document.removeEventListener('keydown',escape)
  }
 },[])
 function toggle(){
  const audio=track.current
  if(!audio.paused){audio.pause();return}
  report(false)
  audio.play().catch(e=>{if(e.name!=='AbortError'){report(true);setOpen(true)}})
 }
 return <div className="lounge" ref={box}>
  <audio ref={track} src="/sugar-moon.wav" preload="none" onTimeUpdate={e=>seek(e.currentTarget.currentTime)}
   onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)}/>
  <button className="listen" onClick={toggle} aria-label={(playing?'Pause':'Play')+' Sugar Moon, only for you'} title="Sugar Moon · 5:00 · Only you can hear this">
   {playing?<Pause/>:<Headphones/>}<span>{playing?stamp(time):'Sugar Moon'}</span>
  </button>
  <button aria-label="Music controls" aria-expanded={open} onClick={()=>setOpen(!open)}><SlidersHorizontal/></button>
  {open&&<section className="mixPanel" aria-label="Personal music player">
   <button className="close" aria-label="Close music controls" onClick={()=>setOpen(false)}><X/></button>
   <label>ONLY YOU</label><h2>Sugar Moon</h2>
   <div><button onClick={toggle} aria-label={playing?'Pause':'Play'}>{playing?<Pause/>:<Play/>}</button>
    <input aria-label="Track position" type="range" min="0" max="300" step=".1" value={time} onChange={e=>{
      track.current.currentTime=+e.target.value;seek(+e.target.value)
    }}/>
   </div>
   <time>{stamp(time)} / 5:00</time>
   <div><Volume2/><input aria-label="Music volume" type="range" min="0" max="1" step=".01" value={volume} onChange={e=>{
    track.current.volume=+e.target.value;setVolume(+e.target.value)
   }}/></div>
   {error&&<p>Couldn’t play the track. Tap play to retry.</p>}
  </section>}
 </div>
}
