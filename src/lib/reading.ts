import type { Shot } from './edition'
import {scripts} from '../../narration/script.mjs'

export function reading(scene:Shot,en:boolean,long:boolean){
  const id=scene.id
  const page=scripts[en?'en':'zh'][id]
  const body=long ? page.caption : page.shortCaption ?? page.caption
  if(!body)return {...scene,note:''}
  const heading=page.captionTitle ?? scene.title
  const label=long ? scene.label : page.shortLabel ?? scene.label
  return {...scene,title:heading,label,body,note:scene.body}
}
