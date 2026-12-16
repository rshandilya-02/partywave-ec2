import {zones,bounds,foeX} from './huntZones.js'

function disk(c,x,y,r,fill){
 c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function path(c,points,fill){
 c.beginPath()
 for(const [x,y] of points)c.lineTo(x,y)
 c.closePath();c.fillStyle=fill;c.fill()
}

export function backdrop(c,g,scroll,height){
 const w=g.world.width,t=g.time
 for(let z=1;z<zones.length;z++){
  const [top,end]=bounds(g.world,z)
  if(top>scroll+height||end<scroll)continue
  const theme=zones[z]
  c.save()
  c.beginPath();c.rect(0,top,w,end-top);c.clip()
  const sky=c.createLinearGradient(0,top,0,end)
  sky.addColorStop(0,theme.sky[0]);sky.addColorStop(1,theme.sky[1])
  c.fillStyle=sky;c.fillRect(0,top,w,end-top)
  const x=w*(z===2?.23:.79),y=top+202,r=Math.min(74,w*.11)
  const aura=c.createRadialGradient(x,y,r*.25,x,y,r*3.6)
  aura.addColorStop(0,theme.planet+'7c');aura.addColorStop(1,theme.planet+'00')
  c.fillStyle=aura;c.fillRect(0,top,w,end-top)
  disk(c,x,y,r,theme.planet)
  if(z===1)disk(c,x+r*.39,y-r*.29,r*.87,'#29425c')
  if(z===3){
   c.beginPath();c.ellipse(x,y,r*1.68,r*.34,-.35,0,Math.PI*2)
   c.strokeStyle='#f9bfff';c.lineWidth=6;c.stroke()
   for(let j=0;j<3;j++){
    c.beginPath();c.moveTo(0,top+125+j*25)
    c.bezierCurveTo(w*.33,top+400,w*.6,top-80,w,top+190+j*28)
    c.strokeStyle=['#3affdb25','#7caaff24','#ffa4ef29'][j];c.lineWidth=32;c.stroke()
   }
  }
  for(let i=0;i<115;i++){
   const px=(i*137.507)%w,py=top+((i*i*17+i*41)%787)
   c.globalAlpha=.55+.36*Math.sin(i*1.5+t*2)
   disk(c,px,py,1+i%3*.37,i%4?'#fff':theme.accent)
  }
  c.globalAlpha=1
  for(let k=0;k<3;k++){
   const base=end-220+k*87
   c.beginPath();c.moveTo(0,end)
   for(let j=0;j<=w+25;j+=25)c.lineTo(j,base+45*Math.sin(j*.011+k*5)+33*Math.cos(j*.02+k))
   c.lineTo(w,end);c.fillStyle=['#180d3659','#120d3685','#0c092cc0'][k];c.fill()
  }
  for(let i=0;i<w/68+2;i++){
   const px=i*68-12,py=end-9,sz=55+(i*37)%146
   if(z===1){
    for(let n=0;n<3;n++){
     const h=py-sz*(1-n*.25)
     path(c,[[px,h],[px-24-n*10,h+sz*.56],[px+24+n*10,h+sz*.56]],'#0c1b32')
    }
   }else if(z===2){
    c.fillStyle='#ffd4e34d';c.fillRect(px-3,py-sz,6,sz+10)
    disk(c,px,py-sz,26,'#ff75b484')
    c.beginPath()
    for(let j=0;j<76;j++)c.lineTo(px+j*.3*Math.cos(j*.2),py-sz+j*.3*Math.sin(j*.2))
    c.strokeStyle='#ffe5b891';c.lineWidth=4;c.stroke()
   }else{
    path(c,[[px-40,py+20],[px+10,py-sz],[px+42,py+20]],'#6357b3')
    path(c,[[px-40,py+20],[px+10,py-sz],[px,py+20]],'#c090f6')
   }
  }
  c.textAlign='center';c.fillStyle='#fff';c.font='bold 17px system-ui'
  c.fillText('0'+(z+1)+'  ✦  '+theme.name,w/2,top+66)
  c.restore()
 }
}

export function island(c,l){
 const x=l.left,w=l.right-l.left,y=l.y,color=zones[l.zone].accent
 c.save()
 c.fillStyle='#120f30';c.beginPath();c.roundRect(x,y,w,19,9);c.fill()
 c.fillStyle=color+'6b';c.fillRect(x+8,y+5,w-16,3)
 for(let i=0;i<Math.floor(w/40);i++){
  const px=x+20+i*40,h=12+(i*31+l.row*17)%25
  if(l.zone===1){
   c.fillStyle='#48b798';c.fillRect(px,y+12,2,h)
   disk(c,px+2,y+9+h,4,'#8affcf')
  }else if(l.zone===2){
   disk(c,px,y+11,8,i%2?'#f7b477':'#e362a1')
  }else{
   path(c,[[px-12,y+12],[px,y+h+12],[px+12,y+12]],i%2?'#9474e6':'#5c4eaf')
  }
 }
 c.restore()
}

export function obstacle(c,foe,time){
 const x=foeX(foe,time),y=foe.ledge.y-23
 c.save();c.translate(x,y)
 if(foe.kind==='crystal'){
  c.shadowBlur=12;c.shadowColor='#62edff'
  path(c,[[0,-33],[26,-13],[22,17],[0,23],[-22,17],[-26,-13]],foe.flash?'#fff':'#299edf66')
  c.lineWidth=2.4;c.strokeStyle='#9bfaff';c.stroke();c.shadowBlur=0
  path(c,[[-26,-13],[0,-33],[-11,-14],[-22,17]],'#e4ffffae')
  path(c,[[26,-13],[10,-9],[22,17]],'#a3fdff99')
  if(foe.hp===1){
   c.beginPath();c.moveTo(-4,-31);c.lineTo(11,-16);c.lineTo(4,-9);c.lineTo(18,8);c.stroke()
  }
  for(const dx of [-5,5])disk(c,dx,-42,3.4,dx<0||foe.hp===2?'#92ffff':'#28355f')
 }else{
  c.translate(0,Math.sin(time*5+foe.ledge.row)*4)
  c.shadowBlur=11;c.shadowColor='#fd388e'
  for(let i=0;i<9;i++){
   const a=i*Math.PI*2/9+time
   disk(c,Math.cos(a)*14,Math.sin(a)*14,7,'#fa5397')
  }
  c.shadowBlur=0
  disk(c,0,0,17,'#761345')
  for(const side of [-1,1]){
   disk(c,side*7,0,5,'#fff4cb');disk(c,side*7,1,2.5,'#331431')
   c.beginPath();c.moveTo(side*3,-4);c.lineTo(side*12,-8)
   c.strokeStyle='#ff92ad';c.lineWidth=3;c.stroke()
  }
  path(c,[[-4,8],[4,8],[0,13]],'#ffc379')
 }
 c.restore()
}

