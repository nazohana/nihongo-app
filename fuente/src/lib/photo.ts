import { AVATAR_ART, moodImg } from '../data/spirits'
import { badgeInfo } from './badges'

/** El gato: la foto de quien aún no ha elegido otra */
const cat = () => moodImg('neko')
/** Dibujo de la foto de perfil. Los avatares exclusivos son «tienda/<id>» y «nivel/<id>» (data/shop.ts) */
export function photoImg(photo?: string) {
  if (!photo || !/^(tienda|nivel)\//.test(photo)) return (photo && badgeInfo(photo)?.img) || cat()
  const id = photo.split('/')[1], art = AVATAR_ART[id]
  return art ? moodImg(art) : `./avatar/${id}.webp`
}
