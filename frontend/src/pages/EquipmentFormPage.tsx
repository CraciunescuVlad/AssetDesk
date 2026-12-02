import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { createEquipment, getEquipmentById, updateEquipment } from '../api/equipment'
import { Alert, Loading } from '../components/Feedback'
import { getErrorMessage, getErrorStatus, getFieldErrors } from '../utils/errors'
import type { EquipmentRequest, EquipmentType } from '../types'
import { EQUIPMENT_TYPE } from '../utils/labels'

interface EquipmentForm {
  type: EquipmentType
  brand: string
  model: string
  serialNumber: string
  purchaseDate: string
  warrantyEndDate: string
  notes: string
}

const EMPTY_FORM: EquipmentForm = {
  type: 'LAPTOP',
  brand: '',
  model: '',
  serialNumber: '',
  purchaseDate: '',
  warrantyEndDate: '',
  notes: '',
}

export default function EquipmentFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [form, setForm] = useState<EquipmentForm>(EMPTY_FORM)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isEdit) return
    async function load() {
      try {
        const equipment = await getEquipmentById(id!)
        setForm({
          type: equipment.type,
          brand: equipment.brand,
          model: equipment.model,
          serialNumber: equipment.serialNumber,
          purchaseDate: equipment.purchaseDate,
          warrantyEndDate: equipment.warrantyEndDate || '',
          notes: equipment.notes || '',
        })
      } catch (err) {
        setError(getErrorMessage(err))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, isEdit])

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value })
    setFieldErrors({ ...fieldErrors, [e.target.name]: undefined })
  }

  function validate() {
    const errors: Record<string, string> = {}
    if (!form.brand.trim()) errors.brand = 'Marca este obligatorie.'
    if (!form.model.trim()) errors.model = 'Modelul este obligatoriu.'
    if (!form.serialNumber.trim()) errors.serialNumber = 'Seria este obligatorie.'
    if (!form.purchaseDate) errors.purchaseDate = 'Data achiziției este obligatorie.'
    if (form.warrantyEndDate && form.purchaseDate && form.warrantyEndDate < form.purchaseDate) {
      errors.warrantyEndDate = 'Garanția nu poate expira înainte de data achiziției.'
    }
    return errors
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    const data: EquipmentRequest = {
      ...form,
      brand: form.brand.trim(),
      model: form.model.trim(),
      serialNumber: form.serialNumber.trim(),
      warrantyEndDate: form.warrantyEndDate || null,
      notes: form.notes.trim() || null,
    }

    setSaving(true)
    setError('')
    try {
      const saved = isEdit ? await updateEquipment(id!, data) : await createEquipment(data)
      navigate(`/equipment/${saved.id}`, {
        state: { message: isEdit ? 'Modificările au fost salvate.' : 'Echipamentul a fost adăugat în inventar.' },
      })
    } catch (err) {
      const message = getErrorMessage(err)
      if (getErrorStatus(err) === 409 && message.includes('seria')) {
        setFieldErrors({ serialNumber: message })
      } else {
        setFieldErrors(getFieldErrors(err))
        setError(message)
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loading />

  return (
    <div className="narrow">
      <Link to={isEdit ? `/equipment/${id}` : '/inventory'} className="back">
        ← {isEdit ? 'Înapoi la echipament' : 'Inventar'}
      </Link>
      <div className="page-header">
        <h1>{isEdit ? 'Editează echipament' : 'Adaugă echipament'}</h1>
      </div>

      <form className="card form" onSubmit={handleSubmit} noValidate>
        <Field label="Tip *" error={fieldErrors.type}>
          <select name="type" value={form.type} onChange={handleChange}>
            {Object.entries(EQUIPMENT_TYPE).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </Field>
        <div className="form-row">
          <Field label="Marcă *" error={fieldErrors.brand}>
            <input name="brand" value={form.brand} onChange={handleChange} placeholder="ex. Dell" />
          </Field>
          <Field label="Model *" error={fieldErrors.model}>
            <input name="model" value={form.model} onChange={handleChange} placeholder="ex. Latitude 5540" />
          </Field>
        </div>
        <Field label="Serie *" error={fieldErrors.serialNumber}>
          <input name="serialNumber" className="mono" value={form.serialNumber} onChange={handleChange} placeholder="ex. SN-DELL-001" />
        </Field>
        <div className="form-row">
          <Field label="Data achiziției *" error={fieldErrors.purchaseDate}>
            <input type="date" name="purchaseDate" value={form.purchaseDate} onChange={handleChange} />
          </Field>
          <Field label="Garanție până la" error={fieldErrors.warrantyEndDate}>
            <input type="date" name="warrantyEndDate" value={form.warrantyEndDate} onChange={handleChange} />
          </Field>
        </div>
        <Field label="Observații" error={fieldErrors.notes}>
          <textarea name="notes" rows={3} value={form.notes} onChange={handleChange} />
        </Field>

        <Alert>{error}</Alert>

        <div className="form-actions">
          <Link to={isEdit ? `/equipment/${id}` : '/inventory'} className="btn btn-ghost">
            Anulează
          </Link>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Se salvează...' : 'Salvează'}
          </button>
        </div>
      </form>
    </div>
  )
}

interface FieldProps {
  label: string
  error?: string
  children: ReactNode
}

function Field({ label, error, children }: FieldProps) {
  return (
    <label className={error ? 'field field-error' : 'field'}>
      <span>{label}</span>
      {children}
      {error && <small className="error-text">⚠ {error}</small>}
    </label>
  )
}
