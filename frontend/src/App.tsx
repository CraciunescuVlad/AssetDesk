import { Route, Routes } from 'react-router-dom'
import ProtectedRoute from './auth/ProtectedRoute'
import Layout from './components/Layout'
import AlertsPage from './pages/AlertsPage'
import AssignmentsPage from './pages/AssignmentsPage'
import DashboardPage from './pages/DashboardPage'
import EquipmentDetailPage from './pages/EquipmentDetailPage'
import EquipmentFormPage from './pages/EquipmentFormPage'
import InventoryPage from './pages/InventoryPage'
import LoginPage from './pages/LoginPage'
import MyEquipmentPage from './pages/MyEquipmentPage'
import NotFoundPage from './pages/NotFoundPage'
import UsersPage from './pages/UsersPage'
import type { Role } from './types'

const STAFF: Role[] = ['IT_STAFF']
const STAFF_AND_MANAGER: Role[] = ['IT_STAFF', 'MANAGER']

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route path="/my-equipment" element={<ProtectedRoute roles={['EMPLOYEE']}><MyEquipmentPage /></ProtectedRoute>} />
        <Route path="/inventory" element={<ProtectedRoute roles={STAFF_AND_MANAGER}><InventoryPage /></ProtectedRoute>} />
        <Route path="/equipment/new" element={<ProtectedRoute roles={STAFF}><EquipmentFormPage /></ProtectedRoute>} />
        <Route path="/equipment/:id" element={<ProtectedRoute roles={STAFF_AND_MANAGER}><EquipmentDetailPage /></ProtectedRoute>} />
        <Route path="/equipment/:id/edit" element={<ProtectedRoute roles={STAFF}><EquipmentFormPage /></ProtectedRoute>} />
        <Route path="/assignments" element={<ProtectedRoute roles={STAFF_AND_MANAGER}><AssignmentsPage /></ProtectedRoute>} />
        <Route path="/alerts" element={<ProtectedRoute roles={STAFF_AND_MANAGER}><AlertsPage /></ProtectedRoute>} />
        <Route path="/users" element={<ProtectedRoute roles={STAFF}><UsersPage /></ProtectedRoute>} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
