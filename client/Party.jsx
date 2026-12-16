import React,{useEffect,useState} from 'react'
import confetti from 'canvas-confetti'
import './party.css'
import {rides} from './Rides'
import {festival} from './Festival'
import {secrets} from './Secrets'
import {sceneSeconds} from './timing'
import {X,Sparkles,SmilePlus} from 'lucide-react'
import {SoundButton,Encore,extras} from './Encore'
import {playScore,unlock} from './catAudio'
import {CatShow,Lights} from './Cats'

const effects=[['🎉','Pop it!'],['🐱','Cat tricks'],['🎆','Fireworks'],['🪩','Disco'],...extras]
const palette=['#ff428f','#ffda48','#63f7ed','#b779ff','#fff']
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches

export function Kitty({cat="ginger",move}){
 return <svg className={"kitty "+cat} viewBox="0 0 120 128" fill={cat==="midnight"?"#211a38":"#ffac46"} stroke="#321636" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
  <g className="tail"><path d="M72 105 Q112 119 109 90 Q108 77 101 81 Q96 83 98 92 Q101 104 75 94Z"/><path d="M99 94l10 2" stroke={cat==="midnight"?"#695782":"#ce552f"}/></g>
  <ellipse cx="60" cy="91" rx="29" ry="28"/>
  <ellipse cx="60" cy="98" rx="19" ry="19" fill="#fff3d4" stroke="none"/>
  <g className="feet"><ellipse cx="42" cy="115" rx="13" ry="9"/><ellipse cx="78" cy="115" rx="13" ry="9"/></g>
  <path d="M31 79 Q60 91 89 79 L88 88 Q60 101 32 88Z" fill="#ff358a"/>
  <circle cx="60" cy="92" r="6" fill="#ffeb44"/>
  <g className="head">
   <path d="M21 48 L22 23 Q23 16 30 20 L48 32 Q60 29 72 32 L91 20 Q98 16 98 25 L99 49 C117 95 5 95 21 48Z"/>
   <path d="M29 41L29 28 41 36M80 36L91 28 92 41" stroke="none" fill="#ff7293"/>
   <ellipse cx="60" cy="70" rx="22" ry="11" fill="#fff3d4" stroke="none"/>
   <path d="M10 59l15 4M11 71l14-3M110 59l-15 4M109 71l-14-3M52 69q4 6 8 0 5 6 9 0M58 65h4l-2 2Z" fill="none" strokeWidth="2.5"/>
   <g fill="#24113c" stroke={cat==="midnight"?"#ffe460":"#64fff3"}>
    <path d="M24 45h31q1 20-15 18T24 45M65 45h31q0 18-16 18T65 45M55 49q5-4 10 0"/>
   </g>
   <path d="M38 49l-5 6M45 49l-7 9M78 49l-5 6M85 49l-7 9" stroke="#f98adc" strokeWidth="3"/>
   {move==="lick"&&<path className="tongue" fill="#ff5796" strokeWidth="1.5" d="M55 71q-5 19 5 17t4-17Z"/>}
   <g transform="rotate(-12 60 31)"><path d="M43 33L60 5 76 33Q60 40 43 33" fill="#fb409f"/><path d="M51 24l14-6M47 32l23-8" stroke="#ffe953"/><circle cx="60" cy="6" r="5" fill="#71fff1"/></g>
  </g>
  <g className="paw"><ellipse cx="28" cy="86" rx="10" ry="12"/><circle cx="28" cy="87" r="5" fill="#ff7984" stroke="none"/></g>
  <g className="paw right"><ellipse cx="92" cy="86" rx="10" ry="12"/><circle cx="92" cy="87" r="5" fill="#ff7984" stroke="none"/></g>
 </svg>
}

export function Dock({send,disabled,cat,openCats,reactions}){
 const dialog=React.useRef(null)
 const [collection,select]=useState(0)
 const [expanded,expand]=useState(false)
 const groups=[['Rides',rides],['Favorites',festival],['After hours',secrets]]
 const reactionNames=['Fire','Love','Laugh','Heart eyes','Applause','Party','Rocket']
 function launch(symbol){
  unlock()
  if(symbol==='🐱')return openCats()
  send(symbol)
 }
 return <>
 <section className="partyBar" aria-label="Party effects">
  <button className="tip" aria-label="Reactions" data-tip="Reactions" aria-expanded={expanded} onClick={()=>expand(!expanded)}><SmilePlus/></button>
  <div className="barLine"/>
  {effects.map(([symbol,title])=><button className="tip" key={symbol} aria-label={title} data-tip={title} disabled={disabled} onClick={()=>launch(symbol)}>
   {symbol==='🐱'?<Kitty cat={cat}/>:<span>{symbol}</span>}</button>)}
  <button className="tip moreButton" data-tip="More effects" aria-label="More effects" onClick={()=>dialog.current.showModal()}><Sparkles/></button>
  <div className="barLine"/>
  <SoundButton compact/>
 </section>
 {expanded&&<section className="quickEmotes" aria-label="Reactions">{reactions.map((x,i)=>
  <button key={x} className="tip" data-tip={reactionNames[i]} aria-label={reactionNames[i]} disabled={disabled} onClick={()=>launch(x)}>{x}</button>)}</section>}
 <dialog className="catMenu showMenu" aria-label="More effects" ref={dialog} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
  <div>
   <button aria-label="Close" className="close" onClick={()=>dialog.current.close()}><X/></button>
   <h2>More effects</h2>
   <div className="soundRow">Play for everyone<SoundButton/></div>
   <div className="showTabs" role="group" aria-label="Effect collection">
    {groups.map(([name],i)=><button key={name} aria-pressed={collection===i} onClick={()=>select(i)}>{name}</button>)}
   </div>
   <div className="showList">{groups[collection][1].map(([symbol,title])=><button disabled={disabled} key={symbol} onClick={()=>{
    dialog.current.close()
    launch(symbol)
   }}><span>{symbol}</span>{title}</button>)}</div>
  </div>
 </dialog></>
}
function burst(options){
 confetti({colors:palette,disableForReducedMotion:true,zIndex:8,...options})
}
function fireworks(){
 for(let i=0;i<5;i++){
  setTimeout(()=>{
   const x=[.24,.78,.47,.13,.84][i],y=.12+Math.random()*.26
   const rocket=document.createElement('div')
   rocket.className='rocket'
   Object.assign(rocket.style,{left:x*100+'%',top:y*100+'%',color:palette[i]})
   document.body.append(rocket)
   setTimeout(()=>{
    rocket.remove()
    for(const speed of [17,36])burst({particleCount:62,spread:360,startVelocity:speed,gravity:.48,decay:.94,shapes:['star','circle'],ticks:90,origin:{x,y},colors:[palette[i],'#fff3b9']})
   },540)
  },i*370)
 }
}

export function Party({socket}){
 const [active,set]=useState({})
 useEffect(()=>{
  const timers={},last={}
  function trigger(symbol){
   if(symbol.startsWith("cat:"))return
   const now=Date.now()
   const special=[...effects,...festival,...rides,...secrets].some(([s])=>s===symbol)
   if(!special||reduced()){
    const float=document.createElement('span')
    float.textContent=symbol
    float.className='float'
    float.style.left=15+Math.random()*65+'%'
    document.body.append(float)
    setTimeout(()=>float.remove(),reduced()?800:2300)
    return
   }
   if(now-last[symbol]<1200)return
   last[symbol]=now
   playScore(symbol)
   if(symbol==='🎆')return fireworks()
   if(symbol==='🎉'){
    for(const x of [0,1])for(const delay of [240,430,640]){
     setTimeout(()=>burst({origin:{x:x ? .94 : .06,y:.89},angle:x?124:56,spread:64,particleCount:58,startVelocity:delay===240?67:44,shapes:['star','square']}),delay)
    }
   }
   const rect=document.querySelector('aside').getBoundingClientRect()
   const fixed=rect.bottom>innerHeight+75||rect.top< -60
   set(old=>({...old,[symbol]:{now,fixed}}))
   clearTimeout(timers[symbol])
   timers[symbol]=setTimeout(()=>set(old=>({...old,[symbol]:null})),symbol==='🐱'?5100:symbol==='🎉'?1300:sceneSeconds(symbol)*1000+200)
  }
  socket.on('react',trigger)
  return ()=>{socket.off('react',trigger);Object.values(timers).forEach(clearTimeout)}
 },[socket])
 return <>
 <Encore active={active} Kitty={Kitty}/>
 <CatShow socket={socket} Kitty={Kitty}/>
 {active['🐱']&&<div key={'cat'+active['🐱'].now} className={'race '+(active['🐱'].fixed?'viewport':'')}>
  <div className="climber"><Kitty/><span>Meow!</span></div>
 </div>}
 {active['🎉']&&<div className="cannons" key={'pop'+active['🎉'].now}><span>🎉</span><span>🎉</span></div>}
 {active['🪩']&&<div className="disco" key={'ball'+active['🪩'].now}><div/><span>🪩</span></div>}
 </>
}

export function Decorations(){
 return <><Lights/><div className="decor" aria-hidden="true">{Array.from({length:48},(_,i)=>
 <span key={i} style={{left:(i*67%101)+'%',top:(i*43%97)+'%',color:palette[i%5],animationDelay:-i*.41+'s'}}>{['✦','•','﹆','✧','⁎'][i%5]}</span>)}</div></>
}






