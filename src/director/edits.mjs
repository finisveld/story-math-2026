import {isClosing} from '../lib/epilogue.mjs'
import {passageStarts} from '../reader/passages.mjs'
import {nameLanding} from '../reader/geometry-names.mjs'

// Browser preview and disk writes accept the same scene IDs and time bounds.
// Leave enough hold to land each authored paragraph and the last name change.
export function validateEdits(edits,ids,short){
  if(!edits||typeof edits!=='object'||Array.isArray(edits))throw Error('Expected scene edits')
  const result={}
  for(const [id,patch] of Object.entries(edits)){
    if(!ids.has(id)||isClosing(id))throw Error('Unknown or fixed scene: '+id)
    const {hold,travel}=patch??{}
    const last=id==='cohomology'?nameLanding:passageStarts(id,short)?.at(-1)??0
    if(!Number.isSafeInteger(hold)||hold<=last||hold>3600000||
       !Number.isSafeInteger(travel)||travel<0||travel>3600000||
       Object.keys(patch).some(key=>key!=='hold'&&key!=='travel')){
      throw Error('Invalid timing for '+id+'. Hold must exceed '+last+' ms and travel must be nonnegative.')
    }
    result[id]={hold,travel}
  }
  return result
}
