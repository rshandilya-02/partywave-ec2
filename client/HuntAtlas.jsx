import React,{useLayoutEffect,useRef,useState} from 'react'
import {Maximize2,Minimize2,MapPin} from 'lucide-react'
import {zones,areaAt} from './huntZones.js'
import {drawMap} from './huntDraw.js'

function Sector({game,index,zoom,select,warp}){
 const canvas=useRef()
 const here=areaAt(game.world,game.y)===index
 const zone=zones[index]
 const left=game.stars.filter(l=>(l.zone||0)===index).length
 useLayoutEffect(()=>drawMap(canvas.current.getContext('2d'),game,index),[game,index,zoom])
 return <div className={'huntSector'+(here?' current':'')} style={{'--zone':zone.accent}}>
  <button className="sectorZoom" onClick={()=>select(zoom?null:index)} aria-label={(zoom?'Zoom out of ':'Zoom into ')+zone.name}>
   <span>{zone.name}</span><span>{3-left} / 3 ★</span>{zoom?<Minimize2/>:<Maximize2/>}
  </button>
  <canvas width="640" height="310" ref={canvas} onClick={()=>select(zoom?null:index)}/>
  <button className="sectorTravel" onClick={()=>warp(index)} disabled={!game.visited.has(index)}>
   <MapPin/>{!game.visited.has(index)?'Visit to unlock':here?'Return to entrance':'Travel here'}
  </button>
 </div>
}

export default function HuntAtlas({game,warp,resume}){
 const [zoom,select]=useState(null)
 return <>
  <label>SECRET MAP</label>
  <h2>{game.stars.length?'Starlight trail':'Find the ribbon'}</h2>
  <p>{game.stars.length?'White dot = you. Shoot cyan shields twice. Dodge or shoot pink puffs.':game.gift.hint+' The gift is back in the party room.'}</p>
  <div className={'huntMaps'+(zoom===null?'':' expanded')}>
   {zones.map((zone,i)=>(zoom===null||zoom===i)&&
    <Sector key={zone.name} game={game} index={i} zoom={zoom!==null} select={select} warp={warp}/>)}
  </div>
  <button className="primary" onClick={resume}>Back to hunt</button>
 </>
}
