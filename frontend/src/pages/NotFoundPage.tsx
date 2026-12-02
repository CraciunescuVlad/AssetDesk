import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState'

export default function NotFoundPage() {
  return (
    <div className="card">
      <EmptyState title="Pagina nu există." text="Poate ai urmat un link greșit.">
        <Link to="/" className="btn btn-primary">Înapoi la dashboard</Link>
      </EmptyState>
    </div>
  )
}
