import { useState, type FormEvent } from 'react'
import { confirmAssignment, refuseAssignment } from '../api/assignments'
import type { Assignment } from '../types'
import { formatDate } from '../utils/format'
import { getErrorMessage } from '../utils/errors'
import { Alert } from './Feedback'
import Modal from './Modal'

interface PendingAssignmentCardProps {
  assignment: Assignment
  onDone: (message: string) => void
}

export default function PendingAssignmentCard({ assignment, onDone }: PendingAssignmentCardProps) {
  const [showRefuse, setShowRefuse] = useState(false)
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleConfirm() {
    setSaving(true)
    setError('')
    try {
      await confirmAssignment(assignment.id)
      onDone('Ai confirmat primirea echipamentului.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  async function handleRefuse(e: FormEvent) {
    e.preventDefault()
    if (!reason.trim()) {
      setError('Scrie motivul refuzului.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await refuseAssignment(assignment.id, reason.trim())
      setShowRefuse(false)
      onDone('Ai refuzat atribuirea. Responsabilul IT a fost anunțat prin istoric.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="pending-card">
      <div className="pending-info">
        <div className="pending-title">{assignment.equipmentName}</div>
        <div className="muted mono">{assignment.serialNumber}</div>
        <div className="muted small">
          atribuit de {assignment.assignedByName}, {formatDate(assignment.assignedAt)}
        </div>
        {assignment.notes && <div className="small note">„{assignment.notes}”</div>}
      </div>
      <div className="pending-actions">
        <button className="btn btn-primary" onClick={handleConfirm} disabled={saving}>
          Confirm primirea
        </button>
        <button className="btn btn-secondary" onClick={() => setShowRefuse(true)} disabled={saving}>
          Refuz
        </button>
      </div>
      {error && !showRefuse && <Alert>{error}</Alert>}

      {showRefuse && (
        <Modal title="Refuză atribuirea" onClose={() => setShowRefuse(false)}>
          <form onSubmit={handleRefuse}>
            <p className="muted">
              {assignment.equipmentName} · <span className="mono">{assignment.serialNumber}</span>
            </p>
            <label className="field">
              <span>Motivul refuzului *</span>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="ex. echipamentul are ecranul zgâriat"
                autoFocus
              />
            </label>
            <Alert>{error}</Alert>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setShowRefuse(false)}>
                Renunță
              </button>
              <button type="submit" className="btn btn-danger" disabled={saving}>
                Refuz atribuirea
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
