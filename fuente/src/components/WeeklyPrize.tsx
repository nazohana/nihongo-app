import { OmamoriArt } from './LevelPath'
import { Icon } from './ui'
import './weekly-prize.css'

/** Lo que se gana con una misión semanal: su XP y un omamori */
export const WeeklyPrize = ({ xp }: { xp: number }) => (
  <span className="weekly-prize">
    <span><Icon name="xp" size={26} />{xp} XP</span>
    <span><OmamoriArt className="weekly-omamori" />Omamori</span>
  </span>
)
