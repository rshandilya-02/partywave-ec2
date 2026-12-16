export const zones=[
 {name:'Party room',accent:'#69dcff'},
 {name:'Moonlit grove',accent:'#79ffbd',sky:['#162343','#13535a'],planet:'#b3ffe1'},
 {name:'Candy canyon',accent:'#ff94ca',sky:['#452151','#9e3f63'],planet:'#ffda86'},
 {name:'Aurora vault',accent:'#b79aff',sky:['#191849','#48297c'],planet:'#c1a6ff'}
]
export const goal=zones.length*3
export const tier=132
export const depth=tier*6
export const center=l=>(l.left+l.right)/2
export const areaAt=(world,y)=>Math.min(3,Math.max(0,Math.ceil((y-world.base)/depth)))
export const bounds=(world,z)=>z?[world.base+(z-1)*depth,world.base+z*depth]:[world.top,world.base]

// Adjacent shelves overlap at the center, so even a standing jump can ascend.
export function extendWorld(world){
 const {width,ledges,ropes}=world
 world.base=world.floor
 const entrance=ledges.at(-1)
 entrance.id='entrance'
 let last=entrance
 for(let z=1;z<zones.length;z++){
  for(let row=1;row<=6;row++){
   const y=world.base+((z-1)*6+row)*tier
   const full=row===6
   const east=(row+z)%2===1
   const margin=Math.max(18,width*.05)
   const reach=[0,.64,.56,.72][z]+(row%3-1)*.035
   const ledge={
    id:z===3&&full?'floor':'zone'+z+'-'+row,
    y,end:y,zone:z,row,
    left:full?0:east?width*(1-reach):margin,
    right:full?width:east?width-margin:width*reach
   }
   const left=Math.max(last.left,ledge.left),right=Math.min(last.right,ledge.right)
   const x=east?left+14:right-14
   ropes.push({x,top:last.y,bottom:y,ledge:last})
   ledges.push(ledge)
   last=ledge
  }
 }
 world.floor=last.y
 return world
}

export function populate(world){
 const stars=[],foes=[]
 for(let zone=1;zone<=3;zone++){
  const shelves=world.ledges.filter(l=>l.zone===zone)
  for(let i=0;i<6;i+=2){
   const star=shelves[i+Math.floor(Math.random()*2)]
   stars.push(star)
   if(i!==2)foes.push({kind:'crystal',ledge:star,hp:2,flash:0})
   const patrol=shelves[i+(star===shelves[i]?1:0)]
   foes.push({kind:'puff',ledge:patrol,hp:1,flash:0})
  }
 }
 return {stars,foes}
}
export function foeX(foe,t){
 const l=foe.ledge
 if(foe.kind==='crystal')return center(l)
 const amplitude=Math.min(195,(l.right-l.left)*.4)
 return center(l)+amplitude*Math.sin(l.row*2+t*(1+.17*l.zone))
}

export function travel(g,z){
 if(!g.visited.has(z))return false
 const ledge=g.world.ledges.find(l=>z===0?l.id==='effects':l.zone===z&&l.row===1)
 if(!ledge)return false
 g.ground=ledge
 g.x=ledge.left+35;g.y=ledge.y
 g.vx=g.vy=g.buffer=g.flash=0
 g.drop=g.rope=null;g.shots=[];g.sparks=[]
 g.immune=1;g.grabDelay=.3
 return true
}

