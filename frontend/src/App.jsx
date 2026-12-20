import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import RoleHome from './pages/Dashboard.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Settings from './pages/Settings.jsx'
import Notifications from './pages/Notifications.jsx'
import NotFound from './pages/NotFound.jsx'
import AdminHome from './pages/admin/AdminHome.jsx'
import AdminLogin from './pages/admin/AdminLogin.jsx'
import AdminSignUp from './pages/admin/AdminSignUp.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import AdminFoods from './pages/admin/AdminFoods.jsx'
import AdminUsers from './pages/admin/AdminUsers.jsx'
import UserDetail from './pages/admin/UserDetail.jsx'
import AdminNgos from './pages/admin/AdminNgos.jsx'
import AdminDonors from './pages/admin/AdminDonors.jsx'
import DonorDetail from './pages/admin/DonorDetail.jsx'
import AdminSettings from './pages/admin/AdminSettings.jsx'
import DonorLayout from './components/layout/DonorLayout.jsx'
import DonorHome from './pages/donor/DonorHome.jsx'
import DonorLogin from './pages/donor/DonorLogin.jsx'
import DonorSignUp from './pages/donor/DonorSignUp.jsx'
import DonorDashboard from './pages/donor/DonorDashboard.jsx'
import DonorAddFood from './pages/donor/DonorAddFood.jsx'
import DonorEditFood from './pages/donor/DonorEditFood.jsx'
import NgoHome from './pages/ngo/NgoHome.jsx'
import NgoLogin from './pages/ngo/NgoLogin.jsx'
import NgoSignUp from './pages/ngo/NgoSignUp.jsx'
import NgoDashboard from './pages/ngo/NgoDashboard.jsx'
import NgoAccepted from './pages/ngo/NgoAccepted.jsx'
import VolunteerHome from './pages/volunteer/VolunteerHome.jsx'
import VolunteerLogin from './pages/volunteer/VolunteerLogin.jsx'
import VolunteerSignUp from './pages/volunteer/VolunteerSignUp.jsx'
import VolunteerDashboard from './pages/volunteer/VolunteerDashboard.jsx'
import VolunteerPickups from './pages/volunteer/VolunteerPickups.jsx'
import VolunteerAssignments from './pages/volunteer/VolunteerAssignments.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<Layout />}>
          <Route path="/" element={<RoleHome />} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />

          {/* Admin panel */}
          <Route
            path="/admin/dashboard"
            element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>}
          />
          <Route
            path="/admin/foods"
            element={<ProtectedRoute roles={['admin']}><AdminFoods /></ProtectedRoute>}
          />
          <Route
            path="/admin/users"
            element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>}
          />
          <Route
            path="/admin/users/:id"
            element={<ProtectedRoute roles={['admin']}><UserDetail /></ProtectedRoute>}
          />
          <Route
            path="/admin/ngos"
            element={<ProtectedRoute roles={['admin']}><AdminNgos /></ProtectedRoute>}
          />
          <Route
            path="/admin/donors"
            element={<ProtectedRoute roles={['admin']}><AdminDonors /></ProtectedRoute>}
          />
          <Route
            path="/admin/donors/:id"
            element={<ProtectedRoute roles={['admin']}><DonorDetail /></ProtectedRoute>}
          />
          <Route
            path="/admin/settings"
            element={<ProtectedRoute roles={['admin']}><AdminSettings /></ProtectedRoute>}
          />

          {/* NGO panel */}
          <Route
            path="/ngo/dashboard"
            element={<ProtectedRoute roles={['ngo']}><NgoDashboard /></ProtectedRoute>}
          />
          <Route
            path="/ngo/accepted"
            element={<ProtectedRoute roles={['ngo']}><NgoAccepted /></ProtectedRoute>}
          />

          {/* Volunteer panel */}
          <Route
            path="/volunteer/dashboard"
            element={<ProtectedRoute roles={['volunteer']}><VolunteerDashboard /></ProtectedRoute>}
          />
          <Route
            path="/volunteer/pickups"
            element={<ProtectedRoute roles={['volunteer']}><VolunteerPickups /></ProtectedRoute>}
          />
          <Route
            path="/volunteer/assignments"
            element={<ProtectedRoute roles={['volunteer']}><VolunteerAssignments /></ProtectedRoute>}
          />
        </Route>

        {/* Public landing pages */}
        <Route path="/admin" element={<AdminHome />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/register" element={<AdminSignUp />} />
        <Route path="/ngo" element={<NgoHome />} />
        <Route path="/ngo/login" element={<NgoLogin />} />
        <Route path="/ngo/register" element={<NgoSignUp />} />
        <Route path="/volunteer" element={<VolunteerHome />} />
        <Route path="/volunteer/login" element={<VolunteerLogin />} />
        <Route path="/volunteer/register" element={<VolunteerSignUp />} />

        {/* Donor public pages */}
        <Route path="/donor" element={<DonorHome />} />
        <Route path="/donor/login" element={<DonorLogin />} />
        <Route path="/donor/register" element={<DonorSignUp />} />

        {/* Donor panel (horizontal nav, no sidebar) */}
        <Route element={<DonorLayout />}>
          <Route path="/donor/dashboard" element={<ProtectedRoute roles={['donor']}><DonorDashboard /></ProtectedRoute>} />
          <Route path="/donor/add" element={<ProtectedRoute roles={['donor']}><DonorAddFood /></ProtectedRoute>} />
          <Route path="/donor/edit/:id" element={<ProtectedRoute roles={['donor']}><DonorEditFood /></ProtectedRoute>} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}
