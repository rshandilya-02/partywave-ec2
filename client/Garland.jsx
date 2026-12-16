import React from 'react'
import './garland.css'

// Quadratic segments run from the side of the viewport to its top edge.
const strands=[
 [[-4,197,22,164,17,93,4],[17,93,15,29,45,3,4],[45,3,128,41,218,5,7],[218,5,285,37,373,-6,6]],
 [[-6,120,18,58,9,0,4],[9,0,48,34,92,-6,4]]
]
const colors=['#ff3a76','#ffd45d','#4fffd7','#a277ff','#ff784a','#5fd4ff']
function Wire({segments,offset}){
 const path=segments.map(([x,y,a,b,c,d],i)=>(i===0?'M'+x+' '+y:'')+' Q'+a+' '+b+' '+c+' '+d).join('')
 return <>
  <path d={path} stroke="#190e2b" strokeWidth="4" fill="none"/>
  <path d={path} stroke="#8e7aaa" strokeWidth="1.5" fill="none"/>
  {segments.map(([x,y,a,b,c,d,count],k)=>Array.from({length:count},(_,j)=>{
   const t=(j+.45)/count,u=1-t
   const px=u*u*x+2*u*t*a+t*t*c,py=u*u*y+2*u*t*b+t*t*d
   const i=k*5+j+offset
   const tilt=px<35?-38+12*(i%3):14*Math.sin(i*4)
   return <g key={k+'-'+j} transform={'translate('+px+' '+py+') rotate('+tilt+')'}>
    <rect x="-3.5" y="-1.5" width="7" height="8" rx="2" fill="#60516d"/>
    <g className="fairy" style={{color:colors[i%6],animationDelay:-(i*.73)+'s'}}>
     <ellipse cy="12" rx="5.1" ry="7.9" fill="currentColor"/>
     <ellipse cx="-1.7" cy="11" rx="1.3" ry="3.5" fill="#fff9e1"/>
    </g>
   </g>
  }))}
 </>
}
export function Lights(){
 return <div aria-hidden="true" className="garland">{['west','east'].map((side,k)=>
  <svg key={side} className={side} viewBox="0 0 360 204">
   {strands.map((segments,j)=><Wire key={j} segments={segments} offset={k*2+j*3}/>)}
  </svg>)}</div>
}
