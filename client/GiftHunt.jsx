import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight,ArrowUp,ArrowDown,ArrowUpFromLine,CircleDot,Star,Map,Pause,Play,X,Gift,Music2} from 'lucide-react'
import {createPortal} from 'react-dom'
import {Kitty} from './Party'
import {SoundButton} from './Encore'
import {playScore,unlock} from './catAudio'
import {clamp,command,measureWorld,newGame,reflow,step,stepTime} from './hunt'
import {draw} from './huntDraw'
import {createActionInput} from './huntInput'
import {areaAt,zones,goal,travel,depth} from './huntZones'
import HuntAtlas from './HuntAtlas'
import './hunt.css'

const controls=[
 ['ArrowLeft',ArrowLeft,'Move left'],['ArrowRight',ArrowRight,'Move right'],
 ['ArrowUp',ArrowUp,'Climb'],['ArrowDown',ArrowDown,'Descend'],
 ['KeyK',CircleDot,'Roll'],['KeyJ',Star,'Shoot'],['Space',ArrowUpFromLine,'Jump']
]
const gameKeys=new Set(controls.map(c=>c[0]))
function gameCode(e){
 const letter=e.key?.toLowerCase()
 if(letter==='m')return 'KeyM'
 if(letter===' ')return 'Space'
 return e.code||e.key
}
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const prizes=[['🎧','Moonlight mixtape'],['👑','Crown of nine lives'],['🪐','A pocket planet'],['🧁','Stardust cupcake'],['🧸','A tiny travel buddy']]

export function GiftHunt({cat}){
 const [hidden,hide]=useState(false),[open,set]=useState(false)
 function start(){hide(true);set(true)}
 useEffect(()=>{
  function replay(e){
   if(e.shiftKey&&e.code==='KeyG'&&!e.repeat&&!open&&!document.querySelector('dialog[open],.shade')&&
    !e.target.closest('input,textarea,[contenteditable]'))start()
  }
  window.addEventListener('keydown',replay)
  return ()=>window.removeEventListener('keydown',replay)
 },[open])
 return <>
  {!hidden&&<button className="hiddenStar" onClick={start} aria-label="Secret gift hunt">✦</button>}
  {open&&createPortal(<Hunt initialCat={cat} exit={()=>set(false)}/>,document.body)}
 </>
}

function Hunt({initialCat,exit}){
 const [cat,choose]=useState(initialCat)
 const [phase,setPhase]=useState('choose')
 const [info,update]=useState({count:0,time:0,ball:false,hint:''})
 const refs=useRef({mode:'choose',game:null,keys:new Set(),prize:null})
 const board=useRef(),dialog=useRef(),actor=useRef()
 const state=refs.current
 const music=useRef()
 const [enabled,setEnabled]=useState(()=>localStorage.huntMusic!=="off")
 const [volume,setVolume]=useState(()=>Number(localStorage.huntVolume??.27))
 const [audioError,setAudioError]=useState(false)
 function soundtrack(mode=state.mode){
  const song=music.current
  if(!song)return
  if(mode!=="playing"||song.muted){song.pause();return}
  const lounge=document.querySelector(".lounge audio")
  if(lounge&&!lounge.paused){
   state.resumeLounge= lounge
   lounge.pause()
  }
  setAudioError(false)
  song.play().catch(err=>{if(err.name!=="AbortError")setAudioError(true)})
 }
 function toggleMusic(){
  const on=audioError||!enabled
  localStorage.huntMusic=on?"on":"off"
  music.current.muted=!on
  setEnabled(on)
  setAudioError(false)
  soundtrack()
 }

 function go(mode){
  state.keys.clear()
  state.actions?.clear()
  if(state.game)state.game.fire=false
  state.mode=mode
  soundtrack(mode)
  setPhase(mode)
  if(mode==='playing')board.current.focus({preventScroll:true})
 }
 function start(){
  unlock()
  state.game=newGame(measureWorld(),state.game?.gift.id)
  state.prize=prizes[Math.floor(Math.random()*prizes.length)]
  state.snap=true
  go('playing')
 }
 function warp(index){
  if(!travel(state.game,index))return
  state.snap=true
  go('playing')
 }
 function actionProps(code){
  const release=()=>state.keys.delete(code)
  return {
   onPointerDown(e){
    if(e.button!==0)return
    e.preventDefault()
    press(code)
    e.currentTarget.setPointerCapture(e.pointerId)
   },
   onLostPointerCapture:release,onPointerUp:release,onPointerCancel:release,
   onClick(e){
    // Assistive technology and keyboard clicks have no preceding pointer press.
    if(e.detail===0){press(code);release()}
   }
  }
 }
 function press(code){
  if(state.mode!=='playing'||state.keys.has(code))return
  state.keys.add(code)
  trigger(code)
 }
 function trigger(code){
  command(state.game,code)
  if(code==='KeyK')playScore('rollSwitch')
 }

 useLayoutEffect(()=>{
  const song=music.current
  song.volume=volume
  song.muted=!enabled
  const initialY=window.scrollY
  const el=dialog.current
  document.documentElement.classList.add('hunting')
  document.documentElement.style.setProperty('--huntDepth',depth*3+'px')
  el.showModal()
  let frame,last=performance.now(),lag=0,signature='',dirty=true
  const ctx=board.current.getContext('2d')
  const observer=new ResizeObserver(()=>{dirty=true})
  for(const node of document.querySelectorAll('header,.heading,.screen,.layout,aside,.partyBar'))observer.observe(node)
  const resize=()=>{dirty=true}
  function pause(){if(state.mode==='playing')go('paused')}
  const actions=createActionInput(trigger)
  state.actions=actions
  function keyDown(e){
   if(actions.handle(e,state.mode==="playing"))return
   if(e.altKey||e.metaKey||e.ctrlKey)return
   const code=gameCode(e)
   if(code==='Escape'){
    e.preventDefault();e.stopPropagation()
    if(e.repeat)return
    if(state.mode==='playing')go('paused')
    else if(state.mode==='map'||state.mode==='paused')go('playing')
    else exit()
   }else if(code==='KeyM'&&['playing','map'].includes(state.mode)){
    e.preventDefault()
    if(!e.repeat)go(state.mode==='map'?'playing':'map')
   }else if(state.mode==='playing'&&gameKeys.has(code)){
    if(code==='Space'&&e.target.closest?.('button')&&e.target.matches(':focus-visible'))return
    e.preventDefault()
    if(!e.repeat)press(code)
   }
  }
  function keyUp(e){
   if(actions.handle(e,state.mode==="playing"))return
   state.keys.delete(gameCode(e))
  }
  function loop(now){
   frame=requestAnimationFrame(loop)
   const elapsed=Math.min(.06,(now-last)/1000)
   last=now
   if(!state.game)return
   const g=state.game
   if(dirty){
    const ratio=Math.min(2,window.devicePixelRatio||1)
    board.current.width=Math.round(board.current.clientWidth*ratio)
    board.current.height=Math.round(board.current.clientHeight*ratio)
    ctx.setTransform(ratio,0,0,ratio,0,0)
    reflow(g,measureWorld())
    state.snap=true
    dirty=false
   }
   if(state.mode!=='playing')return
   lag+=elapsed
   const found=g.found,shots=g.cool,breaks=g.breaks,impact=g.impact
   const fromKeyboard=actions.firing()&&!state.keys.has("KeyJ")
   if(fromKeyboard)state.keys.add("KeyJ")
   while(lag>=stepTime){step(g,state.keys);lag-=stepTime}
   if(fromKeyboard)state.keys.delete("KeyJ")
   if(g.won){go('won');playScore('huntWin')}
   else if(g.found!==found)playScore(g.found===goal?'huntOpen':'huntStar')
   else if(g.breaks>breaks)playScore('huntBreak')
   else if(g.impact>impact)playScore('huntChip')
   else if(g.cool>shots)playScore('huntShot')
   const area=areaAt(g.world,g.y)
   const signatureNow=[area,g.found,Math.floor(g.time),g.ball,g.gift.id].join('/')
   if(signatureNow!==signature){
    signature=signatureNow
    const remain=g.stars.filter(s=>(s.zone||0)===area).length
    const tip=!remain?(g.stars.some(s=>(s.zone||0)>area)?"↓ Descend to explore":"M · Check the map"):area?"J · Break crystals and puffs":"Find stars · ↓ to descend"
    update({count:g.found,time:g.time,ball:g.ball,area,tip,hint:area?"M · Travel to the party room":g.gift.hint})
   }
   const maxScroll=Math.max(0,document.documentElement.scrollHeight-innerHeight)
   const target=clamp(g.y-innerHeight*.56,0,maxScroll)
   const offset=state.snap?target:scrollY+(target-scrollY)*(1-Math.exp(-elapsed*12))
   window.scrollTo(0,Math.round(offset))
   state.snap=false
   draw(ctx,g,scrollY,innerHeight)
   el.dataset.firing=g.cool>.055?'yes':'no'
   const avatar=actor.current
   avatar.style.opacity=g.immune>0&&Math.sin(g.time*28)>0?'.55':'1'
   avatar.dataset.action=g.ball?'ball':g.rope?'climb':!g.ground?'air':Math.abs(g.vx)>25?'run':'idle'
   avatar.style.transform='translate3d('+g.x+'px,'+(g.y-scrollY)+'px,0)'
   avatar.style.setProperty('--dir',g.face)
   avatar.style.setProperty('--spin',g.angle+'rad')
  }
  window.addEventListener('keydown',keyDown,true)
  window.addEventListener('keyup',keyUp,true)
  window.addEventListener('blur',pause)
  window.addEventListener('resize',resize)
  frame=requestAnimationFrame(loop)
  return ()=>{
   song.pause()
   state.resumeLounge?.play().catch(()=>{})
   cancelAnimationFrame(frame)
   observer.disconnect()
   window.removeEventListener('keydown',keyDown,true)
   window.removeEventListener('keyup',keyUp,true)
   window.removeEventListener('blur',pause)
   window.removeEventListener('resize',resize)
   el.close()
   document.documentElement.classList.remove('hunting')
   document.documentElement.style.removeProperty('--huntDepth')
   window.scrollTo(0,initialY)
  }
 },[])
 const playing=phase==='playing'
 return <dialog ref={dialog} className="hunt" aria-label="Starlight gift hunt" onCancel={e=>{e.preventDefault();exit()}}>
  <audio ref={music} loop preload="none" src="/lantern-meadow.wav"/>
  <canvas ref={board} className="huntWorld" tabIndex={-1} role="application" aria-label="Starlight hunt. J or Z shoots, K or X rolls."/>
  <div className="huntActor" ref={actor} hidden={phase==='choose'}><div><Kitty cat={cat}/></div></div>
  {playing&&<>
   <div className="huntHud">
    <span className="huntCount">{info.count===goal?<Gift/>:<Star fill="currentColor"/>}{info.count}/{goal}</span>
    <time>{clock(info.time)}</time>
    <div className="huntClue"><span>{zones[info.area||0].name}</span>{info.count===goal?info.hint:info.tip}</div>
    <button className="huntMusic" aria-label={audioError?"Retry game music":enabled?"Mute game music":"Play game music"} aria-pressed={enabled&&!audioError} title="Lantern Meadow · Game music" onClick={toggleMusic}><Music2/></button>
    <button aria-label="Treasure map" title="Treasure map (M)" onClick={()=>go('map')}><Map/></button>
    <button aria-label="Pause hunt" onClick={()=>go('paused')}><Pause/></button>
    <button aria-label="Exit hunt" onClick={exit}><X/></button>
   </div>
   <div className="huntKeys">
    <span>← → Move</span><span>↑ ↓ Climb / drop</span>
    <button {...actionProps("Space")}>Space Jump</button>
    <button className="KeyJ" {...actionProps("KeyJ")}><Star/>J / Z Shoot</button>
    <button className="KeyK" aria-pressed={info.ball} {...actionProps("KeyK")}><CircleDot/>K / X {info.ball?"Unroll":"Roll"}</button>
    <button onClick={()=>go("map")}>M Map</button>
   </div>
   <div className="huntTouch">{controls.map(([code,Icon,label])=>
    <button key={code} aria-label={code==="KeyK"&&info.ball?"Unroll":label} className={code} aria-pressed={code==="KeyK"?info.ball:undefined}
     {...actionProps(code)}><Icon/></button>)}</div>
  </>}
  {!playing&&<div className="huntCurtain"><section className={phase==="map"?"huntPanel huntAtlas":"huntPanel"}>
   <button className="close" aria-label="Exit hunt" onClick={exit}><X/></button>
   {phase==='choose'&&<>
    <label>SECRET GAME</label><h2>Starlight hunt</h2>
    <p>Find 12 stars across four areas. Drop through the room floor to explore the worlds below.</p>
    <div className="twins">{['ginger','midnight'].map(id=><button key={id} aria-pressed={id===cat} onClick={()=>choose(id)}><Kitty cat={id}/>{id==='ginger'?'Ginger':'Midnight'}</button>)}</div>
    <p className="huntInstructions">Use ← → to run and Space to jump. Climb mint ropes with ↑ ↓ or press ↓ on a ledge to drop through. Hold J or Z to shoot. Press K or X to roll. M opens the map.</p>
    <button className="primary" onClick={start}><Play/>Start hunt</button>
   </>}
   {phase==='map'&&<HuntAtlas game={state.game} warp={warp} resume={()=>go('playing')}/>}
   {phase==='paused'&&<>
    <label>STARLIGHT HUNT</label><h2>Taking a breather</h2>
    <p>Climb at a mint edge, jump between ledges or fire with J or Z. Roll with K or X. Press M to check the map.</p>
    <div className="huntMixer">
     <span>Lantern Meadow</span>
     <button className="huntMusic" aria-pressed={enabled&&!audioError} onClick={toggleMusic}><Music2/>{audioError?"Retry music":enabled?"Music on":"Music off"}</button>
     <input aria-label="Game music volume" type="range" min="0" max="1" step=".01" value={volume} onChange={e=>{
      const level=Number(e.target.value)
      music.current.volume=level
      localStorage.huntVolume=String(level)
      setVolume(level)
     }}/>
    </div>
    <SoundButton/>
    <button className="primary" onClick={()=>go('playing')}><Play/>Resume</button>
    <button onClick={()=>go('choose')}>Restart / change cat</button>
   </>}
   {phase==='won'&&<>
    <div className="prizeStars" aria-hidden="true">{Array.from({length:18},(_,i)=><span key={i} style={{"--a":i*20+"deg","--lag":i%3*.08+"s"}}>✦</span>)}</div>
    <label>GIFT FOUND · {clock(state.game.time)}</label>
    <div className="huntPrize">{state.prize[0]}</div>
    <h2>{state.prize[1]}</h2><p>{cat==='ginger'?'Ginger':'Midnight'} found all {goal} stars and the secret gift!</p>
    <button className="primary" onClick={start}>Hunt again</button>
    <button onClick={exit}>Back to party</button>
   </>}
  </section></div>}
 </dialog>
}
