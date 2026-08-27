import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import { AuthProvider } from './admin/context/AuthContext'
import ProtectedRoute from './admin/components/ProtectedRoute'
import AdminLayout from './admin/components/AdminLayout'
import LoginPage from './admin/pages/LoginPage'
import TodaysBookingsPage from './admin/pages/TodaysBookingsPage'
import AddBookingPage from './admin/pages/AddBookingPage'
import AllBookingsPage from './admin/pages/AllBookingsPage'
import PatientsPage from './admin/pages/PatientsPage'
import PatientProfilePage from './admin/pages/PatientProfilePage'

import { PendingCountProvider } from './admin/context/PendingCountContext'

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Patient-facing site */}
        <Route path="/" element={<HomePage />} />

        {/* Admin auth — public, no layout */}
        <Route path="/admin/login" element={<LoginPage />} />

        {/* Admin dashboard — protected */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/admin"
            element={
              <PendingCountProvider>
                <AdminLayout />
              </PendingCountProvider>
            }
          >
            <Route index element={<TodaysBookingsPage />} />
            <Route path="add" element={<AddBookingPage />} />
            <Route path="all" element={<AllBookingsPage />} />
            <Route path="patients" element={<PatientsPage />} />
            <Route path="patients/:id" element={<PatientProfilePage />} />
          </Route>
        </Route>
      </Routes>
    </AuthProvider>
  )
}

export default App
