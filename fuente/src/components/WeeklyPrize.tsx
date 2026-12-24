import { OmamoriArt } from './LevelPath'
import { WEEKLY_TIMES } from '../lib/weekly'
import { Icon } from './ui'
import './weekly-prize.css'

/** Lo que se gana con una misión semanal: la XP multiplicada y un omamori dorado */
export const WeeklyPrize = () => (
  <span className="weekly-prize">
    <span><Icon name="xp" size={26} />x{WEEKLY_TIMES} XP</span>
    <span><OmamoriArt className="weekly-omamori" gold />Omamori<span className="sr-only"> dorado</span></span>
  </span>
)
