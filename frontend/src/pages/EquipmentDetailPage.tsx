import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { cancelAssignment, createAssignment, getAssignmentById, returnAssignment } from '../api/assignments'
import { getEquipmentById, getEquipmentHistory, markRepaired, retireEquipment, sendToService } from '../api/equipment'
import { getUsers } from '../api/users'
import { useCurrentUser } from '../auth/AuthContext'
import EmptyState from '../components/EmptyState'
import { Alert, Loading } from '../components/Feedback'
import Modal from '../components/Modal'
import { AssignmentBadge, StatusBadge } from '../components/StatusBadge'
import { getErrorMessage } from '../utils/errors'
import type { Assignment, AuditEntry, Equipment, ReturnCondition, User } from '../types'
import { formatDate, formatDateTime, initials } from '../utils/format'
import { AUDIT_ACTION, EQUIPMENT_STATUS, EQUIPMENT_TYPE, RETURN_CONDITION } from '../utils/labels'

type ModalName = 'assign' | 'cancel' | 'return' | 'service' | 'repair' | 'retire'

export default function EquipmentDetailPage() {
  const id = useParams().id!
  const location = useLocation()
  const user = useCurrentUser()
  const isStaff = user.role === 'IT_STAFF'
  const [equipment, setEquipment] = useState<Equipment | null>(null)
  const [assignment, setAssignment] = useState<Assignment | null>(null)
  const [history, setHistory] = useState<AuditEntry[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(location.state?.message || '')
  const [modal, setModal] = useState<ModalName | null>(null)

  async function load() {
    try {
      const data = await getEquipmentById(id)
      setEquipment(data)
      if (data.activeAssignmentId) {
        setAssignment(await getAssignmentById(data.activeAssignmentId))
      } else {
        setAssignment(null)
      }
      setHistory(await getEquipmentHistory(id))
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [id])

  function handleDone(message: string) {
    setModal(null)
    setSuccess(message)
    load()
  }

  if (loading) return <Loading />
  if (!equipment) {
    return (
      <div>
        <Link to="/inventory" className="back">← Inventar</Link>
        <Alert>{error}</Alert>
      </div>
    )
  }

  const status = equipment.status
  const hasActive = Boolean(equipment.activeAssignmentId)

  return (
    <div>
      <Link to="/inventory" className="back">← Inventar</Link>

      <div className="page-header">
        <div>
          <div className="eyebrow">{EQUIPMENT_TYPE[equipment.type]}</div>
          <h1 className={status === 'RETIRED' ? 'retired-title' : ''}>
            {equipment.brand} {equipment.model}
          </h1>
        </div>
        <div className="header-right">
          <StatusBadge status={status} />
          {isStaff && status !== 'RETIRED' && (
            <Link to={`/equipment/${id}/edit`} className="btn btn-ghost btn-sm">Editează</Link>
          )}
        </div>
      </div>

      <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>
      <Alert onClose={() => setError('')}>{error}</Alert>

      <div className="grid-detail">
        <section className="card">
          <div className="card-header"><h2>Detalii</h2></div>
          <dl className="details">
            <dt>Serie</dt><dd className="mono">{equipment.serialNumber}</dd>
            <dt>Tip</dt><dd>{EQUIPMENT_TYPE[equipment.type]}</dd>
            <dt>Marcă</dt><dd>{equipment.brand}</dd>
            <dt>Model</dt><dd>{equipment.model}</dd>
            <dt>Achiziție</dt><dd>{formatDate(equipment.purchaseDate)}</dd>
            <dt>Garanție</dt><dd>{equipment.warrantyEndDate ? `până la ${formatDate(equipment.warrantyEndDate)}` : 'fără garanție'}</dd>
            {equipment.notes && (<><dt>Observații</dt><dd>{equipment.notes}</dd></>)}
          </dl>
        </section>

        <section className="card">
          <div className="card-header"><h2>Atribuire curentă</h2></div>
          {assignment ? (
            <div className="assignment-box">
              <div className="assignment-person">
                <div className="avatar avatar-lg">{initials(assignment.employeeName)}</div>
                <div>
                  <div className="strong">{assignment.employeeName}</div>
                  <AssignmentBadge status={assignment.status} />
                </div>
              </div>
              <div className="muted small">atribuit de {assignment.assignedByName} · {formatDateTime(assignment.assignedAt)}</div>
              {assignment.confirmedAt && <div className="muted small">confirmat · {formatDateTime(assignment.confirmedAt)}</div>}
              {assignment.status === 'PENDING' && <div className="small note">Așteaptă confirmarea angajatului. Echipamentul rămâne disponibil până atunci.</div>}
              {assignment.notes && <div className="small note">„{assignment.notes}”</div>}
            </div>
          ) : (
            <EmptyState title="Echipamentul nu este atribuit nimănui." />
          )}

          {isStaff && status !== 'RETIRED' && (
            <div className="actions">
              {status === 'AVAILABLE' && !hasActive && (
                <button className="btn btn-primary" onClick={() => setModal('assign')}>Atribuie</button>
              )}
              {assignment?.status === 'PENDING' && (
                <button className="btn btn-secondary" onClick={() => setModal('cancel')}>Anulează atribuirea</button>
              )}
              {status === 'IN_USE' && assignment?.status === 'CONFIRMED' && (
                <button className="btn btn-primary" onClick={() => setModal('return')}>Înregistrează returnarea</button>
              )}
              {status === 'AVAILABLE' && !hasActive && (
                <button className="btn btn-secondary" onClick={() => setModal('service')}>Trimite în service</button>
              )}
              {status === 'IN_SERVICE' && (
                <button className="btn btn-primary" onClick={() => setModal('repair')}>Marchează reparat</button>
              )}
              <button
                className="btn btn-danger-outline"
                disabled={status === 'IN_USE' || hasActive}
                title={status === 'IN_USE' || hasActive ? 'Echipamentul trebuie mai întâi returnat sau atribuirea anulată.' : ''}
                onClick={() => setModal('retire')}
              >
                Casează
              </button>
            </div>
          )}
        </section>
      </div>

      <section className="card">
        <div className="card-header"><h2>Istoric</h2></div>
        {history === null ? (
          <EmptyState title="Istoricul nu este încă disponibil." text="Va apărea aici după ce serverul publică istoricul echipamentului." />
        ) : history.length === 0 ? (
          <EmptyState title="Nicio operațiune înregistrată." />
        ) : (
          <ol className="timeline">
            {history.map((entry) => (
              <li key={entry.id}>
                <span className="timeline-dot" />
                <div className="timeline-time">{formatDateTime(entry.createdAt)}</div>
                <div>
                  <span className="strong">{AUDIT_ACTION[entry.action] || entry.action}</span>
                  {entry.userName && <span className="muted"> de {entry.userName}</span>}
                  {entry.oldStatus && entry.newStatus && entry.oldStatus !== entry.newStatus && (
                    <span className="muted small"> · {EQUIPMENT_STATUS[entry.oldStatus]} → {EQUIPMENT_STATUS[entry.newStatus]}</span>
                  )}
                </div>
                {entry.details && <div className="muted small">{entry.details}</div>}
              </li>
            ))}
          </ol>
        )}
      </section>

      {modal === 'assign' && <AssignModal equipment={equipment} onClose={() => setModal(null)} onDone={handleDone} />}
      {modal === 'cancel' && (
        <ConfirmModal
          title="Anulează atribuirea"
          text={`Atribuirea către ${assignment!.employeeName} va fi anulată, iar echipamentul va putea fi atribuit altcuiva.`}
          button="Anulează atribuirea"
          action={() => cancelAssignment(assignment!.id)}
          successMessage="Atribuirea a fost anulată."
          onClose={() => setModal(null)}
          onDone={handleDone}
        />
      )}
      {modal === 'return' && <ReturnModal assignment={assignment!} onClose={() => setModal(null)} onDone={handleDone} />}
      {modal === 'service' && (
        <ReasonModal
          title="Trimite în service"
          label="Ce problemă are?"
          required={false}
          button="Trimite în service"
          action={(text) => sendToService(equipment.id, text)}
          successMessage="Echipamentul a fost trimis în service."
          onClose={() => setModal(null)}
          onDone={handleDone}
        />
      )}
      {modal === 'repair' && (
        <ReasonModal
          title="Marchează reparat"
          label="Ce s-a reparat?"
          required={false}
          button="Marchează reparat"
          action={(text) => markRepaired(equipment.id, text)}
          successMessage="Echipamentul este din nou disponibil."
          onClose={() => setModal(null)}
          onDone={handleDone}
        />
      )}
      {modal === 'retire' && (
        <ReasonModal
          title="Casează echipamentul"
          label="Motivul casării *"
          required
          danger
          warning="Casarea este definitivă: echipamentul nu va mai putea fi atribuit sau modificat."
          button="Casează definitiv"
          action={(text) => retireEquipment(equipment.id, text)}
          successMessage="Echipamentul a fost casat."
          onClose={() => setModal(null)}
          onDone={handleDone}
        />
      )}
    </div>
  )
}

interface ModalBaseProps {
  onClose: () => void
  onDone: (message: string) => void
}

function AssignModal({ equipment, onClose, onDone }: ModalBaseProps & { equipment: Equipment }) {
  const [employees, setEmployees] = useState<User[]>([])
  const [employeeId, setEmployeeId] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getUsers('EMPLOYEE')
      .then(setEmployees)
      .catch((err) => setError(getErrorMessage(err)))
  }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!employeeId) {
      setError('Alege angajatul care primește echipamentul.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await createAssignment(equipment.id, Number(employeeId), notes.trim() || null)
      const employee = employees.find((emp) => emp.id === Number(employeeId))
      onDone(`Echipamentul a fost atribuit lui ${employee?.fullName}. Va trece „În uz” după ce confirmă primirea.`)
    } catch (err) {
      setError(getErrorMessage(err))
      setSaving(false)
    }
  }

  return (
    <Modal title="Atribuie echipamentul" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <p className="muted">{equipment.brand} {equipment.model} · <span className="mono">{equipment.serialNumber}</span></p>
        <label className="field">
          <span>Angajat *</span>
          <select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} autoFocus>
            <option value="">alege angajatul...</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>{emp.fullName} · {emp.departmentName}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Observații</span>
          <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>
        <Alert>{error}</Alert>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Renunță</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>Atribuie</button>
        </div>
      </form>
    </Modal>
  )
}

function ReturnModal({ assignment, onClose, onDone }: ModalBaseProps & { assignment: Assignment }) {
  const [condition, setCondition] = useState<ReturnCondition>('GOOD')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await returnAssignment(assignment.id, condition, notes.trim() || null)
      onDone(condition === 'DEFECTIVE'
        ? 'Returnarea a fost înregistrată. Echipamentul defect a fost trimis în service.'
        : 'Returnarea a fost înregistrată. Echipamentul este din nou disponibil.')
    } catch (err) {
      setError(getErrorMessage(err))
      setSaving(false)
    }
  }

  return (
    <Modal title="Înregistrează returnarea" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <p className="muted">{assignment.equipmentName} de la {assignment.employeeName}</p>
        <div className="field">
          <span>Starea fizică constatată *</span>
          <div className="radio-group">
            {(Object.entries(RETURN_CONDITION) as [ReturnCondition, string][]).map(([value, label]) => (
              <label key={value} className={condition === value ? `radio radio-${value.toLowerCase()} radio-active` : 'radio'}>
                <input type="radio" name="condition" value={value} checked={condition === value} onChange={() => setCondition(value)} />
                {label}
              </label>
            ))}
          </div>
          {condition === 'DEFECTIVE' && <small className="note">Echipamentul va fi trimis automat în service.</small>}
        </div>
        <label className="field">
          <span>Observații</span>
          <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>
        <Alert>{error}</Alert>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Renunță</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>Înregistrează returnarea</button>
        </div>
      </form>
    </Modal>
  )
}

interface ReasonModalProps extends ModalBaseProps {
  title: string
  label: string
  required: boolean
  danger?: boolean
  warning?: string
  button: string
  action: (text: string | null) => Promise<unknown>
  successMessage: string
}

function ReasonModal({ title, label, required, danger, warning, button, action, successMessage, onClose, onDone }: ReasonModalProps) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (required && !text.trim()) {
      setError('Motivul este obligatoriu.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await action(text.trim() || null)
      onDone(successMessage)
    } catch (err) {
      setError(getErrorMessage(err))
      setSaving(false)
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {warning && <div className="alert alert-warning">{warning}</div>}
        <label className="field">
          <span>{label}</span>
          <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} autoFocus />
        </label>
        <Alert>{error}</Alert>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Renunță</button>
          <button type="submit" className={danger ? 'btn btn-danger' : 'btn btn-primary'} disabled={saving}>{button}</button>
        </div>
      </form>
    </Modal>
  )
}

interface ConfirmModalProps extends ModalBaseProps {
  title: string
  text: string
  button: string
  action: () => Promise<unknown>
  successMessage: string
}

function ConfirmModal({ title, text, button, action, successMessage, onClose, onDone }: ConfirmModalProps) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleConfirm() {
    setSaving(true)
    setError('')
    try {
      await action()
      onDone(successMessage)
    } catch (err) {
      setError(getErrorMessage(err))
      setSaving(false)
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <p>{text}</p>
      <Alert>{error}</Alert>
      <div className="modal-actions">
        <button className="btn btn-ghost" onClick={onClose}>Renunță</button>
        <button className="btn btn-danger" onClick={handleConfirm} disabled={saving}>{button}</button>
      </div>
    </Modal>
  )
}
