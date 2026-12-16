const {Server}=require('socket.io')
const http=require('node:http').createServer((req,res)=>res.end('PartyWave online'))
const origin=process.env.CLIENT_ORIGIN || 'http://localhost:5173'
const io=new Server(http,{cors:{origin},allowRequest:(req,done)=>done(null,!req.headers.origin || req.headers.origin===origin),maxHttpBufferSize:16384})
const rooms=new Map()
const clean=(s,n)=>typeof s==='string'?s.trim().slice(0,n):''
io.on('connection',s=>{
 const {room,name}=s.handshake.auth
 if(typeof room!=='string'||!/^[A-Z0-9]{6}$/.test(room)) return s.disconnect()
 const r=rooms.get(room)||{people:new Map(),messages:[],video:{id:'dX3k_QDnzHE',time:0,playing:false,started:false}}
 if(r.people.size>=10){s.emit('full');return s.disconnect()}
 rooms.set(room,r)
 const me={id:s.id,name:clean(name,20)||'Guest',voice:false}
 r.people.set(s.id,me)
 const host=()=>r.people.keys().next().value===s.id
 const roster=()=>io.to(room).emit('people',[...r.people.values()])
 const snapshot=()=>({...r.video,time:r.video.time+(r.video.playing?(Date.now()-r.video.at)/1000:0)})
 s.join(room)
 s.emit('history',r.messages)
 s.emit('video',snapshot())
 roster()
 let count=0,until=0
 s.use((event,next)=>{
  if(Date.now()>until){until=Date.now()+1000;count=0}
  if(++count<=45) next()
 })
 s.on('rename',v=>{if(clean(v,20)){me.name=clean(v,20);roster()}})
 s.on('chat',v=>{
  const body=clean(v,400)
  if(!body)return
  const msg={name:me.name,id:s.id,body,at:Date.now()}
  r.messages.push(msg)
  if(r.messages.length>80)r.messages.shift()
  io.to(room).emit('chat',msg)
 })
 s.on('react',v=>{
  if(typeof v==='string' && /^cat:(ginger|midnight):(climb|jump|lick|roll|bonk|feed|balloon|ufo|gift|sneeze|dj|magic)$/.test(v))return io.to(room).emit('react',v)
  if(['🔥','❤️','😂','😍','👏','🥳','🚀','🎉','🐱','🎆','🪩','💞','🦆','🌈','🥂','🐧','🐳','🏮','🍕','🌙','🚂','⛄','💌','🎂','🎈','🎁','🎢','🎡','🤿','🛹','🛷','🦭','✈️','📸','🎇','🥧','🌌','🐾'].includes(v))io.to(room).emit('react',v)
 })
 s.on('load',id=>{
  if(!host()||typeof id!=='string'||!/^[-\w]{11}$/.test(id))return
  r.video={revision:Date.now(),id,time:0,playing:true,started:true,at:Date.now()}
  io.to(room).emit('video',snapshot())
 })
 s.on('sync',v=>{
  if(!host()||v?.id!==r.video.id||!Number.isFinite(v.time)||v.time<0)return
  r.video={revision:r.video.revision,id:v.id,playing:!!v.playing,time:v.time,started:true,at:Date.now()}
  s.to(room).emit('video',snapshot())
 })
 s.on('voice',v=>{me.voice=v===true;roster()})
 s.on('signal',v=>{
  if(me.voice&&r.people.get(v?.to)?.voice)io.to(v.to).emit('signal',{from:s.id,data:v.data})
 })
 s.on('disconnect',()=>{
  r.people.delete(s.id)
  if(!r.people.size)rooms.delete(room)
  else roster()
 })
})
const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '0.0.0.0';

http.listen(PORT, HOST, () => {
    console.log(`Server running on ${HOST}:${PORT}`);
});








