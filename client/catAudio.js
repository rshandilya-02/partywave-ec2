import {sceneSeconds} from './timing.js'
import {effectsAudio} from './effectScores.js'
// Each cue is [start time, starting Hz, ending Hz, duration, waveform].
const notes = (count,step,make) => Array.from({length:count},(_,i)=>[i*step,...make(i)])
const scores = {
  ...effectsAudio,
  balloon:[[.55,290,510,.35],[1.25,330,600,.35],[2,400,750,.42],[3.3,1320,55,.13,'triangle'],[3.51,920,130,.56],[4.1,95,48,.14,'triangle'],[4.25,310,560,.18]],
  ufo:notes(12,.24,i=>[360+i*24,520+i*34,.22]).concat([[3.1,860,140,.45],[4.35,320,1420,.5]]),
  gift:[[.86,180,270,.11],[1.31,230,320,.11],[1.8,280,420,.11],[2.1,180,950,.26],[2.4,660,660,.18],[2.59,990,990,.35],[3.85,230,80,.15]],
  sneeze:[[.9,390,530,.28],[1.58,460,660,.28],[2,520,800,.33],[2.5,1100,65,.26,'triangle'],[2.8,530,140,.4],[3.7,350,550,.22]],
  dj:notes(14,.25,i=>i%2?[660,260,.07,'triangle']:[155,49,.16,'triangle']).concat([[3.55,740,120,.25],[3.82,120,740,.2],[4.1,780,55,.4]]),
  magic:notes(4,1,i=>[380+i*130,840+i*130,.22]).concat([[3.32,1230,1230,.22],[3.52,1450,1450,.28]]),
  jump:notes(5,1.3,()=>[230,530,.22]),
  climb:notes(6,.42,i=>[300+i*65,360+i*65,.1]),
  roll:notes(9,.48,i=>[250+i*15,130,.19]),
  bonk:[[1,190,44,.21,'triangle'],...notes(6,.21,i=>[700+i*85,710+i*85,.14]).map(([t,...cue])=>[1.24+t,...cue])],
  lick:notes(5,.6,()=>[290,380,.13]).map(([t,...cue])=>[1.25+t,...cue]),
  feed:[[1.4,280,120,.1],[1.61,300,140,.1],[1.9,523,523,.19],[2.08,659,659,.19],[2.26,784,784,.19],[2.44,1047,1047,.34]]
}
let audio,noise
const buses=new Map()
export function soundsOn(){return localStorage.catSounds!=='off'}
export function unlock(){
  if(!soundsOn() || !window.AudioContext)return
  audio ||= new AudioContext()
  if(audio.state==='suspended')audio.resume().catch(()=>{})
}
export function silence(){
  for(const bus of buses.values())bus.disconnect()
  buses.clear()
}
export function playScore(move){
  if(!soundsOn() || audio?.state!=='running' || !scores[move])return
  const channel=effectsAudio[move]?move:"cats"
  buses.get(channel)?.disconnect()
  const bus=audio.createGain()
  buses.set(channel,bus)
  bus.gain.value=effectsAudio[move]?.length ? .72 : 1
  bus.connect(audio.destination)
  const start=audio.currentTime
  const stretch=sceneSeconds(move)===10?10/6:1
  for(const [offset,from,to,duration,type='sine'] of scores[move]){
    const t=start+offset*stretch
    const length=duration*stretch
    const volume=audio.createGain()
    const noisy=type==="noise"
    const source=noisy?audio.createBufferSource():audio.createOscillator()
    const tone=noisy?audio.createBiquadFilter():source
    if(noisy){
      if(!noise){
        noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
        const samples=noise.getChannelData(0)
        for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
      }
      source.buffer=noise
      source.connect(tone)
    }else source.type=type
    tone.frequency.setValueAtTime(from,t)
    tone.frequency.exponentialRampToValueAtTime(to,t+length)
    volume.gain.setValueAtTime(0,t)
    volume.gain.linearRampToValueAtTime(.054,t+.012)
    volume.gain.exponentialRampToValueAtTime(.0001,t+length)
    tone.connect(volume).connect(bus)
    source.start(t)
    source.stop(t+length+.01)
  }
}


