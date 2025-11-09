import './App.css'
import { Routes, Route } from 'react-router'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import EquipmentPage from './pages/EquipmentPage'
import DashboardPage from './pages/DashboardPage'
import BorrowRequestsPage from './pages/BorrowRequestPage'
import ValidateUser from './components/ValidateUser'

function App() {

  return (
    <Routes>
      <Route path='login' element={<LoginPage />} />
      <Route path='signup' element={<SignupPage />} />
      <Route
        index
        element={
          <ValidateUser>
            <DashboardPage />
          </ValidateUser>
        }
      />
      <Route
        path='equipment'
        element={
          <ValidateUser>
            <EquipmentPage />
          </ValidateUser>
        }
      />
      <Route
        path='borrow'
        element={
          <ValidateUser>
            <BorrowRequestsPage />
          </ValidateUser>
        } />
    </Routes>
  )
}

export default App
