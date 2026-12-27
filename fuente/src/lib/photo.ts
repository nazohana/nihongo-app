import { AVATAR_ART, moodImg } from '../data/spirits'
import { badgeInfo } from './badges'

/** El gato de la app: la foto de quien aún no ha elegido otra */
const CAT = './avatar/neko.webp'
/** Dibujo de la foto de perfil. Los avatares exclusivos son «tienda/<id>» y «nivel/<id>» (data/shop.ts) */
export function photoImg(photo?: string) {
  if (!photo || !/^(tienda|nivel)\//.test(photo)) return (photo && badgeInfo(photo)?.img) || CAT
  const id = photo.split('/')[1], art = AVATAR_ART[id]
  return art ? moodImg(art) : `./avatar/${id}.webp`
}
