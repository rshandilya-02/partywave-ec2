import React from 'react'
import './secrets.css'

const many=(n,draw)=>Array.from({length:n},(_,i)=>draw(i))
function Wishes({start}){
 return <div className="sugarBurst">{many(38,i=>{
  const theta=i*2.4,dist=16+i%6*5
  return <span key={i} style={{'--dx':Math.cos(theta)*dist+'vmin','--dy':Math.sin(theta)*dist+'vmin',animationDelay:start+i*.025+'s'}}>
   {['💗','✦','🥧','✨','♡'][i%5]}
  </span>
 })}</div>
}
function Lucky({Kitty}){
 return <div className="encore midnightShow luckyPop">
  <div className="luckyStage">
   <div className="popCat"><Kitty cat="midnight"/><span>…?</span></div>
   <div className="wishPopper">
    <svg viewBox="0 0 150 170">
     <path d="M69 148L16 37Q68 68 134 37L82 148Z" fill="#fa459c" stroke="#ffe9a7" strokeWidth="4"/>
     <path d="M35 75L114 79L104 99L46 97ZM53 113L98 113L89 130H61Z" fill="#6af3e1"/>
     <ellipse cx="75" cy="36" rx="60" ry="21" fill="#562251" stroke="#ffe8ab" strokeWidth="6"/>
     <path d="M75 149q20 15 0 18" stroke="#fdfa86" strokeWidth="5" fill="none"/>
    </svg>
    <small>G · U · N</small>
   </div>
   <div className="keyBox">SHA</div>
   <div className="failedPuff">· · ·</div>
   <Wishes start={4.54}/>
  </div>
 </div>
}
function Bakery({Kitty}){
 return <div className="encore midnightShow bakery">
  <div className="pieCounter">
   <div className="pastryChef"><Kitty cat="ginger"/></div>
   <div className="pastryTaste"><Kitty cat="midnight"/></div>
   <div className="pieShelf">π &nbsp; • &nbsp; 3:14</div>
   <div className="pieDish">🥧</div>
   <div className="cream">☁</div>
   <div className="sweetHeart">💞</div>
  </div>
 </div>
}
const stars=[[12,56],[31,19],[49,42],[71,15],[89,53],[53,84]]
function Starlight({Kitty}){
 return <div className="encore midnightShow letterSky">
  <div className="skyPuzzle">
   <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path pathLength="1" d="M12 56L31 19L49 42L71 15L89 53L53 84Z" fill="none" stroke="#fce99f" strokeWidth=".45"/></svg>
   {stars.map(([x,y],i)=><div key={i} style={{left:x+'%',top:y+'%','--start':.56+i*.83+'s'}}><span>{'SHAGUN'[i]}</span>✦</div>)}
   <div className="moonKitten"><Kitty cat="midnight"/></div>
   <Wishes start={5.65}/>
  </div>
 </div>
}
function Dance({Kitty}){
 const keys=['G','U','N','π','E','S']
 return <div className="encore midnightShow pianoShow">
  <div className="catPiano">
   <div className="dancer"><Kitty cat="ginger"/></div>
   <div className="dancer partner"><Kitty cat="midnight"/></div>
   {keys.map((key,i)=><div key={i} className="ivory" style={{'--beat':.68+i*.79+'s','--paint':['#ff8ec8','#ffe489','#85e9fe','#ffc0a9','#be9aff','#7dffc6'][i]}}>
    <span>{key}</span><div>♫</div>
   </div>)}
   <Wishes start={5.54}/>
  </div>
 </div>
}
export const secrets=[['🎇','Lucky pop',Lucky],['🥧','Pie time',Bakery],['🌌','Star map',Starlight],['🐾','Paw duet',Dance]]
