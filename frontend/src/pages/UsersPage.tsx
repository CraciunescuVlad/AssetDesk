import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { createUser, getDepartments, getUsers, updateUser } from '../api/users'
import EmptyState from '../components/EmptyState'
import { Alert, Loading } from '../components/Feedback'
import Modal from '../components/Modal'
import { getErrorMessage, getFieldErrors } from '../utils/errors'
import type { Department, Role, User, UserRequest } from '../types'
import { ROLE } from '../utils/labels'

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [editing, setEditing] = useState<User | 'new' | null>(null)

  async function load() {
    try {
      const [userData, departmentData] = await Promise.all([getUsers(), getDepartments()])
      setUsers(userData)
      setDepartments(departmentData)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function handleSaved(message: string) {
    setEditing(null)
    setSuccess(message)
    load()
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Utilizatori</h1>
          <p className="muted">Conturile se creează doar de aici. Nu există înregistrare publică.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing('new')}>+ Adaugă utilizator</button>
      </div>

      <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>
      <Alert>{error}</Alert>

      {loading ? (
        <Loading />
      ) : users.length === 0 ? (
        <div className="card"><EmptyState title="Nu există utilizatori." /></div>
      ) : (
        <div className="card table-card">
          <table className="table">
            <thead>
              <tr>
                <th>Nume</th>
                <th>Email</th>
                <th>Departament</th>
                <th>Rol</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="strong">{u.fullName}</td>
                  <td>{u.email}</td>
                  <td>{u.departmentName}</td>
                  <td><span className={`role role-${u.role.toLowerCase()}`}>{ROLE[u.role]}</span></td>
                  <td className="right">
                    <button className="btn btn-ghost btn-sm" onClick={() => setEditing(u)}>Editează</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <UserFormModal user={editing === 'new' ? null : editing} departments={departments} onClose={() => setEditing(null)} onSaved={handleSaved} />
      )}
    </div>
  )
}

interface UserFormModalProps {
  user: User | null
  departments: Department[]
  onClose: () => void
  onSaved: (message: string) => void
}

function UserFormModal({ user, departments, onClose, onSaved }: UserFormModalProps) {
  const isEdit = user !== null
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    password: '',
    role: user?.role || ('EMPLOYEE' as Role),
    departmentId: user?.departmentId ? String(user.departmentId) : '',
  })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm({ ...form, [e.target.name]: e.target.value })
    setFieldErrors({ ...fieldErrors, [e.target.name]: undefined })
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const errors: Record<string, string> = {}
    if (!form.fullName.trim()) errors.fullName = 'Numele este obligatoriu.'
    if (!form.email.trim()) errors.email = 'Email-ul este obligatoriu.'
    if (!isEdit && form.password.length < 6) errors.password = 'Parola trebuie să aibă cel puțin 6 caractere.'
    if (isEdit && form.password && form.password.length < 6) errors.password = 'Parola trebuie să aibă cel puțin 6 caractere.'
    if (!form.departmentId) errors.departmentId = 'Alege departamentul.'
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    const data: UserRequest = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      password: form.password || null,
      role: form.role as Role,
      departmentId: Number(form.departmentId),
    }

    setSaving(true)
    setError('')
    try {
      if (user) {
        await updateUser(user.id, data)
        onSaved(`Contul lui ${data.fullName} a fost actualizat.`)
      } else {
        await createUser(data)
        onSaved(`Contul lui ${data.fullName} a fost creat.`)
      }
    } catch (err) {
      setFieldErrors(getFieldErrors(err))
      setError(getErrorMessage(err))
      setSaving(false)
    }
  }

  return (
    <Modal title={isEdit ? 'Editează utilizator' : 'Adaugă utilizator'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <label className={fieldErrors.fullName ? 'field field-error' : 'field'}>
          <span>Nume complet *</span>
          <input name="fullName" value={form.fullName} onChange={handleChange} autoFocus />
          {fieldErrors.fullName && <small className="error-text">⚠ {fieldErrors.fullName}</small>}
        </label>
        <label className={fieldErrors.email ? 'field field-error' : 'field'}>
          <span>Email *</span>
          <input type="email" name="email" value={form.email} onChange={handleChange} />
          {fieldErrors.email && <small className="error-text">⚠ {fieldErrors.email}</small>}
        </label>
        <label className={fieldErrors.password ? 'field field-error' : 'field'}>
          <span>{isEdit ? 'Parolă nouă (lasă gol ca să rămână aceeași)' : 'Parolă *'}</span>
          <input type="password" name="password" value={form.password} onChange={handleChange} />
          {fieldErrors.password && <small className="error-text">⚠ {fieldErrors.password}</small>}
        </label>
        <div className="form-row">
          <label className="field">
            <span>Rol *</span>
            <select name="role" value={form.role} onChange={handleChange}>
              {Object.entries(ROLE).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <label className={fieldErrors.departmentId ? 'field field-error' : 'field'}>
            <span>Departament *</span>
            <select name="departmentId" value={form.departmentId} onChange={handleChange}>
              <option value="">alege...</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
            {fieldErrors.departmentId && <small className="error-text">⚠ {fieldErrors.departmentId}</small>}
          </label>
        </div>
        <Alert>{error}</Alert>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Renunță</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Se salvează...' : 'Salvează'}</button>
        </div>
      </form>
    </Modal>
  )
}
