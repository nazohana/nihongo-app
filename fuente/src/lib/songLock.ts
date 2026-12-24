import { boughtItems } from './pearls'
import { getState } from './store'
import type { Song } from './types'

/** ¿Se puede cantar ya? Se consulta al montar cada test y al pintar las tarjetas, porque una canción puede desbloquearse con la app abierta. */
export const isSongOpen = (song: Song): boolean => !song.locked || boughtItems(getState().pearls, 'cancion').has(song.id)
