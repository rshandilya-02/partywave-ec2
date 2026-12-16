import React from 'react'
import './festival.css'

const repeat=(n,render)=>Array.from({length:n},(_,i)=>render(i))
const colors=['#ff598e','#ffd970','#68ffcf','#78cbff','#b693ff']

function Glitter({count=28}){
 return <div className="glitter">{repeat(count,i=>{
  const angle=2*Math.PI*i/count, radius=12+i%4*6
  return <span key={i} style={{'--x':Math.sin(angle)*radius+'vmin','--y':Math.cos(angle)*radius+'vmin',color:colors[i%5]}}>{i%2?'✦':'♥'}</span>
 })}</div>
}

function Countdown(){
 return <div className="encore finale">
  <div className="numbers">{['3','2','1'].map((n,i)=><span key={n} style={{animationDelay:i*.85+'s'}}>{n}</span>)}
   <strong>Cheers! 🥂</strong><Glitter count={52}/>
  </div>
 </div>
}
function Penguin(){
 return <div className="encore iceShow">
  <div className="rink"/>
  <div className="skater">
   <svg viewBox="0 0 128 155" stroke="#24173d" strokeWidth="3" strokeLinejoin="round">
    <g fill="#ffb535"><ellipse cx="41" cy="139" rx="22" ry="9"/><ellipse cx="87" cy="139" rx="22" ry="9"/></g>
    <path d="M20 68 Q5 16 62 14 Q115 15 109 70 Q138 142 65 140 Q-8 141 20 68" fill="#252043"/>
    <path d="M64 41 C27 5 13 59 35 78 Q6 133 64 133 Q122 133 93 78 C114 45 89 13 64 41" fill="#fff9e8"/>
    <path d="M36 58q6-11 13 0M79 58q6-11 13 0" fill="none" strokeLinecap="round"/>
    <path fill="#ffb437" d="M52 64l12-6 12 6-12 9Z"/>
    <path d="M20 76Q64 90 109 76L111 89Q60 102 20 89Z" fill="#ff4486"/>
    <path d="M21 80Q-9 46 6 102Q15 119 30 95M107 80Q137 46 122 102Q113 119 98 95" fill="#29224c"/>
    <path d="M24 28Q38 -5 78 10L104 29Q55 17 24 28Z" fill="#ff418a"/><circle cx="70" cy="9" r="8" fill="white"/>
   </svg>
   <div className="daze">✦ ★ ✦</div>
  </div>
 </div>
}
function Whale(){
 return <div className="encore tideShow">
  <div className="seaFriend">
   {repeat(29,i=><div className="spray" key={i} style={{'--dx':(i%2?1:-1)*(10+i%7*3)+'vw','--lag':(1+i*.076)+'s','--rise':-(25+i%8*4)+'vh'}}><span>{i%4?'💧':'💙'}</span></div>)}
   <svg viewBox="0 0 240 140">
    <path d="M176 66Q205 80 214 42Q180 45 183 10Q208 9 219 29Q225 10 240 12Q243 39 224 44Q225 137 89 131C-26 131 -24 5 67 7Q138 -1 176 66" fill="#64d5f4" stroke="#322466" strokeWidth="4"/>
    <path d="M13 92Q115 150 204 90Q170 136 77 128Q32 127 13 92" fill="#e2fcff"/>
    <path d="M45 63Q54 46 63 63M16 75Q27 86 36 74" fill="none" stroke="#352053" strokeWidth="5" strokeLinecap="round"/>
    <ellipse cx="63" cy="76" rx="11" ry="5" fill="#ff7ab4"/>
    <path d="M105 71Q130 62 151 104Q110 119 105 71" fill="#438fea"/>
   </svg>
  </div>
  <div className="water"/>
 </div>
}
function Lanterns(){
 return <div className="encore lanternSky">
  {repeat(19,i=><div className="lantern" key={i} style={{left:i*37%96+'%',width:24+i%4*11,animationDelay:(i%7)*.32+'s','--drift':(i%2?-1:1)*(4+i%6)+'vw'}}><span>✧</span></div>)}
  <div className="wish">Make a wish ✨</div>
 </div>
}
function Pizza({Kitty}){
 return <div className="encore pizzaRun">
  <div className="pizzaSlice">🍕</div>
  <div className="thief"><Kitty cat="midnight"/><span>Yoink!</span></div>
  <div className="detective"><Kitty cat="ginger"/><span>?!</span></div>
 </div>
}
function Moon({Kitty}){
 return <div className="encore moonlit">
  {repeat(12,i=><span className="meteor" key={i} style={{left:15+i*33%110+'%',animationDelay:i*.36+'s'}}/>)}
  <div className="swing"><div className="crescent"><Kitty cat="midnight"/></div></div>
 </div>
}
function Train({Kitty}){
 return <div className="encore express">
  <div className="trackLine"/>
  <div className="carriages">{repeat(4,i=><div className="coach" key={i} style={{'--paint':colors[i]}}>
   {i===0?<div className="chimney">{repeat(9,j=><span key={j} style={{animationDelay:j*.48+'s'}}>♡</span>)}</div>:null}
   <div className="passenger">{i===0||i===2?<Kitty cat={i?'midnight':'ginger'}/>:i===1?'🐼':'🐸'}</div>
   <div className="coachPaint">★</div>
  </div>)}</div>
 </div>
}
function Globe(){
 return <div className="encore snowScene">
  <div className="globe">
   <div className="village">🌲⛄🌲</div>
   {repeat(54,i=><span key={i} style={{left:(i*37%100)+'%',animationDelay:-(i%13)*.27+'s',animationDuration:(2+i%4*.5)+'s'}}>❄</span>)}
   <div className="snowFloor"/>
  </div>
  <div className="plinth">❄　✧　❄</div>
 </div>
}
function Mail(){
 return <div className="encore mailDrop">
  <div className="envelope">
    <div className="flap"/><div className="letter">You make this<br/>party better <span>♥</span></div>
    <div className="pocket"/><div className="seal">♥</div>
    <Glitter/>
  </div>
 </div>
}
function Cake(){
 return <div className="encore cakeShow">
  <div className="cakeStack">
   <div className="candles">{repeat(5,i=><div key={i} style={{'--lag':(3+i*.13)+'s','--wax':colors[i]}}/>)}</div>
   {repeat(3,i=><div className="cakeLayer" key={i} style={{'--tier':i}}><div>● • ● • ●</div></div>)}
   <Glitter/>
  </div>
 </div>
}

export const festival=[
 ['🥂','Countdown',Countdown],['🐧','Ice capers',Penguin],['🐳','Whale splash',Whale],
 ['🏮','Wish lights',Lanterns],['🍕','Pizza heist',Pizza],['🌙','Moon swing',Moon],
 ['🚂','Party express',Train],['⛄','Snow globe',Globe],['💌','Love note',Mail],['🎂','Wish cake',Cake]
]
