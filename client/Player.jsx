import React,{useEffect,useRef,useState} from 'react'
import Scene from './Scene'
import {Play} from 'lucide-react'
let ready
function api(){
 return ready ||= new Promise(resolve=>{
 window.onYouTubeIframeAPIReady=resolve
 const script=document.createElement('script')
 script.src='https://www.youtube.com/iframe_api'
 document.head.append(script)
 })
}
export default function Player({socket,host,video,notify}){
 const box=useRef(),player=useRef(),latest=useRef()
 const [error,setError]=useState(false)
 latest.current={host,video}
 function follow(p,initial=false){
  const {host,video:v}=latest.current
  const target=v.time+(v.playing?(Date.now()-v.received)/1000:0)
  if(host&&!initial)return
  if(Math.abs(p.getCurrentTime()-target)>1.6)p.seekTo(target,true)
  if(v.playing&&p.getPlayerState()!==1)p.playVideo()
  if(!v.playing&&p.getPlayerState()===1)p.pauseVideo()
 }
 useEffect(()=>{
  if(!video.started)return
  let gone=false,p,interval
  setError(false)
  const timer=setTimeout(()=>{if(!player.current)setError(true)},15000)
  function sync(){
   if(!latest.current.host||!player.current)return
   const state=p.getPlayerState()
   if([0,1,2].includes(state))socket.emit('sync',{id:video.id,time:p.getCurrentTime(),playing:state===1})
  }
  api().then(()=>{
   if(gone)return
   const el=document.createElement('div')
   box.current.replaceChildren(el)
   p=new window.YT.Player(el,{videoId:video.id,width:'100%',height:'100%',playerVars:{playsinline:1,start:Math.floor(latest.current.video.time),rel:0},events:{
    onReady:()=>{if(gone)return;player.current=p;setError(false);follow(p,true);interval=setInterval(sync,1500)},
    onStateChange:sync,onError:()=>setError(true),onAutoplayBlocked:()=>notify('Press play inside YouTube to join playback')
   }})
  })
  return ()=>{gone=true;clearTimeout(timer);clearInterval(interval);player.current=null;p?.destroy()}
 },[video.started,video.id,video.revision])
 useEffect(()=>{if(player.current)follow(player.current)},[video])
 return video.started?<><div className="embed" ref={box}/>{error&&<div className="error">YouTube couldn’t load this video. Check your connection or try another link.</div>}</>:<>
 <Scene/><button className="play" aria-label="Start playback" onClick={()=>host?socket.emit('load',video.id):notify('Waiting for the host to start')}><Play fill="white" size={36}/></button></>
}

