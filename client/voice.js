export function voice(socket,notify){
 let stream
 const peers=new Map()
 function close(id){
  const p=peers.get(id)
  p.pc.close()
  p.audio.srcObject=null
  peers.delete(id)
 }
 function stop(){
  stream?.getTracks().forEach(t=>t.stop())
  stream=null
  Array.from(peers.keys()).forEach(close)
  if(socket.connected)socket.emit('voice',false)
 }
 socket.on('disconnect',stop)
 socket.on('people',async people=>{
  for(const id of peers.keys())if(!people.some(p=>p.voice&&p.id===id))close(id)
  if(!stream||!people.find(p=>p.id===socket.id)?.voice)return
  for(const {id,voice} of people){
   if(!voice||id===socket.id||peers.has(id))continue
   const pc=new RTCPeerConnection({iceServers:JSON.parse(import.meta.env.VITE_ICE_SERVERS||'[{"urls":"stun:stun.l.google.com:19302"}]')})
   const audio=new Audio()
   const send=data=>socket.emit('signal',{to:id,data})
   peers.set(id,{pc,audio,send,queue:[]})
   pc.ontrack=e=>{audio.srcObject=e.streams[0];audio.play().catch(()=>notify('Tap to enable voice audio'))}
   pc.onicecandidate=e=>e.candidate&&send({candidate:e.candidate})
   pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')notify('Voice connection failed')}
   stream.getTracks().forEach(t=>pc.addTrack(t,stream))
   if(socket.id<id)pc.setLocalDescription().then(()=>send({desc:pc.localDescription})).catch(()=>notify('Voice unavailable'))
  }
 })
 document.addEventListener('click',()=>{for(const {audio} of peers.values())if(audio.paused&&audio.srcObject)audio.play().catch(()=>{})})
 socket.on('signal',async({from,data})=>{
  const peer=peers.get(from)
  if(!peer)return
  const {pc,queue,send}=peer
  try{
   if(data.desc){
    await pc.setRemoteDescription(data.desc)
    for(const c of queue.splice(0))await pc.addIceCandidate(c)
    if(data.desc.type==='offer'){await pc.setLocalDescription();send({desc:pc.localDescription})}
   }else if(pc.remoteDescription)await pc.addIceCandidate(data.candidate)
   else queue.push(data.candidate)
  }catch{notify('Could not connect voice')}
 })
 return async()=>{
  if(stream)return stop()
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true})
   if(!socket.connected)return stop()
   stream.getAudioTracks()[0].onended=stop
   socket.emit('voice',true)
  }catch{notify('Allow microphone access over HTTPS or localhost')}
 }
}
