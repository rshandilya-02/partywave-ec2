import {io} from 'socket.io-client'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
const server=spawn(process.execPath,['../server/index.js'],{env:{...process.env,PORT:'3409'},stdio:'inherit'})
const clients=[]
const timeout=setTimeout(()=>{server.kill();process.exit(1)},9000)
async function join(room='TEST12'){
 const s=io('http://127.0.0.1:3409',{auth:{room,name:'Test'}})
 clients.push(s)
 const video=once(s,'video')
 await once(s,'people')
 return [s,(await video)[0]]
}
try{
 const [a]=await join()
 const [b]=await join()
 const [other]=await join('OTHER1')
 other.on('chat',()=>assert.fail('chat leaked'))
 other.on('react',()=>assert.fail('reaction leaked'))
 const loaded=once(b,'video')
 a.emit('load','abcdefghijk')
 assert.equal((await loaded)[0].id,'abcdefghijk')
 const sync=once(b,'video')
 a.emit('sync',{id:'abcdefghijk',time:42,playing:false})
 assert.equal((await sync)[0].time,42)
 b.emit('load','ABCDEFGHIJK')
 const chat=once(a,'chat'),reaction=once(b,'react')
 b.emit('chat','hi')
 a.emit('react','🎉')
 assert.equal((await chat)[0].body,'hi')
 assert.equal((await reaction)[0],'🎉')
 const catEffects=['ginger','midnight'].flatMap(cat=>['climb','jump','lick','roll','bonk','feed','balloon','ufo','gift','sneeze','dj','magic'].map(move=>'cat:'+cat+':'+move))
 for(const symbol of ['🐱','🎆','🪩','💞','🦆','🌈','🥂','🐧','🐳','🏮','🍕','🌙','🚂','⛄','💌','🎂',...catEffects]){
  const received=Promise.all([once(a,'react'),once(b,'react')])
  b.emit('react',symbol)
  assert.deepEqual(await received,[[symbol],[symbol]])
 }
 for(const symbol of ['🎈','🎁','🎢','🎡','🤿','🛹','🛷','🦭','✈️','📸','🎇','🥧','🌌','🐾']){
  const event=once(b,'react')
  a.emit('react',symbol)
  assert.equal((await event)[0],symbol)
 }
 const [c,state]=await join()
 assert.equal(state.time,42)
 const roster=once(c,'people')
 a.disconnect()
 assert.equal((await roster)[0][0].id,b.id)
 const change=once(c,'video')
 b.emit('load','ABCDEFGHIJK')
 assert.equal((await change)[0].id,'ABCDEFGHIJK')
 console.log('Room tests passed')
}finally{
 clients.forEach(c=>c.disconnect())
 server.kill()
 clearTimeout(timeout)
}








