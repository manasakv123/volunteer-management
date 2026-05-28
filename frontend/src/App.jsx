import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { authService } from './services/authService'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import OrganizerDashboard from './pages/OrganizerDashboard'
import BrowseEvents from './pages/BrowseEvents'
import EventDetails from './pages/EventDetails'
import MyParticipations from './pages/MyParticipations'
import Notifications from './pages/Notifications'
import CreateEvent from './pages/CreateEvent'
import EditEvent from './pages/EditEvent'
import Profile from './pages/Profile'
import ParticipationReport from './pages/ParticipationReport'
import AdminPanel from './pages/AdminPanel'

function PrivateRoute({ children }) {
  return authService.isAuthenticated() ? children : <Navigate to="/login" />
}

function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">{children}</main>
    </div>
  )
}

// Redirect organizers to their own dashboard
function DashboardRoute() {
  const user = authService.getUser()
  if (user?.role === 'ORGANIZER' || user?.role === 'ADMIN') {
    return <OrganizerDashboard />
  }
  return <Dashboard />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<PrivateRoute><AppLayout><DashboardRoute /></AppLayout></PrivateRoute>} />
      <Route path="/events" element={<PrivateRoute><AppLayout><BrowseEvents /></AppLayout></PrivateRoute>} />
      <Route path="/events/:id" element={<PrivateRoute><AppLayout><EventDetails /></AppLayout></PrivateRoute>} />
      <Route path="/events/:id/edit" element={<PrivateRoute><AppLayout><EditEvent /></AppLayout></PrivateRoute>} />
      <Route path="/events/:id/report" element={<PrivateRoute><AppLayout><ParticipationReport /></AppLayout></PrivateRoute>} />
      <Route path="/my-participations" element={<PrivateRoute><AppLayout><MyParticipations /></AppLayout></PrivateRoute>} />
      <Route path="/notifications" element={<PrivateRoute><AppLayout><Notifications /></AppLayout></PrivateRoute>} />
      <Route path="/create-event" element={<PrivateRoute><AppLayout><CreateEvent /></AppLayout></PrivateRoute>} />
      <Route path="/profile" element={<PrivateRoute><AppLayout><Profile /></AppLayout></PrivateRoute>} />
      <Route path="/admin" element={<PrivateRoute><AppLayout><AdminPanel /></AppLayout></PrivateRoute>} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}
