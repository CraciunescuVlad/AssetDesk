import { useEffect, useState } from 'react'
import { getMyAssignments } from '../api/assignments'
import { useCurrentUser } from '../auth/AuthContext'
import EmptyState from '../components/EmptyState'
import { Alert, Loading } from '../components/Feedback'
import PendingAssignmentCard from '../components/PendingAssignmentCard'
import { AssignmentBadge } from '../components/StatusBadge'
import type { Assignment } from '../types'
import { getErrorMessage } from '../utils/errors'
import { formatDate } from '../utils/format'
import { RETURN_CONDITION } from '../utils/labels'

export default function MyEquipmentPage() {
  const user = useCurrentUser()
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function load() {
    try {
      setAssignments(await getMyAssignments(user.id))
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function handleDone(message: string) {
    setSuccess(message)
    load()
  }

  if (loading) return <Loading />

  const pending = assignments.filter((a) => a.status === 'PENDING')
  const inUse = assignments.filter((a) => a.status === 'CONFIRMED')
  const past = assignments.filter((a) => ['RETURNED', 'REFUSED', 'CANCELLED'].includes(a.status))

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Echipamentele mele</h1>
          <p className="muted">Tot ce ai în grijă și ce ai avut în trecut.</p>
        </div>
      </div>

      <Alert>{error}</Alert>
      <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>

      {pending.length > 0 && (
        <section className="card card-highlight">
          <div className="card-header"><h2>De confirmat</h2></div>
          {pending.map((a) => (
            <PendingAssignmentCard key={a.id} assignment={a} onDone={handleDone} />
          ))}
        </section>
      )}

      <section className="card">
        <div className="card-header"><h2>În uz ({inUse.length})</h2></div>
        {inUse.length === 0 ? (
          <EmptyState title="Nu ai echipamente în evidență." />
        ) : (
          <ul className="list">
            {inUse.map((a) => (
              <li key={a.id} className="list-row">
                <div>
                  <div className="list-title">{a.equipmentName}</div>
                  <div className="muted small mono">{a.serialNumber}</div>
                </div>
                <span className="muted small">al tău din {formatDate(a.confirmedAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {past.length > 0 && (
        <section className="card">
          <div className="card-header"><h2>Istoric</h2></div>
          <ul className="list">
            {past.map((a) => (
              <li key={a.id} className="list-row">
                <div>
                  <div className="list-title">{a.equipmentName}</div>
                  <div className="muted small mono">{a.serialNumber}</div>
                </div>
                <div className="list-right">
                  {a.returnCondition && <span className="muted small">{RETURN_CONDITION[a.returnCondition]}</span>}
                  <AssignmentBadge status={a.status} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
