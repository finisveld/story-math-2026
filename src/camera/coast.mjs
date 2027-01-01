import {reelFor} from './track.mjs'

// Finish only a deliberate nudge out of a reading stop. Another gesture,
// a change of direction or a jump leaves the reader in control.
const travelTime=kind=>kind==='intertitle'?460:['six','medal'].includes(kind)?2350:1680
export function departure(hit,previous,y){
  if(!hit?.next||hit.row.id==='last-line')return null
  const {row,t}=hit
  // A pause in a source-keyed shot is a reading stop, not a request to finish.
  if(row.kind==='margin'||(row.kind!=='six'&&reelFor(row)))return null
  if(previous>row.start+1||previous<row.top-1||t<.012||t>.46)return null
  if(y<=previous||y-previous>row.article*.6)return null
  return {from:y,to:row.end,ms:travelTime(row.kind)*(1-t)}
}

// Reverse only the same join we could have entered with one forward
// nudge. Longer authored sequences are driven directly by the reader.
export function landingAt(locate,{origin,y}){
  const hit=locate(y)
  if(!hit?.next||hit.row.id==='last-line')return
  const {row}=hit
  if(origin>y){
    if(Math.abs(row.end-origin)>1||row.kind==='margin'||(row.kind!=='six'&&reelFor(row)))return
    if(hit.t<=.54||hit.t>=.988)return
    return {from:y,to:row.start,duration:travelTime(row.kind)*hit.t}
  }
  if(Math.min(Math.abs(origin-row.start),Math.abs(origin-row.top))>1)return
  const result=departure(hit,origin,y)
  if(result)return {from:y,to:result.to,duration:result.ms}
}
