import React,{useEffect,useLayoutEffect,useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {io} from 'socket.io-client'

import {Radio,Users,UserPlus,Copy,Mic,MicOff,Send,Smile,Plus,MessageCircle,X,Crown,ChevronDown,Music2,Check,Link2} from 'lucide-react'
import '@fontsource-variable/outfit'
import '@fontsource-variable/space-grotesk'
import './style.css'
import {CatMenu} from './Cats'
import {GiftHunt} from './GiftHunt'
import {Lounge} from './Lounge'
import {Party,Dock,Kitty,Decorations} from './Party'
import Player from './Player'
import {voice} from './voice'

const code=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('')
const requested=new URLSearchParams(location.search).get('room')?.toUpperCase()
const room=/^[A-Z0-9]{6}$/.test(requested)?requested:code()
history.replaceState(null,'','?room='+room)
const name=localStorage.nameParty||'Guest '+Math.floor(Math.random()*900+100)
localStorage.nameParty=name
const socket=io(import.meta.env.VITE_SERVER_URL||'http://localhost:3001',{autoConnect:false,auth:{room,name}})
const emojis=['🔥','❤️','😂','😍','👏','🥳','🚀','🎉']
const go=r=>location.search='?room='+r
function parseVideo(str){
 if(/^[-\w]{11}$/.test(str))return str
 try{
 const url=new URL(str)
 if(!/(^|\.)(youtube\.com|youtu\.be)$/.test(url.hostname))return
 const id=url.searchParams.get('v')||url.pathname.split('/').pop()
 if(/^[-\w]{11}$/.test(id))return id
 }catch{}
}
function sendEffect(symbol){
 socket.emit('react',symbol)
}
function App(){
 const [cat,selectCat]=useState(localStorage.partyCat==="midnight"?"midnight":"ginger")
 const dialog=useRef()
 function choose(id){selectCat(id);localStorage.partyCat=id}
 function openCats(){dialog.current.showModal()}
 const [people,P]=useState([]),[messages,M]=useState([]),[video,V]=useState({id:'dX3k_QDnzHE'}),[modal,D]=useState(''),[toast,T]=useState(''),[status,S]=useState('Connecting…'),[text,B]=useState(''),[picker,E]=useState(false),[tab,A]=useState(false),[err,R]=useState('')
 const timer=useRef(),list=useRef(),mic=useRef()
 const me=people.find(p=>p.id===socket.id),host=!!me&&people[0]===me
 function notify(t){T(t);clearTimeout(timer.current);timer.current=setTimeout(()=>T(''),3200)}
 function open(m){D(m);R('')}
 useEffect(()=>{
  mic.current=voice(socket,notify)
  socket.on('people',p=>{P(p);S('')}).on('history',M).on('video',v=>V({...v,received:Date.now()})).on('chat',m=>M(old=>[...old.slice(-79),m]))
  socket.on('disconnect',()=>{P([]);S('Disconnected')}).on('connect_error',()=>S('Reconnecting…')).on('full',()=>notify('Room full • 10 people maximum'))
  socket.connect()
  window.onkeydown=e=>{if(e.key==='Escape'){open('');E(false)}}
 },[])
 useLayoutEffect(()=>{
  const pane=list.current
  if(tab){pane.scrollTop=0;return}
  const follow=()=>{pane.scrollTop=pane.scrollHeight}
  const observer=new ResizeObserver(follow)
  observer.observe(pane)
  observer.observe(pane.querySelector(".messageLog"))
  follow()
  return ()=>observer.disconnect()
 },[tab])
 // At the history limit, a new message can replace one of the same height.
 useLayoutEffect(()=>{
  if(!tab)list.current.scrollTop=list.current.scrollHeight
 },[messages,tab])
 async function copy(value){try{await navigator.clipboard.writeText(value);notify('Copied to clipboard')}catch{open('Invite friends')}}
 function submit(e){
  e.preventDefault()
  const val=e.target.elements.entry.value.trim()
  if(modal==='Change video'){
   const id=parseVideo(val)
   if(!id)return R('Paste a YouTube video URL or ID.')
   socket.emit('load',id)
  }else if(modal==='Join room'){
   if(!/^[A-Z0-9]{6}$/i.test(val))return R('Enter a six-character room code.')
   return go(val.toUpperCase())
  }else{
   if(!val)return R('Enter your display name.')
   localStorage.nameParty=socket.auth.name=val
   socket.emit('rename',val)
  }
  open('')
 }
 const title=video.id==='dX3k_QDnzHE'?'M83 – Midnight City':'YouTube • '+video.id
 return <>
 <Decorations/><header><nav><strong><i><Radio/></i>Party<b>Wave</b><GiftHunt cat={cat}/></strong>
 <button className="code" onClick={()=>copy(room)}> <span>Room code</span> {room} <Copy size={15}/></button>
 <button className="primary" onClick={()=>open('Invite friends')}><UserPlus/> Invite<span> friends</span></button>
 <button className="profile" aria-label="Profile and rooms" onClick={()=>open('Your profile')}><em>{(me?.name||name)[0]}</em><ChevronDown/></button>
 </nav></header>
 <main><section className="heading"><h1>New Year’s Eve <span>🎉</span></h1><button className="online" onClick={()=>A(true)}><u/>{status||people.length+' online'}</button>
 <Lounge/><button className={'mic '+(me?.voice?'active':'')} disabled={!me} onClick={()=>mic.current()}>{me?.voice?<Mic/>:<MicOff/>}{me?.voice?'Leave voice':'Join voice'}</button></section>
 <div className="layout"><section className="left">
 <article><div className="screen">
 <Player {...{video,socket,host,notify}}/>
 {!video.started&&<small><u/> {status||'IN SYNC'}</small>}
 </div>
 <div className="track"><i><Music2/></i><div><label>{video.started?'NOW PLAYING':'READY TO PLAY'}</label><h2>{title}</h2></div>
 {host&&<button onClick={()=>open('Change video')}><Plus/> Change video</button>}</div></article>
 <Dock reactions={emojis.slice(0,-1)} disabled={!me} send={sendEffect} cat={cat} openCats={openCats}/>
 <CatMenu {...{cat,choose,dialog,Kitty}} send={sendEffect} disabled={!me}/>
 </section>
 <aside><Party socket={socket}/><div className="tabs"><button className={!tab?'selected':''} onClick={()=>A(false)}><MessageCircle/>Chat</button><button className={tab?'selected':''} onClick={()=>A(true)}><Users/>People ({people.length})</button></div>
 <div className="list" ref={list}>
 {tab?people.map((p,i)=><div className="person" key={p.id}><em>{p.name[0]}</em>{p.name}{p===me?' (you)':''}{i===0&&<Crown color="gold"/>}{p.voice&&<Mic/>}</div>):<>
 <div className="welcome"><div className="duo">{["ginger","midnight"].map(id=><button key={id} className="mascot" aria-label={"Choose tricks for "+id} disabled={!me} onClick={()=>{choose(id);openCats()}}><Kitty cat={id}/></button>)}</div><h2>Welcome to the party!</h2><p>Invite friends and start the fun.</p><button onClick={()=>open('Invite friends')}><Link2/>Share invite link</button></div>
 <div className="messageLog" role="log" aria-label="Chat messages">
 {messages.map((m,i)=><div className="message" key={i}><em>{m.name[0]}</em><div><b>{m.name}</b> <time>{new Date(m.at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</time><div>{m.body}</div></div></div>)}
 </div></>}
 </div>
 {!tab&&<form className="chat" onSubmit={e=>{e.preventDefault();if(me&&text.trim()){socket.emit('chat',text);B('');E(false)}}}>
 {picker&&<div className="picker">{emojis.map(x=><button type="button" key={x} onClick={()=>{B((text+x).slice(0,400));E(false)}}>{x}</button>)}</div>}
 <input maxLength={400} value={text} onChange={e=>B(e.target.value)} placeholder="Say something…"/><button type="button" aria-label="Emoji" onClick={()=>E(!picker)}><Smile/></button><button className="primary" disabled={!me} aria-label="Send"><Send/></button></form>}
 </aside></div></main>
 {modal&&<div className="shade" onMouseDown={e=>e.target===e.currentTarget&&open('')}><article role="dialog"><button className="close" aria-label="Close" onClick={()=>open('')}><X/></button><h2>{modal}</h2>
 {modal==='Invite friends'?<><p>Anyone with this link can join room {room}.</p><input readOnly onFocus={e=>e.target.select()} value={location.href}/><button className="primary" onClick={()=>copy(location.href)}><Copy/>Copy link</button></>:<form onSubmit={submit}>
 <input name="entry" autoFocus required maxLength={modal==='Your profile'?20:500} defaultValue={modal==='Your profile'?socket.auth.name:''} placeholder={modal==='Change video'?'Paste YouTube link':'Room code'}/>
 {err&&<p>{err}</p>}<button className="primary"><Check/>{modal==='Change video'?'Play for everyone':modal==='Join room'?'Join room':'Save name'}</button></form>}
 {modal!=='Change video'&&modal!=='Join room'&&<footer><button onClick={()=>open('Join room')}>Join room</button><button onClick={()=>go(code())}>New room</button></footer>}
 </article></div>}
 {toast&&<output>{toast}</output>}</>
}
createRoot(document.getElementById('root')).render(<App/>)







