import { Link } from 'react-router-dom'
import type { Equipment, EquipmentStatus } from '../types'

const CARDS: { status: EquipmentStatus; label: string }[] = [
  { status: 'AVAILABLE', label: 'disponibile' },
  { status: 'IN_USE', label: 'în uz' },
  { status: 'IN_SERVICE', label: 'în service' },
  { status: 'RETIRED', label: 'casate' },
]

interface StatCardsProps {
  equipment: Equipment[]
  showRetired?: boolean
}

export default function StatCards({ equipment, showRetired = true }: StatCardsProps) {
  const cards = showRetired ? CARDS : CARDS.filter((c) => c.status !== 'RETIRED')

  return (
    <div className="stats">
      {cards.map((card) => {
        const count = equipment.filter((e) => e.status === card.status).length
        return (
          <Link key={card.status} to={`/inventory?status=${card.status}`} className={`stat stat-${card.status.toLowerCase()}`}>
            <span className="stat-value">{count}</span>
            <span className="stat-label">{card.label}</span>
          </Link>
        )
      })}
    </div>
  )
}
