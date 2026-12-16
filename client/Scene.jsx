import React from 'react'
let seed=7
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i))
function palm(x,y,s,flip){
 return <g key={x} transform={'translate('+x+' '+y+') scale('+s*flip+' '+s+')'} fill="#100c2b">
 <path d="M-6 0 Q-12 140 -108 390 H-66 Q1 157 5 0"/>
 {[-105,-79,-50,-22,14,42,67,97,122].map((a,i)=><g key={a} transform={'rotate('+a+') scale('+(0.75+rand()*.45)+' 1)'}>
 <path d="M0 0 Q90 -77 176 9 Q88 -42 0 5"/>
 {many(27,j=>{let t=j/27,b=170*t,h=-125*t*(1-t)
 return <path key={j} d={'M'+b+' '+h+' q12 5 22 '+(10+Math.sin(t*3.14)*(20+rand()*28))+' q-14 -22 -29 -28'}/>})}
 </g>)}</g>
}
const scene=<svg viewBox="0 0 1000 562" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
<defs>
{[['sky','#191054','#5b23b3','#e238b3','#ff745b','#ffc46c'],['sun','#fff897','#ffad55','#ff4276','#ff1c94'],['sea','#f4349a','#741c9a','#221461','#110d38']].map(([id,...colors])=><linearGradient key={id} id={id} x2="0" y2="1">{colors.map((c,i)=><stop key={c} offset={i/(colors.length-1)} stopColor={c}/>)}</linearGradient>)}
<radialGradient id="glow"><stop stopColor="#ffb22e"/><stop offset="1" stopColor="#ff4866" stopOpacity="0"/></radialGradient>
<clipPath id="cuts"><rect width="1000" height="235"/>{many(14,i=><rect key={i} width="1000" y={237+i*14} height={12-i*.75}/>)}</clipPath>
</defs>
<rect width="1000" height="395" fill="url(#sky)"/>
<circle cx="500" cy="262" r="335" fill="url(#glow)"/>
{many(210,i=><circle key={i} cx={rand()*1000} cy={rand()*290} fill="white" opacity={rand()} r={rand()*1.6}/>)}
{many(18,i=><path key={i} className="spark" style={{animationDelay:-rand()*3+'s'}} transform={'translate('+rand()*1000+' '+rand()*220+')'} d="M0 -8 L1 -1 6 0 1 1 0 8 -1 1 -6 0 -1 -1Z" fill="white"/>)}
<circle cx="500" cy="270" r="153" clipPath="url(#cuts)" fill="url(#sun)"/>
{many(56,i=><ellipse key={i} cx={rand()*1000} cy={200+rand()*160} rx={rand()*160} ry={rand()*3} fill="#ff98aa" opacity=".28"/>)}
{many(2,k=><g key={k} fill={k?'#1b0e48':'#69207d'}>{many(90,i=>{
 let x=i*12,h=(Math.abs(x-500)*.42+25)*(.13+rand()*.8)
 return <g key={i} transform={'translate('+x+' '+(393-h)+')'}><rect width="24" height={h+2}/><rect width="2" x="9" y="-12" height="15"/>{many(Math.floor(h/8),j=><rect key={j} x={Math.floor(rand()*3)*6} y={j*8+4} width="4" height="2" fill={rand()>.5?'#ff54bf':'#ffc276'}/>)}</g>
})}</g>)}
<rect y="393" width="1000" height="170" fill="url(#sea)"/>
{many(450,i=><rect key={i} x={rand()*1000} y={393+rand()*170} height={rand()*2} width={rand()*95} fill="#fa5adc" opacity={rand()*.55}/>)}
<g className="spark">{many(180,i=><ellipse key={i} cx={500+(rand()-.5)*205} cy={394+rand()**2*165} rx={rand()*70} ry={rand()*2} fill="#ffbe76" opacity={rand()*.85}/>)}</g>
{[palm(98,113,1.34,1),palm(195,282,.66,1),palm(896,159,1.23,-1),palm(792,303,.64,-1)]}
<path fill="#0e0927" d="M0 390 Q100 424 290 500 L480 562 H0 M1000 398 Q830 437 758 507 L570 562 H1000"/>
</svg>
export default function Scene(){return scene}
