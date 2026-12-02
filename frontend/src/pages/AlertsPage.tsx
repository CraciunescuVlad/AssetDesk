import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getWarrantyAlerts } from '../api/alerts'
import EmptyState from '../components/EmptyState'
import { Alert, Loading } from '../components/Feedback'
import { StatusBadge } from '../components/StatusBadge'
import type { WarrantyAlert } from '../types'
import { getErrorMessage } from '../utils/errors'
import { daysLeftText, formatDate } from '../utils/format'
import { EQUIPMENT_TYPE } from '../utils/labels'

export default function AlertsPage() {
  const navigate = useNavigate()
  const [alerts, setAlerts] = useState<WarrantyAlert[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getWarrantyAlerts()
      .then(setAlerts)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Garanții care expiră în următoarele 30 de zile</h1>
          <p className="muted">Reînnoiește garanția sau planifică înlocuirea echipamentului la timp.</p>
        </div>
      </div>

      <Alert>{error}</Alert>

      {loading ? (
        <Loading />
      ) : alerts.length === 0 ? (
        <div className="card">
          <EmptyState title="Nicio garanție nu expiră în următoarele 30 de zile." text="Totul e în regulă deocamdată." />
        </div>
      ) : (
        <div className="card table-card">
          <table className="table">
            <thead>
              <tr>
                <th>Echipament</th>
                <th>Serie</th>
                <th>Stare</th>
                <th>Expiră</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((a) => (
                <tr key={a.equipmentId} className="row-click" onClick={() => navigate(`/equipment/${a.equipmentId}`)}>
                  <td>
                    <div className="strong">{a.brand} {a.model}</div>
                    <div className="muted small">{EQUIPMENT_TYPE[a.type]}</div>
                  </td>
                  <td className="mono">{a.serialNumber}</td>
                  <td><StatusBadge status={a.status} /></td>
                  <td>
                    <div>{formatDate(a.warrantyEndDate)}</div>
                    <div className={a.daysLeft <= 7 ? 'days urgent' : 'days'}>{daysLeftText(a.daysLeft)}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
