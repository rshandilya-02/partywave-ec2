// Sugar Moon • 96 four-beat measures at 76.8 BPM. Run with node render-track.mjs.
import {mkdirSync,writeFileSync} from 'node:fs'
import {effectsAudio} from './effectScores.js'

const rate=22050, beat=300/384, length=300*rate
const mix=new Float32Array(length), tau=2*Math.PI
const hz=midi=>440*2**((midi-69)/12)
function voice(time,freq,amp,duration,kind='bell'){
 const offset=Math.round(time*rate)
 const pad=kind==='pad', low=kind==='bass'
 const attack=pad?.82:low?.14:.013
 const decay=pad?1.1:low?2.6:4.7
 const n=Math.min(length-offset,Math.round(duration*rate))
 for(let i=0;i<n;i++){
  const t=i/rate,x=t*tau*freq
  const env=Math.min(1,t/attack,(n-i)/rate/(pad?.94:.19))*Math.exp(-decay*t/duration)
  let signal=Math.sin(x)
  if(pad)signal=.58*signal+.42*Math.sin(x*1.0022)+.12*Math.sin(2*x)
  else if(!low)signal+=Math.exp(-3*t)*(.23*Math.sin(2*x)+.072*Math.sin(3.003*x))
  mix[offset+i]+=amp*env*signal
 }
}

const chords=[
 [36,52,55,59,62],[31,50,55,59,62],[33,52,55,60,64],[29,48,52,57,60],
 [38,53,57,60,64],[40,52,55,59,62],[29,48,52,57,64],[31,50,55,60,62]]
const paths=[
 [0,1,2,3,0,5,6,7],[2,5,3,0,4,5,6,7],[3,1,2,5,4,0,6,7],
 [0,3,2,1,6,5,4,7],[2,3,0,1,4,3,7,0]]
const themes=['🌙','💞','🎈','🏮','🌈','🎡','💌','🌙','💞','🎈','🏮','🌙']
const sections=[0,1,0,2,3,1,4,2,3,4,1,4]
for(let section=0;section<12;section++){
 const motif=effectsAudio[themes[section]].filter(cue=>cue[1]>=300&&cue[1]===cue[2]).map(cue=>cue[1])
 const start=section*32*beat
 const quiet=[0,6,11].includes(section)
 for(let bar=0;bar<8;bar++){
  const time=start+4*beat*bar
  const [bass,...chord]=chords[paths[sections[section]][bar]]
  voice(time,hz(bass),.17,3.65,'bass')
  chord.forEach((m,i)=>voice(time+i*.043,hz(m),.066,4.55,'pad'))
  const order=section%2?[0,2,1,3,2,1]:[1,0,2,3,1,2]
  const pulses=quiet?[0,1.5,3]:[0,.5,1.5,2,2.5,3.5]
  pulses.forEach((p,i)=>{
   voice(time+p*beat,hz(chord[order[i]]+12),i===0?.079:.044,1.95)
  })
  if(bar===3||bar===7)voice(time+2.5*beat,hz(chord[2]+24),.03,2.1)
 }
 // Restate the room's bell melodies, then answer an octave lower.
 motif.slice(0,14).forEach((f,i)=>{
  const pitch=f>1080?f/2:f
  const t=(i+Math.floor(i/4)*.5)*beat
  voice(start+t,pitch,.117,2.95)
  if(section!==11)voice(start+16*beat+t,pitch/2,.101,3.25)
 })
}
for(const [gap,gain] of [[.225,.114],[beat*.75,.12],[.091,.08]]){
 const delay=Math.round(rate*gap)
 for(let i=delay;i<length;i++)mix[i]+=mix[i-delay]*gain
}
let peak=0
for(let i=0;i<length;i++){
 mix[i]*=Math.min(1,i/rate/.6,(length-i)/rate/5.5)
 peak=Math.max(peak,Math.abs(mix[i]))
}
const wav=Buffer.alloc(44+2*length)
wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8)
wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22)
wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28)
wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34)
wav.write('data',36);wav.writeUInt32LE(2*length,40)
for(let i=0;i<length;i++)wav.writeInt16LE(Math.round(mix[i]*27000/peak),44+i*2)
mkdirSync(new URL('./public/',import.meta.url),{recursive:true})
writeFileSync(new URL('./public/sugar-moon.wav',import.meta.url),wav)
