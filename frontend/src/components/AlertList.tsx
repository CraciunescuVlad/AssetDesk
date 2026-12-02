import { Link } from 'react-router-dom'
import type { WarrantyAlert } from '../types'
import { daysLeftText, formatDate } from '../utils/format'
import { StatusBadge } from './StatusBadge'

export default function AlertList({ alerts }: { alerts: WarrantyAlert[] }) {
  return (
    <ul className="list">
      {alerts.map((alert) => (
        <li key={alert.equipmentId}>
          <Link to={`/equipment/${alert.equipmentId}`} className="list-row">
            <div>
              <div className="list-title">
                {alert.brand} {alert.model}
              </div>
              <div className="muted small mono">{alert.serialNumber}</div>
            </div>
            <div className="list-right">
              <StatusBadge status={alert.status} />
              <div className="expiry">
                <span className={alert.daysLeft <= 7 ? 'days urgent' : 'days'}>{daysLeftText(alert.daysLeft)}</span>
                <span className="muted small">{formatDate(alert.warrantyEndDate)}</span>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
