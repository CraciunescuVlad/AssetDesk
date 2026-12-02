import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Alert } from '../components/Feedback'
import { getErrorMessage, getErrorStatus } from '../utils/errors'

const DEMO_ACCOUNTS = [
  { email: 'it@assetdesk.ro', label: 'Responsabil IT' },
  { email: 'manager@assetdesk.ro', label: 'Manager' },
  { email: 'angajat@assetdesk.ro', label: 'Angajat' },
]

export default function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Completează email-ul și parola.')
      return
    }
    setLoading(true)
    setError('')
    try {
      await login(email, password)
      navigate('/')
    } catch (err) {
      if (getErrorStatus(err) === 401) {
        setError('Email sau parolă greșită. Verifică datele și încearcă din nou.')
      } else {
        setError(getErrorMessage(err))
      }
    } finally {
      setLoading(false)
    }
  }

  function fillDemo(demoEmail: string) {
    setEmail(demoEmail)
    setPassword('parola123')
    setError('')
  }

  return (
    <div className="login-page">
      <div className="login-side">
        <div className="login-side-inner">
          <div className="brand brand-light">
            <span className="brand-mark">AD</span>
            AssetDesk
          </div>
          <h1>Știi mereu unde e fiecare echipament.</h1>
          <p>
            Registru cu serii unice, atribuire cu confirmare digitală, istoric complet și alerte de
            garanție, într-un singur loc.
          </p>
        </div>
      </div>
      <div className="login-main">
        <form className="login-card" onSubmit={handleSubmit}>
          <h2>Intră în cont</h2>
          <p className="muted">Folosește contul primit de la responsabilul IT.</p>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nume@firma.ro"
              autoFocus
            />
          </label>
          <label className="field">
            <span>Parolă</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <Alert>{error}</Alert>
          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
            {loading ? 'Se verifică...' : 'Intră în cont'}
          </button>
          <div className="demo-box">
            <span className="muted small">Conturi demo (parola123):</span>
            <div className="demo-buttons">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  type="button"
                  key={account.email}
                  className="chip"
                  onClick={() => fillDemo(account.email)}
                >
                  {account.label}
                </button>
              ))}
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
