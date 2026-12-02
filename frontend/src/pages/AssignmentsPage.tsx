import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { cancelAssignment, getAssignments } from '../api/assignments'
import { useCurrentUser } from '../auth/AuthContext'
import EmptyState from '../components/EmptyState'
import { Alert, Loading } from '../components/Feedback'
import { AssignmentBadge } from '../components/StatusBadge'
import type { Assignment, AssignmentStatus } from '../types'
import { getErrorMessage } from '../utils/errors'
import { formatDate } from '../utils/format'
import { ASSIGNMENT_STATUS, RETURN_CONDITION } from '../utils/labels'

export default function AssignmentsPage() {
  const user = useCurrentUser()
  const [searchParams, setSearchParams] = useSearchParams()
  const status = searchParams.get('status') || ''
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function load() {
    setLoading(true)
    try {
      setAssignments(await getAssignments(status))
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [status])

  async function handleCancel(assignment: Assignment) {
    if (!window.confirm(`Anulezi atribuirea echipamentului ${assignment.equipmentName} către ${assignment.employeeName}?`)) {
      return
    }
    setError('')
    try {
      await cancelAssignment(assignment.id)
      setSuccess('Atribuirea a fost anulată.')
      load()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  function changeStatus(value: string) {
    setSearchParams(value ? { status: value } : {})
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Atribuiri</h1>
          <p className="muted">Toate predările de echipamente, de la atribuire până la returnare.</p>
        </div>
      </div>

      <div className="tabs">
        <button className={status === '' ? 'tab tab-active' : 'tab'} onClick={() => changeStatus('')}>Toate</button>
        {(Object.entries(ASSIGNMENT_STATUS) as [AssignmentStatus, string][]).map(([value, label]) => (
          <button key={value} className={status === value ? 'tab tab-active' : 'tab'} onClick={() => changeStatus(value)}>
            {label}
          </button>
        ))}
      </div>

      <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>
      <Alert onClose={() => setError('')}>{error}</Alert>

      {loading ? (
        <Loading />
      ) : assignments.length === 0 ? (
        <div className="card">
          <EmptyState title={status ? `Nu există atribuiri cu statusul „${ASSIGNMENT_STATUS[status as AssignmentStatus]}”.` : 'Nu există încă atribuiri.'} />
        </div>
      ) : (
        <div className="card table-card">
          <table className="table">
            <thead>
              <tr>
                <th>Echipament</th>
                <th>Angajat</th>
                <th>Atribuit</th>
                <th>Status</th>
                <th>Detalii</th>
                {user.role === 'IT_STAFF' && <th />}
              </tr>
            </thead>
            <tbody>
              {assignments.map((a) => (
                <tr key={a.id}>
                  <td>
                    <Link to={`/equipment/${a.equipmentId}`} className="strong link-plain">{a.equipmentName}</Link>
                    <div className="muted small mono">{a.serialNumber}</div>
                  </td>
                  <td>{a.employeeName}</td>
                  <td>
                    {formatDate(a.assignedAt)}
                    <div className="muted small">de {a.assignedByName}</div>
                  </td>
                  <td><AssignmentBadge status={a.status} /></td>
                  <td className="small muted">{details(a)}</td>
                  {user.role === 'IT_STAFF' && (
                    <td className="right">
                      {a.status === 'PENDING' && (
                        <button className="btn btn-ghost btn-sm" onClick={() => handleCancel(a)}>Anulează</button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function details(a: Assignment) {
  if (a.status === 'CONFIRMED') return `confirmat ${formatDate(a.confirmedAt)}`
  if (a.status === 'REFUSED') return a.refusalReason ? `motiv: ${a.refusalReason}` : ''
  if (a.status === 'RETURNED') return `returnat ${formatDate(a.returnedAt)}${a.returnCondition ? ` · ${RETURN_CONDITION[a.returnCondition]}` : ''}`
  return a.notes || ''
}
