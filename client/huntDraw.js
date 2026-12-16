import {zones,goal,areaAt,center,bounds,foeX} from './huntZones.js'
import {backdrop,island,obstacle} from './zoneDraw.js'
import {clamp,target} from './hunt'

const gold='#ffdb64',teal='#66ffe0',pink='#ff74c1'
function stroke(c,x1,y1,x2,y2,color,size){
 c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=size;c.stroke()
}
function dot(c,x,y,r,color){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
}
function star(c,x,y,r,color,angle=0){
 c.beginPath()
 for(let i=0;i<10;i++){
  const t=i*Math.PI/5+angle-Math.PI/2
  const d=i%2?r*.52:r
  c.lineTo(x+Math.cos(t)*d,y+Math.sin(t)*d)
 }
 c.closePath();c.fillStyle=color;c.fill()
}
function present(c,x,y){
 c.save()
 c.translate(x,y)
 c.shadowColor=pink;c.shadowBlur=22
 c.fillStyle='#ff4194';c.beginPath();c.roundRect(-16,-10,32,26,5);c.fill()
 c.shadowBlur=0
 c.fillStyle='#ff85b9';c.fillRect(-19,-14,38,9)
 c.fillStyle=gold;c.fillRect(-3,-14,6,30)
 for(const sign of [-1,1]){
  c.beginPath();c.ellipse(sign*6,-18,7,4,sign*-.55,0,Math.PI*2)
  c.strokeStyle=gold;c.lineWidth=3;c.stroke()
 }
 c.restore()
}
export function draw(c,g,scroll,height){
 const {world,x,y,time:t}=g
 c.clearRect(0,0,world.width,height)
 c.save()
 c.translate(0,-scroll);c.lineCap='round'
 backdrop(c,g,scroll,height)
 // Ropes are stitched directly onto the two sides of a panel.
 for(const r of world.ropes){
  if(r.top>scroll+height||r.bottom<scroll)continue
  stroke(c,r.x,r.top,r.x,r.bottom,'#261738',6)
  stroke(c,r.x,r.top,r.x,r.bottom,teal,2)
  for(let y=r.top+10;y<r.bottom;y+=15)stroke(c,r.x-3,y+1,r.x+3,y-1,teal,2)
  dot(c,r.x,r.top,5,teal)
 }
 for(const l of world.ledges){
  if(l.y<scroll-60||l.y>scroll+height+50)continue
  if(l.zone)island(c,l)
  const treasure=l===g.gift&&!g.stars.length
  const color=treasure?pink:g.ground===l?teal:l.cloud?'#c29aff':zones[l.zone||0].accent
  const mid=(l.left+l.right)/2
  c.globalAlpha=l===g.ground||treasure?1:.74
  stroke(c,l.left,l.y,l.right,l.y,'#171027',6)
  c.shadowColor=color;c.shadowBlur=treasure?18:8
  stroke(c,l.left,l.y,l.right,l.y,color,treasure?5:2)
  if(l.cloud){
   dot(c,l.left,l.y,3,color);dot(c,l.right,l.y,3,color)
   for(let i=-1;i<=1;i++)dot(c,mid+i*10,l.y+6,1.5,color)
  }
  c.globalAlpha=1;c.shadowBlur=0
  if(treasure){
   c.fillStyle='#ff5fab28';c.fillRect(l.left,l.y,l.right-l.left,Math.max(4,l.end-l.y))
   present(c,mid,l.y-23+Math.sin(4*t)*3)
   for(let i=0;i<8;i++)star(c,mid+Math.sin(i*2+t)*32,l.y-22+Math.cos(i*2+t)*25,3,pink)
  }
 }
 for(const l of g.stars){
  if(l.y<scroll-60||l.y>scroll+height+50)continue
  const sx=(l.left+l.right)/2,sy=l.y-24+Math.sin(t*3+sx)*4
  c.shadowColor=gold;c.shadowBlur=14
  dot(c,sx,sy,17,'#402457')
  c.beginPath();c.arc(sx,sy,17,0,Math.PI*2);c.strokeStyle=gold;c.lineWidth=1.5;c.stroke()
  star(c,sx,sy,12,gold,.18*Math.sin(t*4));c.shadowBlur=0
  dot(c,sx+Math.sin(t*3)*22,sy+Math.cos(t*3)*22,2,'#fff7c8')
 }
 for(const f of g.foes)if(f.ledge.y>=scroll-60&&f.ledge.y<=scroll+height+60)obstacle(c,f,t)
 for(const b of g.shots){
  c.shadowColor=pink;c.shadowBlur=10
  stroke(c,b.x,b.y,b.x-b.vx*.055,b.y-b.vy*.055,'#ff67c9aa',5)
  star(c,b.x,b.y,13,'#fff297',t*10)
  dot(c,b.x,b.y,4,'#fff')
 }
 c.shadowBlur=0
 for(const p of g.sparks){
  c.globalAlpha=clamp(p.life*3,0,1)
  star(c,p.x,p.y,5,p.color,t*8)
 }
 c.globalAlpha=1
 if(g.flash>0){
  c.save()
  c.globalAlpha=Math.min(1,g.flash*3)
  c.font="bold 15px system-ui"
  c.textAlign="center"
  const msg=g.found===goal?"Gift revealed!":"+1 ★"
  const px=clamp(x,64,world.width-64),py=y-69-(.7-g.flash)*25
  c.lineWidth=5;c.strokeStyle="#221238";c.strokeText(msg,px,py)
  c.fillStyle=g.found===goal?pink:gold;c.fillText(msg,px,py)
  c.restore()
 }
 if(g.ball&&Math.abs(g.vx)>90)for(let i=1;i<=7;i++)dot(c,x-g.vx*i*.016,y-18,9-i,'#7ffff357')
 // A compass follows the closest missing star, then the present.
 const l=target(g), tx=(l.left+l.right)/2
 const direction=Math.atan2(l.y-y,tx-x)
 if(Math.hypot(l.y-y,tx-x)>96){
  c.save();c.translate(x,y-23);c.rotate(direction);c.translate(39,0)
  c.beginPath();c.moveTo(8,0);c.lineTo(-5,-6);c.lineTo(-2,0);c.lineTo(-5,6);c.closePath()
  c.fillStyle=g.stars.length?gold:pink;c.strokeStyle='#1c123a';c.lineWidth=3;c.stroke();c.fill();c.restore()
 }
 c.restore()
}

export function drawMap(c,g,z){
 const {width,height}=c.canvas
 const [top,end]=bounds(g.world,z)
 const sx=(width-50)/g.world.width,sy=(height-70)/(end-top)
 const X=x=>25+x*sx,Y=y=>39+(y-top)*sy
 c.clearRect(0,0,width,height);c.lineCap='round'
 for(const r of g.world.ropes){
  if(r.top<top||r.bottom>end+1)continue
  stroke(c,X(r.x),Y(r.top),X(r.x),Y(r.bottom),teal,3)
 }
 for(const l of g.world.ledges){
  if(l.y<top||l.y>end)continue
  stroke(c,X(l.left),Y(l.y),X(l.right),Y(l.y),l.cloud?'#856ea5':'#c7b7e7',4)
 }
 for(const l of g.stars){
  if((l.zone||0)!==z)continue
  const x=X(center(l)),y=Y(l.y)-13
  if(g.foes.some(f=>f.kind==='crystal'&&f.ledge===l)){
   dot(c,x,y,16,'#5bf3ff')
   dot(c,x,y,13,'#103358')
  }
  star(c,x,y,12,gold)
 }
 for(const foe of g.foes){
  if(foe.ledge.zone!==z||foe.kind!=='puff')continue
  dot(c,X(foeX(foe,g.time)),Y(foe.ledge.y)-10,8,pink)
 }
 if(!z&&!g.stars.length)present(c,X(center(g.gift)),Y(g.gift.y)-8)
 if(areaAt(g.world,g.y)===z){
  dot(c,X(g.x),Y(g.y),10,'white');dot(c,X(g.x),Y(g.y),6,'#9870ff')
 }
}


