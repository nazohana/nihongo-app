import { badgeInfo } from './badges'

/** El gato de la app: la foto de quien aún no ha elegido otra */
const CAT = './avatar/neko.webp'
/** Dibujo de la foto de perfil. Los avatares exclusivos son «tienda/<id>» y «nivel/<id>» (data/shop.ts) */
export const photoImg = (photo?: string) => photo && /^(tienda|nivel)\//.test(photo) ? `./avatar/${photo.split('/')[1]}.webp` : (photo && badgeInfo(photo)?.img) || CAT
