import React from 'react'
import './props.css'

function Scatter({symbol,count=16}){
 return <div className="scatter">{Array.from({length:count},(_,i)=>{
  const angle=i/count*Math.PI*2
  return <span key={i} style={{'--dx':Math.sin(angle)*(95+i%3*38)+'px','--dy':Math.cos(angle)*(95+i%4*31)+'px','--i':i}}>{symbol}</span>
 })}</div>
}
export function Props({move}){
 switch(move){
  case 'balloon':return <><div className="helium"><div/></div><Scatter symbol="✦"/><b>POP!</b></>
  case 'sneeze':return <><span className="flake">❄</span><Scatter symbol="❄" count={24}/><b>Achoo!</b></>
  case 'dj':return <><div className="mixer"><span/><em>▥</em><span/></div><Scatter symbol="♫"/><b>Remix!</b></>
  case 'gift':return <><div className="parcel"/><div className="lid">🎀</div><Scatter symbol="★"/></>
  case 'magic':return <Scatter symbol="✧"/>
  default:return null
 }
}
export function Backdrop({move}){
 if(move==='ufo')return <div className="saucer"><div className="beam"/>🛸</div>
 if(move==='magic')return <>{['leftHat','rightHat'].map(id=><div key={id} className={'portal '+id}>🎩</div>)}</>
 return null
}
