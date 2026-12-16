import React from 'react'
import './rides.css'

const many=(count,draw)=>Array.from({length:count},(_,i)=>draw(i))
const paints=['#ff5086','#53e4df','#ffb93d','#a691ff','#ff7864','#8ee895']
const crew=['ginger','🐼','midnight','🐸','🐰','🐥']

function Rider({Kitty,id}){
 const who=crew[id%crew.length]
 return who==='ginger'||who==='midnight'?<Kitty cat={who}/>:<span>{who}</span>
}

function Aerostat({Kitty,id=0,heart=false}){
 const paint=paints[id],stripe=paints[(id+2)%6]
 return <div className="aerostat">
  <svg viewBox="0 0 200 250">
   <g stroke="#ffedb5" strokeWidth="3" fill="none"><path d="M58 132L76 222 M142 132L124 222 M37 95L73 218 M163 95L127 218"/></g>
   {heart?<path fill="#ff4284" stroke="#ffd2e7" strokeWidth="4" d="M100 159C-81 35 47 -39 100 38C153 -39 281 35 100 159Z"/>:
   <g>
    <path fill={paint} stroke="#fff1c4" strokeWidth="3" d="M80 156C-36 66 23 4 100 4S236 66 120 156Z"/>
    <path fill="#ffefd3" d="M85 156C6 66 50 4 100 4S194 66 115 156Z"/>
    <path fill={stripe} d="M92 156C48 66 76 4 100 4S152 66 108 156Z"/>
    <path fill={paint} d="M98 156Q76 15 100 4Q124 15 102 156Z"/>
    <path d="M15 66Q35 98 55 70Q76 103 100 73Q124 103 145 70Q165 98 185 66" stroke="#7f4864" fill="none" strokeWidth="2"/>
    {many(5,i=><circle key={i} cx={15+i*42.5} cy={69} r="4" fill="#fff9ad"/>)}
   </g>}
   <ellipse cx="55" cy="39" rx="10" ry="19" fill="#fff" opacity=".55" transform="rotate(38 55 39)"/>
   <rect x="76" y="151" width="48" height="10" fill="#693b67" rx="3"/>
   <path className="burner" d="M89 183Q81 172 100 158Q119 172 111 183Z" fill="#fff083"/>
  </svg>
  <div className="pilot"><Rider Kitty={Kitty} id={id}/></div>
  <div className="basket">♥</div>
 </div>
}

function Rally({Kitty}){
 return <div className="encore dawnRally">
  <div className="hills"/><div className="hills nearHill"/>
  {[3,1,4,2,0].map((id,i)=><div className="skyCrew" key={id} style={{left:[16,82,30,69,49][i]+'%',animationDelay:i*.24+'s','--w':[13,16,21,24,29][i]+'vmin'}}>
   <Aerostat Kitty={Kitty} id={id}/>
  </div>)}
 </div>
}
function AirDrop({Kitty}){
 return <div className="encore deliveryFlight">
  <div className="mailPilot"><Aerostat Kitty={Kitty} id={2} heart/></div>
  {many(6,i=><div key={i} className="parcelDrop" style={{left:(9+16*i)+'%',animationDelay:(1.97+.85*i)+'s','--shade':paints[i]}}>
   <svg viewBox="0 0 100 95"><path d="M3 43 L50 91 97 43M33 43L50 91 67 43" fill="none" stroke="#fff6c8" strokeWidth="2"/>
    <path d="M3 45C3 -8 97 -8 97 45Q81 31 66 45Q50 31 34 45Q18 31 3 45" fill="var(--shade)" stroke="white" strokeWidth="2"/>
    <path d="M34 45Q31 16 50 6Q69 16 66 45Q50 31 34 45" fill="#fff7d3"/>
   </svg><span>{['🎁','💖','🧁','💌','🌻','🍪'][i]}</span>
  </div>)}
 </div>
}

const rails='M-110 338 C82 337 96 69 248 69 S409 340 553 340 S719 127 824 127 S948 299 1120 299'
function Coaster(){
 return <div className="encore coaster"><svg viewBox="0 0 1000 440">
  {[[95,170],[228,73],[338,116],[490,316],[692,237],[838,132],[941,228]].map(([x,y])=>
   <path key={x} d={'M'+(x-40)+' 480L'+x+' '+y+'L'+(x+40)+' 480'} fill="none" stroke="#a87cff" opacity=".58" strokeWidth="6"/>)}
  <path d={rails} stroke="#6d318e" strokeWidth="22" fill="none"/>
  <path d={rails} stroke="#ff73ba" strokeWidth="14" fill="none"/>
  <path d={rails} stroke="#fff4be" strokeDasharray="5 13" strokeWidth="6" fill="none"/>
  {['🐯','🐼','🐥','🐸','🐨'].map((face,i)=><g key={face} transform="translate(-300 0)">
   <animateMotion path={rails} rotate="auto" dur="7.58s" begin={i*.5+'s'} fill="freeze"/>
   <g transform="translate(300 0)">
    <text y="-32" fontSize="74" textAnchor="middle">{face}</text>
    <rect x="-45" y="-48" width="90" height="35" rx="13" fill={paints[i]} stroke="#fffbd7" strokeWidth="4"/>
    <circle cx="-25" cy="-10" r="10" fill="#28163f"/><circle cx="25" cy="-10" r="10" fill="#28163f"/>
   </g>
  </g>)}
 </svg></div>
}
function Wheel({Kitty}){
 return <div className="encore carnival">
  <div className="wheelFrame">
   <svg viewBox="0 0 400 400">
    <path d="M110 410L200 200L290 410" fill="none" stroke="#45ead7" strokeWidth="14"/>
    <circle cx="200" cy="200" r="182" stroke="#ff60bb" strokeWidth="9" fill="#46236175"/>
    <circle cx="200" cy="200" r="182" stroke="#fff9ac" strokeDasharray="6 14" strokeWidth="6" fill="none"/>
   </svg>
   <div className="spinWheel">
    {many(6,i=><div className="spoke" key={i} style={{rotate:i*60+'deg'}}>
     <div className="upright" style={{'--undo':-60*i+'deg','--shade':paints[i]}}>
      <div className="gondola"><Rider Kitty={Kitty} id={i}/></div>
     </div>
    </div>)}
   </div>
   <div className="hub">★</div>
  </div>
 </div>
}
function Dive({Kitty}){
 return <div className="encore coralSea">
  {many(24,i=><div className="suds" key={i} style={{left:i*37%99+'%',width:12+i%5*9,'--lag':i*.18+'s'}}/>)}
  <div className="subVoyage">
   <svg viewBox="0 0 360 190">
    <path d="M170 65V19H209" fill="none" stroke="#ffa041" strokeWidth="16" strokeLinejoin="round"/>
    <rect x="199" y="3" width="13" height="32" rx="4" fill="#3cd4d0"/>
    <rect x="122" y="42" width="102" height="52" rx="19" fill="#fa8057"/>
    <path d="M17 61L86 101V128L17 165Z" fill="#ff7150"/>
    <rect x="44" y="60" width="304" height="120" rx="60" fill="#ffcd3d" stroke="#ff9852" strokeWidth="5"/>
    <path d="M75 153Q182 181 318 153" stroke="#fff5b4" strokeWidth="5" fill="none"/>
    <circle cx="335" cy="116" r="9" fill="#fffbdb"/>
   </svg>
   {many(3,i=><div key={i} className="porthole" style={{left:23+i*22+'%'}}><Rider Kitty={Kitty} id={i}/></div>)}
   <div className="propeller">✤</div>
  </div>
  {many(7,i=><span className="reefFish" key={i} style={{bottom:(5+i%3*9)+'%',animationDelay:i*.36+'s'}}>{['🐟','🐠','🐡'][i%3]}</span>)}
 </div>
}

function Skate({Kitty}){
 return <div className="encore skatePark">
  <div className="parkRamp"/>
  <div className="kickflip"><Kitty cat="ginger"/><div className="board">★</div></div>
  <div className="tenPoints">10 / 10</div>
 </div>
}
function Sleigh({Kitty}){
 return <div className="encore winterRun">
  <div className="winterMoon"/>
  {many(46,i=><span className="powder" key={i} style={{left:i*37%102+'%',animationDelay:-(i%15)*.28+'s'}}>❄</span>)}
  <div className="flyTeam">
   <div className="sled"><Kitty cat="midnight"/><span>🎁</span>
    <svg viewBox="0 0 170 75"><path d="M4 6Q105 27 157 5Q155 52 131 52H29Q9 48 4 6" stroke="#ffd251" strokeWidth="6" fill="#ff3c67"/>
     <path d="M42 52V68M120 52V68M14 68H132Q164 68 165 45" stroke="#ffe576" strokeWidth="6" fill="none"/>
    </svg></div>
   {many(3,i=><div key={i} className="prancer" style={{animationDelay:-i*.23+'s'}}>🦌</div>)}
  </div>
 </div>
}
function Circus(){
 return <div className="encore seaCircus">
  <div className="sealAct">
   <svg viewBox="0 0 220 185">
    <ellipse cx="110" cy="164" rx="94" ry="18" fill="#f473b3"/>
    <path d="M75 74Q78 134 23 138Q1 144 21 155Q84 177 155 153Q173 138 144 67" fill="#86b7dd" stroke="#394778" strokeWidth="4"/>
    <ellipse cx="110" cy="117" rx="29" ry="40" fill="#dffbff"/>
    <ellipse cx="110" cy="62" rx="62" ry="53" fill="#9dcced" stroke="#394778" strokeWidth="4"/>
    <path d="M61 62q10 14 21 0M138 62q10 14 21 0M102 47q8 13 16 0" fill="none" stroke="#303354" strokeWidth="5" strokeLinecap="round"/>
    <ellipse cx="110" cy="21" rx="15" ry="11" fill="#252645"/>
    <path d="M76 44L34 32M76 51L34 53M144 44L186 32M144 51L186 53" stroke="#39375a" strokeWidth="3"/>
    <circle cx="76" cy="84" r="9" fill="#ff9bbd"/><circle cx="144" cy="84" r="9" fill="#ff9bbd"/>
   </svg>
   <div className="beachBall"/>
   {many(5,i=><span className="ringStar" key={i} style={{'--angle':i*72+'deg'}}>✦</span>)}
  </div>
 </div>
}
const skyPath='M-80 362 Q85 220 315 340 L500 485 C160 270 270 -10 500 160 C730 -10 840 270 500 485 Q720 301 1080 100'
function Skywriter(){
 return <div className="encore skywriting">
  <svg viewBox="0 0 1000 540">
   <path d={skyPath} stroke="#ff76be" fill="none" strokeWidth="14" strokeLinecap="round" pathLength="1"/>
   <g><animateMotion path={skyPath} dur="4.8s" rotate="auto" fill="freeze"/>
    <path d="M-52 -47L66 0L-52 47L-25 0Z" fill="#fff4e6" stroke="#ff70bc" strokeWidth="4"/>
    <path d="M-25 0L66 0L-33 16Z" fill="#b19dff"/>
   </g>
  </svg>
  <div className="skyMessage">You’re loved</div>
 </div>
}
function Snap({Kitty}){
 return <div className="encore snapShow">
  <div className="photoStrip">
   {['Besties','Goofballs','Us ♥'].map((caption,i)=><div key={caption} className="instant" style={{'--order':i,'--angle':[-12,5,-6][i]+'deg','--paper':paints[i]}}>
    <div><Kitty cat={i===1?'midnight':'ginger'}/><Kitty cat={i===1?'ginger':'midnight'}/></div>
    {caption}
   </div>)}
  </div>
 </div>
}
export const rides=[
 ['🎈','Balloon rally',Rally],['🎁','Sky delivery',AirDrop],
 ['🎢','Zoomies',Coaster],['🎡','Ferris friends',Wheel],
 ['🤿','Deep dive',Dive],['🛹','Kickflip',Skate],
 ['🛷','Sleigh squad',Sleigh],['🦭','Seal circus',Circus],
 ['✈️','Skywriter',Skywriter],['📸','Photo booth',Snap]
]

