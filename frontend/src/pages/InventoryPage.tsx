import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { getEquipment } from '../api/equipment'
import { useCurrentUser } from '../auth/AuthContext'
import EmptyState from '../components/EmptyState'
import { Alert, Loading } from '../components/Feedback'
import { StatusBadge } from '../components/StatusBadge'
import type { Equipment } from '../types'
import { getErrorMessage } from '../utils/errors'
import { ASSIGNMENT_STATUS, EQUIPMENT_STATUS, EQUIPMENT_TYPE } from '../utils/labels'

const PAGE_SIZE = 10

export default function InventoryPage() {
  const user = useCurrentUser()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [searchText, setSearchText] = useState(searchParams.get('search') || '')

  const status = searchParams.get('status') || ''
  const type = searchParams.get('type') || ''
  const search = searchParams.get('search') || ''

  useEffect(() => {
    async function load() {
      setLoading(true)
      setError('')
      try {
        setEquipment(await getEquipment({ status, type, search }))
        setPage(1)
      } catch (err) {
        setError(getErrorMessage(err))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [status, type, search])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchText.trim() !== search) {
        updateFilter('search', searchText.trim())
      }
    }, 350)
    return () => clearTimeout(timer)
  }, [searchText])

  function updateFilter(name: string, value: string) {
    const params = new URLSearchParams(searchParams)
    if (value) {
      params.set(name, value)
    } else {
      params.delete(name)
    }
    setSearchParams(params)
  }

  function clearFilters() {
    setSearchText('')
    setSearchParams({})
  }

  const totalPages = Math.max(1, Math.ceil(equipment.length / PAGE_SIZE))
  const visible = equipment.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFilters = status || type || search

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Inventar echipamente</h1>
          <p className="muted">{equipment.length} echipamente{hasFilters ? ' găsite' : ' în evidență'}</p>
        </div>
        {user.role === 'IT_STAFF' && (
          <Link to="/equipment/new" className="btn btn-primary">
            + Adaugă echipament
          </Link>
        )}
      </div>

      <div className="filters card">
        <input
          className="search"
          type="search"
          placeholder="Caută după serie, marcă, model..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <label className="filter">
          <span>Stare</span>
          <select value={status} onChange={(e) => updateFilter('status', e.target.value)}>
            <option value="">toate</option>
            {Object.entries(EQUIPMENT_STATUS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label className="filter">
          <span>Tip</span>
          <select value={type} onChange={(e) => updateFilter('type', e.target.value)}>
            <option value="">toate</option>
            {Object.entries(EQUIPMENT_TYPE).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        {hasFilters && (
          <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
            Șterge filtrele
          </button>
        )}
      </div>

      <Alert>{error}</Alert>

      {loading ? (
        <Loading />
      ) : equipment.length === 0 ? (
        <div className="card">
          <EmptyState
            title={hasFilters ? 'Niciun echipament nu corespunde filtrelor.' : 'Inventarul este gol.'}
            text={hasFilters ? 'Încearcă alți termeni de căutare sau șterge filtrele.' : 'Adaugă primul echipament ca să începi evidența.'}
          />
        </div>
      ) : (
        <div className="card table-card">
          <table className="table">
            <thead>
              <tr>
                <th>Tip</th>
                <th>Marcă / Model</th>
                <th>Serie</th>
                <th>Stare</th>
                <th>La cine e</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <tr
                  key={item.id}
                  className={item.status === 'RETIRED' ? 'row-click row-retired' : 'row-click'}
                  onClick={() => navigate(`/equipment/${item.id}`)}
                >
                  <td>{EQUIPMENT_TYPE[item.type]}</td>
                  <td className="strong">{item.brand} {item.model}</td>
                  <td className="mono">{item.serialNumber}</td>
                  <td><StatusBadge status={item.status} /></td>
                  <td>
                    {item.assignedToName ? (
                      <span>
                        {item.assignedToName}
                        {item.activeAssignmentStatus === 'PENDING' && (
                          <span className="muted small"> ({ASSIGNMENT_STATUS.PENDING.toLowerCase()})</span>
                        )}
                      </span>
                    ) : (
                      <span className="muted">neatribuit</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {totalPages > 1 && (
            <div className="pagination">
              <span className="muted small">pagina {page} din {totalPages}</span>
              <button className="btn btn-ghost btn-sm" disabled={page === 1} onClick={() => setPage(page - 1)}>
                ← înapoi
              </button>
              <button className="btn btn-ghost btn-sm" disabled={page === totalPages} onClick={() => setPage(page + 1)}>
                înainte →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
