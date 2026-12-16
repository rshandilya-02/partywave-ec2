import assert from 'node:assert/strict'
import {test} from 'node:test'
import {newGame,reflow,step,command,stepTime} from './hunt.js'

import {extendWorld,foeX,travel,goal,center,depth} from './huntZones.js'
function level(width=1000){
 const ledges=[
  ['logo',40,210,135],['code',540,710,135],['music',700,850,240],
  ['video',40,660,315],['song',40,660,710],['effects',40,660,805],
  ['chat',690,945,315],['input',710,930,808],['floor',0,1000,910]
 ].map(([id,left,right,y])=>({id,left:left*width/1000,right:right*width/1000,y,hint:id!=='floor'?id:null}))
 return extendWorld({width,top:77,floor:910,ledges,ropes:[{x:40*width/1000,top:315,bottom:734,ledge:ledges[3]}]})
}
const advance=(g,seconds,...pressed)=>{
 const keys=new Set(pressed)
 for(let i=0;i<Math.round(seconds/stepTime);i++)step(g,keys)
}
function setup(){
 const g=newGame(level())
 g.stars=[g.world.ledges[1]]
 g.gift=g.world.ledges[0]
 return g
}
test('jump onto a higher ledge, climb, drop through, and land at the entrance',()=>{
 const g=setup()
 command(g,'Space')
 advance(g,1)
 assert.equal(g.ground.id,'song')
 advance(g,.16,'ArrowLeft')
 advance(g,.3,'ArrowUp')
 assert.ok(g.rope)
 advance(g,2,'ArrowUp')
 assert.equal(g.ground.id,'video')
 advance(g,.6,'ArrowRight')
 for(const id of ['song','effects','entrance']){
  advance(g,.1,'ArrowDown')
  advance(g,1)
  assert.equal(g.ground.id,id)
 }
 assert.equal(g.ground.id,'entrance')
})
test('roll has faster acceleration at speed, coasts and rebounds',()=>{
 const g=setup()
 command(g,'KeyK')
 advance(g,.6,'ArrowRight')
 assert.ok(g.ball&&g.vx>500&&g.angle>0)
 const speed=g.vx
 advance(g,.12)
 assert.ok(g.vx>300&&g.vx<speed)
 g.x=978
 advance(g,.02,'ArrowRight')
 assert.ok(g.vx<0&&g.x<=983)
 command(g,'KeyK')
 assert.equal(g.ball,false)
})
test('star shots reveal the gift, which must be collected in person',()=>{
 const g=setup()
 g.stars=[g.world.ledges[5]]
 g.found=goal-1
 advance(g,.55,'KeyJ')
 assert.equal(g.found,goal)
 assert.equal(g.won,false)
 g.x=125;g.y=135
 advance(g,.04)
 assert.equal(g.won,true)
})
test('each hunt has twelve distinct stars, a separate present, and no immediate repeat',()=>{
 let previous
 for(let n=0;n<200;n++){
  const g=newGame(level(),previous)
  assert.notEqual(g.gift.id,previous)
  previous=g.gift.id
  const ids=[g.gift,...g.stars].map(l=>l.id)
  assert.equal(new Set(ids).size,13)
  assert.equal(g.foes.length,15)
  for(let z=0;z<4;z++)assert.equal(g.stars.filter(l=>(l.zone||0)===z).length,3)
  reflow(g,level(390))
  assert.deepEqual([g.gift,...g.stars].map(l=>l.id),ids)
  assert.equal(g.ground.id,'effects')
 }
})

test('two hits break a shield, then its star can be collected',()=>{
 const g=newGame(level())
 const foe=g.foes.find(f=>f.kind==='crystal')
 g.x=center(foe.ledge)-95;g.y=foe.ledge.y
 g.ground=foe.ledge
 for(let i=0;i<3;i++){
  command(g,'KeyJ')
  advance(g,.24)
  assert.equal(foe.hp,Math.max(0,1-i))
  assert.equal(g.found,i<2?0:1)
 }
 assert.equal(g.breaks,1)
 assert.ok(!g.stars.includes(foe.ledge))
})
test('puffs knock the player back without taking stars and can be popped',()=>{
 const g=newGame(level())
 const foe=g.foes.find(f=>f.kind==='puff')
 g.x=foeX(foe,0);g.y=foe.ledge.y
 advance(g,.04)
 assert.ok(g.immune>0&&g.vy<0)
 assert.equal(g.stars.length,12)
 g.x=foeX(foe,g.time)-50;g.y=foe.ledge.y;g.vx=g.vy=0
 command(g,'KeyJ');advance(g,.22)
 assert.ok(!g.foes.includes(foe))
})
test('travel needs a visit and preserves progress after a long descent',()=>{
 const g=newGame(level())
 assert.equal(travel(g,3),false)
 g.foes=[]
 advance(g,11,'ArrowDown')
 assert.equal(g.y,910+depth*3)
 assert.equal(g.visited.size,4)
 const count=g.found
 assert.equal(travel(g,0),true)
 assert.equal(g.ground.id,'effects')
 assert.equal(g.found,count)
})
test('each new area has a continuous climbable route, including on phones',()=>{
 for(const width of [320,390,1000,1920]){
  const world=level(width)
  const shelves=world.ledges.filter(l=>l.zone)
  assert.equal(shelves.length,18)
  for(const shelf of shelves){
   const rope=world.ropes.find(r=>r.bottom===shelf.y)
   assert.ok(rope.x>=shelf.left&&rope.x<=shelf.right)
   assert.ok(rope.x>=rope.ledge.left&&rope.x<=rope.ledge.right)
   assert.ok(shelf.y-rope.top<180)
  }
 }
})


test('all twelve pickups are required before the gift opens',()=>{
 for(const width of [360,1300]){
  const g=newGame(level(width))
  // Place the cat on each star's shelf and use ordinary shots for the pickup.
  const place=(x,l)=>{
   g.x=x;g.y=l.y;g.ground=l;g.vx=g.vy=0;g.face=1
  }
  while(g.stars.length){
   const l=g.stars[0]
   place(center(g.gift),g.gift)
   advance(g,.03)
   assert.equal(g.won,false)
   const before=g.found
   place(Math.max(18,center(l)-75),l)
   advance(g,.82,'KeyJ')
   // A held shot can also collect another star on the same horizontal line.
   assert.ok(!g.stars.includes(l))
   assert.ok(g.found>before)
   assert.equal(g.found+g.stars.length,goal)
  }
  assert.equal(g.found,12)
  assert.equal(g.stars.length,0)
  assert.equal(g.won,false)
  assert.equal(travel(g,0),true)
  place(center(g.gift),g.gift)
  advance(g,.02)
  assert.equal(g.won,true)
 }
})

test('a quick J tap fires once and K rolls from rest without arrow input',()=>{
 const g=setup()
 const x=g.x
 command(g,'KeyJ')
 advance(g,.08)
 assert.equal(g.shots.length,1)
 assert.ok(g.shots[0].x>x)
 command(g,'KeyK')
 advance(g,.25)
 assert.ok(g.ball&&g.x>x+25&&g.angle>0)
 command(g,'KeyK')
 assert.equal(g.ball,false)
})
test('a shot facing the edge stays visible and holding fire repeats',()=>{
 const g=setup()
 g.x=17;g.face=-1
 advance(g,.46,'KeyJ')
 assert.equal(g.shots.length,3)
 assert.ok(g.shots.every(s=>s.x>17))
})

import {createActionInput} from './huntInput.js'
const inputEvent=(type,code,more={})=>({
 type,code,preventDefault(){},stopPropagation(){},...more
})
test('keyboard actions handle missing keydown or keyup without double toggles',()=>{
 const g=setup()
 const input=createActionInput(code=>command(g,code))
 input.handle(inputEvent('keydown','KeyK'),true)
 input.handle(inputEvent('keydown','KeyK',{repeat:true}),true)
 assert.equal(g.ball,true)
 // Lost keyup, followed by a fresh press.
 input.handle(inputEvent('keydown','KeyK'),true)
 input.handle(inputEvent('keyup','KeyK'),true)
 assert.equal(g.ball,false)
 input.handle(inputEvent('keyup','KeyK'),true)
 assert.equal(g.ball,true)
 input.handle(inputEvent('keyup','KeyJ'),true)
 advance(g,.03)
 assert.equal(g.shots.length,1)
})
test('keyboard alternatives, held fire, pause, key-only and legacy events',()=>{
 const triggers=[]
 const input=createActionInput(code=>triggers.push(code))
 input.handle(inputEvent('keydown','KeyZ'),true)
 input.handle(inputEvent('keydown','KeyJ'),true)
 input.handle(inputEvent('keyup','KeyJ'),true)
 assert.ok(input.firing())
 input.clear()
 assert.ok(!input.firing())
 input.handle(inputEvent('keydown','KeyK'),false)
 input.handle(inputEvent('keydown','KeyX',{ctrlKey:true}),true)
 input.handle(inputEvent('keydown','KeyX'),true)
 input.handle(inputEvent('keydown','Unidentified',{keyCode:74}),true)
 input.handle(inputEvent('keydown','',{key:'K'}),true)
 assert.deepEqual(triggers,['KeyJ','KeyJ','KeyK','KeyJ','KeyK'])
})
