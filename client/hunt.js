import {extendWorld,populate,foeX,center,areaAt} from './huntZones.js'
// All positions are document CSS pixels. A cat's position is the center of its feet.
export const clamp=(x,min,max)=>Math.min(max,Math.max(min,x))
export const stepTime=1/120
const faces=[
 ['logo','nav strong','Follow the radio waves.'],
 ['code','nav .code','Six symbols guard the prize.'],
 ['invite','nav .primary','Look where friends get their invites.'],
 ['title','.heading h1','Find the new year’s confetti.'],
 ['music','.heading .lounge','Listen for the moon.'],
 ['voice','.heading .mic','Find where your voice joins the party.'],
 ['video','.screen','Look above the big screen.'],
 ['song','.track','Follow the song title.'],
 ['effects','.partyBar','Find the row of party tricks.'],
 ['chat','aside','Look above the conversation.'],
 ['tabs','aside .tabs','Seek the line below the chat tabs.'],
 ['input','aside .chat','Where would you write a message?']
]
export function measureWorld(){
 const width=document.documentElement.clientWidth
 const ledges=[]
 for(const [id,selector,hint] of faces){
  const el=document.querySelector(selector)
  if(!el)continue
  const rect=el.getBoundingClientRect()
  if(rect.width<30||rect.height<10)continue
  const y=(id==='tabs'?rect.bottom:rect.top)+window.scrollY
  ledges.push({id,hint,left:rect.left,right:rect.right,y,end:rect.bottom+window.scrollY})
 }
 const floor=Math.max(...ledges.map(l=>l.end))+20
 const top=Math.min(...ledges.map(l=>l.y))-58
 const ropes=[]
 for(const l of ledges){
  if(l.end-l.y<84)continue
  for(const x of [l.left,l.right])ropes.push({x:clamp(x,17,width-17),top:l.y,bottom:l.end+20,ledge:l})
 }
 // Give the tall video and chat panels a second path besides climbing.
 for(const id of ['video','chat']){
  const base=ledges.find(l=>l.id===id)
  if(!base)continue
  const segments=Math.ceil((base.end-base.y)/144)
  for(let i=1;i<segments;i++){
   const y=base.y+i*(base.end-base.y)/segments
   if(ledges.some(l=>Math.abs(l.y-y)<48&&l.left<base.right&&l.right>base.left))continue
   // At the sides of chat, leave the welcome text and faces unobstructed.
   const panelWidth=base.right-base.left
   const edge=id==="chat"
   const half=edge?Math.min(48,panelWidth*.105):Math.min(74,panelWidth*.18)
   const inset=edge?half+8:panelWidth*.35
   const x=i%2?base.left+inset:base.right-inset
   ledges.push({id:id+i,left:x-half,right:x+half,y,end:y,cloud:true})
  }
 }
 ledges.push({id:'floor',left:0,right:width,y:floor,end:floor})
 return extendWorld({width,top,floor,ledges,ropes})
}

const choice=list=>list[Math.floor(Math.random()*list.length)]
export function newGame(world,previous){
 const actual=world.ledges.filter(l=>l.hint)
 const gift=choice(actual.filter(l=>l.id!==previous))||actual[0]
 const spots=actual.filter(l=>l!==gift).sort((a,b)=>a.y-b.y)
 const third=Math.floor(spots.length/3)
 const stars=[choice(spots.slice(0,third)),choice(spots.slice(third,2*third)),choice(spots.slice(2*third))]
 const extra=populate(world)
 stars.push(...extra.stars)
 const start=world.ledges.find(l=>l.id==='effects')||world.ledges.at(-1)
 return {
  foes:extra.foes,visited:new Set([0]),immune:0,breaks:0,impact:0,fire:false,
  world, gift, stars, found:0, won:false, time:0, x:start.left+34, y:start.y, vx:0,vy:0,
  face:1,ball:false,angle:0,ground:start,rope:null,coyote:.1,buffer:0,drop:null,
  grabDelay:0,cool:0,shots:[],sparks:[],flash:0
 }
}
export function reflow(g,world){
 const match=old=>world.ledges.find(l=>l.id===old?.id)
 const factor=world.width/g.world.width
 g.x=clamp(g.x*factor,17,world.width-17)
 const land=match(g.ground)
 if(land){
  g.y=land.y
  g.x=clamp(g.x,land.left+8,land.right-8)
 }else g.y=clamp(g.y,world.top+24,world.floor)
 g.ground=land
 g.rope=g.drop=null
 const possible=world.ledges.filter(l=>l.hint)
 g.gift=match(g.gift)||choice(possible.filter(l=>!g.stars.some(s=>s.id===l.id)))
 g.stars=g.stars.map(s=>match(s)||choice(possible.filter(l=>l!==g.gift&&!g.stars.some(s=>s.id===l.id))))
 for(const foe of g.foes)foe.ledge=match(foe.ledge)
 for(const shot of g.shots)shot.x*=factor
 g.world=world
}
export function command(g,code){
 if(code==='KeyJ')g.fire=true
 if(code==='Space')g.buffer=.15
 if(code==='KeyK'){
  g.ball=!g.ball
  g.rope=null
  if(g.ball){
   const push=g.world.width<650?210:325
   g.vx=g.face*Math.max(push,Math.abs(g.vx))
  }else g.vx=clamp(g.vx,-310,310)
 }
}
function burst(g,x,y,color,n=16){
 for(let i=0;i<n;i++){
  const angle=Math.random()*Math.PI*2,speed=55+Math.random()*160
  g.sparks.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-55,life:.3+Math.random()*.38,color})
 }
}
export function target(g){
 return g.stars.length?g.stars.reduce((a,b)=>distance(g,a)<distance(g,b)?a:b):g.gift
}
const distance=(g,l)=>Math.hypot(g.x-center(l),g.y-l.y)
export function step(g,keys,dt=stepTime){
 if(g.won)return
 g.time+=dt
 const {width,top,floor,ledges,ropes}=g.world
 const dx=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))
 const dy=Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'))
 const slow=width<650?.78:1
 for(const timer of ['buffer','grabDelay','cool','flash','immune','impact'])g[timer]=Math.max(0,g[timer]-dt)
 if(g.ground)g.coyote=.105
 else g.coyote=Math.max(0,g.coyote-dt)
 if(dx)g.face=dx
 if(!g.ball&&!g.rope&&dy&&!g.grabDelay){
  const grip=ropes.filter(r=>Math.abs(r.x-g.x)<36&&g.y>=r.top-6&&g.y<=r.bottom+6&&
   (dy<0?g.y>r.top+1:g.y<r.bottom-1)).sort((a,b)=>Math.abs(a.x-g.x)-Math.abs(b.x-g.x))[0]
  if(grip){
   g.rope=grip;g.ground=null;g.x=grip.x;g.vx=g.vy=0
  }
 }
 if(g.rope&&dx&&!dy&&!g.buffer){g.rope=null;g.grabDelay=.2}
 if(g.buffer&&(g.rope||g.coyote>0)){
  g.vy=-790
  if(g.rope)g.vx=dx*260
  g.rope=g.ground=null
  g.grabDelay=.24;g.coyote=g.buffer=0
  burst(g,g.x,g.y,'#7efde5',6)
 }
 if(g.rope){
  g.y+=dy*235*dt
  if(g.y<=g.rope.top){
   g.ground=g.rope.ledge;g.y=g.ground.y;g.rope=null
  }else if(g.y>=g.rope.bottom){
   g.rope=null;g.grabDelay=.22
  }
 }else{
  if(dy>0&&g.ground&&g.ground.id!=='floor'){
   g.drop=g.ground;g.ground=null;g.coyote=0;g.vy=105
  }
  const max=(g.ball?605:278)*slow
  const accel=(g.ball?1220:2200)*slow
  if(dx)g.vx+=clamp(dx*max-g.vx,-accel*dt,accel*dt)
  else g.vx*=Math.exp(-(g.ball?2.25:g.ground?21:5)*dt)
  g.x+=g.vx*dt
  if(g.x<17||g.x>width-17){
   g.x=clamp(g.x,17,width-17)
   g.vx=g.ball?-g.vx*.68:0
  }
  if(g.ball)g.angle+=g.vx*dt/18
  const oldY=g.y
  g.vy=Math.min(870,g.vy+1690*dt)
  g.y+=g.vy*dt
  if(g.y<top+34){g.y=top+34;g.vy=Math.max(0,g.vy)}
  if(g.drop&&g.y>g.drop.y+4)g.drop=null
  g.ground=null
  if(g.vy>=0){
   for(const l of ledges){
    if(l===g.drop||oldY>l.y+.1||g.y<l.y||g.x<l.left-6||g.x>l.right+6)continue
    if(g.vy>465)burst(g,g.x,l.y,'#ba9aff',5)
    g.y=l.y;g.vy=0;g.ground=l
   }
  }
  if(g.y>=floor){g.y=floor;g.vy=0;g.ground=ledges.at(-1)}
 }
 g.visited.add(areaAt(g.world,g.y))
 if((g.fire||keys.has('KeyJ'))&&g.cool===0){
  g.fire=false
  g.cool=.2
  const aim=g.rope&&dy
  // At a boundary, turn a shot into the playfield instead of losing it offscreen.
  const facing=g.x<30?1:g.x>width-30?-1:g.face
  g.shots.push({x:g.x,y:g.y-19,vx:aim?0:facing*680,vy:aim?dy*680:0,life:.91})
 }
 for(const b of g.shots){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt}
 for(const foe of g.foes){
  const crystal=foe.kind==="crystal"
  const x=foeX(foe,g.time),y=foe.ledge.y-22
  foe.flash=Math.max(0,foe.flash-dt)
  const hit=g.shots.find(b=>b.life>0&&Math.hypot(b.x-x,b.y-y)<(crystal?32:23))
  if(hit){
   hit.life=0;foe.hp--;foe.flash=.15;g.impact=.14
   if(!foe.hp)g.breaks++
   burst(g,x,y,crystal?"#84fcff":"#ff85be",foe.hp?8:22)
  }
  if(!foe.hp||Math.abs(g.y-y-19)>29)continue
  const side=g.x<x?-1:1
  if(crystal&&Math.abs(g.x-x)<37){
   g.x=x+side*37
   g.vx=0
   g.face=-side
  }else if(!crystal&&!g.immune&&Math.abs(g.x-x)<31){
   g.rope=g.ground=null
   g.immune=1.25;g.grabDelay=.3;g.coyote=0
   g.vx=side*335;g.vy=-380
   burst(g,g.x,g.y-18,"#ff7aba",10)
  }
 }
 g.foes=g.foes.filter(f=>f.hp>0)
 for(const l of [...g.stars]){
  if(g.foes.some(foe=>foe.kind==="crystal"&&foe.ledge===l))continue
  const x=center(l),y=l.y-22
  const hit=g.shots.find(b=>b.life>0&&Math.hypot(x-b.x,y-b.y)<23)
  if(hit||distance(g,l)<32){
   if(hit)hit.life=0
   g.stars.splice(g.stars.indexOf(l),1);g.found++;g.flash=.7
   burst(g,x,y,'#ffde72',25)
  }
 }
 g.shots=g.shots.filter(b=>b.life>0&&b.x>=0&&b.x<=width)
 for(const p of g.sparks){p.life-=dt;p.vy+=420*dt;p.y+=p.vy*dt;p.x+=p.vx*dt}
 g.sparks=g.sparks.filter(p=>p.life>0)
 if(!g.stars.length&&distance(g,g.gift)<33)g.won=true
}



