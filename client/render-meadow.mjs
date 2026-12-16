// Lantern Meadow — 32 bars, 80 BPM. Rebuild with node render-meadow.mjs.
import {writeFileSync,mkdirSync} from 'node:fs'
const rate=24000, beat=.75, size=rate*96, tau=2*Math.PI
const mix=new Float64Array(size)
const hz=n=>440*2**((n-69)/12)
const instruments={
 flute:[.065,.19,.115], bell:[.009,.5,.071], bass:[.035,.28,.125],
 pluck:[.012,.28,.066], pad:[.45,.64,.037], tick:[.003,.07,.011]
}
let seed=137
function play(kind,at,n,beats,gain=1){
 const [attack,release,amp]=instruments[kind]
 const offset=Math.round(rate*beat*at),freq=hz(n)
 const duration=beats*beat+release
 let phase=0
 for(let i=0;i<Math.floor(rate*duration);i++){
  const t=i/rate
  const env=Math.sin(Math.min(1,t/attack,(duration-t)/release)*Math.PI/2)**2
  const vibrato=kind==='flute'?.0028*Math.min(1,t*3)*Math.sin(tau*t*4.6):0
  phase+=tau*freq*(1+vibrato)/rate
  const fundamental=Math.sin(phase)
  let wave
  switch(kind){
   case 'flute':
    wave=(fundamental+.16*Math.sin(3*phase)+.05*Math.sin(5*phase))*(.76+.24*Math.exp(-5*t))
    break
   case 'bell':
    wave=(fundamental+.36*Math.sin(2.003*phase)+.13*Math.sin(4.01*phase))*Math.exp(-2.1*t)
    break
   case 'bass':
    wave=(fundamental+.11*Math.sin(3*phase))*Math.exp(-1.05*t)
    break
   case 'pluck':
    wave=(fundamental+.31*Math.sin(2*phase)+.15*Math.sin(3*phase))*Math.exp(-4*t)
    break
   case 'pad':
    wave=.5*(Math.sin(phase*.998)+Math.sin(phase*1.002))
    break
   case 'tick':
    seed=seed*16807%2147483647
    wave=(seed/1073741824-1)*Math.exp(-45*t)
    break
  }
  // Wrap releases into the opening bars for a seamless loop.
  mix[(offset+i)%size]+=wave*env*amp*gain
 }
}

const harmony={
 D:[38,54,57,62,64], A:[33,52,57,61,64], Bm:[35,54,57,59,62],
 G:[31,50,54,59,62], Em:[40,52,55,59,62], Fm:[37,52,54,57,61],
 G6:[31,52,55,59,62], Asus:[33,50,55,57,64]
}
// Each cell is an eighth note. A dash sustains, a dot rests.
const bars=[
 ['D','66 - 69 71 - 69 64 -'],['A','61 - - . 64 66 69 -'],
 ['G','71 - 74 - 73 71 69 -'],['D','66 - - - . 64 62 -'],
 ['Bm','59 62 66 - 69 - 66 -'],['Em','67 - 71 - - 69 67 64'],
 ['G6','62 - 64 67 71 - 69 -'],['Asus','64 - - - . . 62 64'],
 ['D','66 - 69 71 - 74 76 -'],['Fm','73 - - 71 69 - 66 -'],
 ['G','67 69 71 - 74 - 71 -'],['A','69 - - . 64 - 61 -'],
 ['Bm','62 - 66 69 71 - 74 -'],['G6','76 - 74 - 71 69 67 -'],
 ['A','64 - 66 64 61 - 64 -'],['D','62 - - - - . . .'],
 ['G','71 - - 69 67 - 62 -'],['D','66 - 69 - 74 - - .'],
 ['Em','76 - 74 71 - 67 64 -'],['Bm','66 - - 62 59 - - .'],
 ['G6','64 - 67 71 - 74 76 -'],['Fm','73 - 69 - 66 - - .'],
 ['Em','67 - 64 62 59 - 64 -'],['A','61 - - - . 64 69 71'],
 ['D','74 - 69 71 - 69 66 -'],['A','64 - 61 - . 64 66 69'],
 ['G','71 74 78 - 76 - 74 -'],['Bm','71 - - - 69 - 66 -'],
 ['Em','64 67 71 - 74 71 67 -'],['G6','69 - 67 64 62 - 59 -'],
 ['Asus','57 - 62 64 - 67 64 -'],['A','61 - - . 64 - . .']
]
bars.forEach(([chord,melody],bar)=>{
 const time=bar*4, [bass,...tones]=harmony[chord]
 const bridge=bar>=16&&bar<24
 play('bass',time,bass,1.75)
 play('bass',time+2,bass+7,1.25,.63)
 tones.forEach((n,i)=>play('pad',time+i*.025,n,3.85))
 const pattern=bridge?[0,2,3,1]:[0,1,2,1,3,2,1,2]
 pattern.forEach((idx,i)=>play('pluck',time+4*i/pattern.length,tones[idx],.7,i%2?.55:.88))
 const cells=melody.split(' ')
 cells.forEach((token,i)=>{
  if(!Number(token))return
  let length=1
  while(cells[i+length]==='-')length++
  play(bridge?'bell':'flute',time+i*.5,Number(token),length*.5-.08,bridge?1.35:1)
 })
 if(bar%2===1||bridge){
  play('bell',time+2.5,tones[1]+12,1,.68)
  play('bell',time+3.5,tones[2]+12,.9,.56)
 }
 if(bar>=8&&!bridge&&bar<31){
  for(const b of [.5,1.5,2.5,3.5])play('tick',time+b,0,.04)
 }
})
for(const [delay,gain] of [[.056,.08],[.28125,.12],[.5625,.105]]){
 const dry=mix.slice(),d=Math.round(delay*rate)
 for(let i=0;i<size;i++)mix[(i+d)%size]+=dry[i]*gain
}
let peak=0
for(const v of mix)peak=Math.max(peak,Math.abs(v))
const wav=Buffer.alloc(44+size*2)
wav.write('RIFF'); wav.writeUInt32LE(wav.length-8,4); wav.write('WAVEfmt ',8)
wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22)
wav.writeUInt32LE(rate,24); wav.writeUInt32LE(rate*2,28)
wav.writeUInt16LE(2,32); wav.writeUInt16LE(16,34)
wav.write('data',36); wav.writeUInt32LE(size*2,40)
for(let i=0;i<size;i++)wav.writeInt16LE(Math.round(mix[i]*26600/peak),44+2*i)
mkdirSync(new URL('./public/',import.meta.url),{recursive:true})
writeFileSync(new URL('./public/lantern-meadow.wav',import.meta.url),wav)
