import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getWarrantyAlerts } from '../api/alerts'
import { getAssignments, getMyAssignments } from '../api/assignments'
import { getEquipment } from '../api/equipment'
import { useCurrentUser } from '../auth/AuthContext'
import AlertList from '../components/AlertList'
import EmptyState from '../components/EmptyState'
import { Alert, Loading } from '../components/Feedback'
import PendingAssignmentCard from '../components/PendingAssignmentCard'
import StatCards from '../components/StatCards'
import type { Assignment, Equipment, Role, User, WarrantyAlert } from '../types'
import { getErrorMessage } from '../utils/errors'
import { firstName, formatDate } from '../utils/format'

export default function DashboardPage() {
  const user = useCurrentUser()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Bună, {firstName(user.fullName)}!</h1>
          <p className="muted">{subtitle(user.role)}</p>
        </div>
      </div>
      {user.role === 'EMPLOYEE' && <EmployeeDashboard user={user} />}
      {user.role === 'IT_STAFF' && <StaffDashboard />}
      {user.role === 'MANAGER' && <ManagerDashboard />}
    </div>
  )
}

function subtitle(role: Role) {
  if (role === 'EMPLOYEE') return 'Aici vezi echipamentele tale și ce ai de confirmat.'
  if (role === 'IT_STAFF') return 'O privire rapidă asupra inventarului și a ce necesită atenție.'
  return 'Starea parcului IT al firmei.'
}

function EmployeeDashboard({ user }: { user: User }) {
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
  const confirmed = assignments.filter((a) => a.status === 'CONFIRMED')

  return (
    <>
      <Alert>{error}</Alert>
      <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>

      {pending.length > 0 && (
        <section className="card card-highlight">
          <div className="card-header">
            <h2>De confirmat ({pending.length})</h2>
          </div>
          {pending.map((a) => (
            <PendingAssignmentCard key={a.id} assignment={a} onDone={handleDone} />
          ))}
        </section>
      )}

      <section className="card">
        <div className="card-header">
          <h2>Echipamentele mele</h2>
          <Link to="/my-equipment" className="link">vezi detalii →</Link>
        </div>
        {confirmed.length === 0 ? (
          <EmptyState title="Nu ai echipamente în evidență." text="Când primești un echipament, îl vei vedea aici după ce confirmi primirea." />
        ) : (
          <ul className="list">
            {confirmed.map((a) => (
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
    </>
  )
}

function StaffDashboard() {
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [alerts, setAlerts] = useState<WarrantyAlert[]>([])
  const [pending, setPending] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const [equipmentData, alertData, pendingData] = await Promise.all([
          getEquipment(),
          getWarrantyAlerts(),
          getAssignments('PENDING'),
        ])
        setEquipment(equipmentData)
        setAlerts(alertData)
        setPending(pendingData)
      } catch (err) {
        setError(getErrorMessage(err))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <Loading />

  return (
    <>
      <Alert>{error}</Alert>
      <StatCards equipment={equipment} />
      <div className="grid-2">
        <section className="card">
          <div className="card-header">
            <h2>Garanții care expiră curând</h2>
            <Link to="/alerts" className="link">vezi toate →</Link>
          </div>
          {alerts.length === 0 ? (
            <EmptyState title="Nicio garanție nu expiră în următoarele 30 de zile." />
          ) : (
            <AlertList alerts={alerts.slice(0, 5)} />
          )}
        </section>
        <section className="card">
          <div className="card-header">
            <h2>Atribuiri în așteptare</h2>
            <Link to="/assignments?status=PENDING" className="link">vezi toate →</Link>
          </div>
          {pending.length === 0 ? (
            <EmptyState title="Nicio atribuire nu așteaptă confirmarea." />
          ) : (
            <ul className="list">
              {pending.slice(0, 5).map((a) => (
                <li key={a.id}>
                  <Link to={`/equipment/${a.equipmentId}`} className="list-row">
                    <div>
                      <div className="list-title">{a.equipmentName}</div>
                      <div className="muted small">→ {a.employeeName}</div>
                    </div>
                    <span className="muted small">din {formatDate(a.assignedAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}

function ManagerDashboard() {
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [alerts, setAlerts] = useState<WarrantyAlert[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const [equipmentData, alertData] = await Promise.all([getEquipment(), getWarrantyAlerts()])
        setEquipment(equipmentData)
        setAlerts(alertData)
      } catch (err) {
        setError(getErrorMessage(err))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <Loading />

  const active = equipment.filter((e) => e.status !== 'RETIRED').length

  return (
    <>
      <Alert>{error}</Alert>
      <StatCards equipment={equipment} showRetired={false} />
      <div className="grid-2">
        <section className="card">
          <div className="card-header">
            <h2>Garanții care expiră în 30 de zile</h2>
            <Link to="/alerts" className="link">vezi alerte →</Link>
          </div>
          {alerts.length === 0 ? (
            <EmptyState title="Nicio garanție nu expiră în următoarele 30 de zile." />
          ) : (
            <AlertList alerts={alerts.slice(0, 5)} />
          )}
        </section>
        <section className="card">
          <div className="card-header">
            <h2>Pe scurt</h2>
          </div>
          <div className="summary">
            <div><span className="summary-value">{active}</span> echipamente active în inventar</div>
            <div><span className="summary-value">{alerts.length}</span> garanții de reînnoit în curând</div>
            <div>
              <span className="summary-value">
                {active === 0 ? 0 : Math.round((equipment.filter((e) => e.status === 'IN_USE').length / active) * 100)}%
              </span>{' '}
              din echipamentele active sunt în uz
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
