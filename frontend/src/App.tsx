import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import Header from './components/Header'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import ProtectedRoute from './components/ProtectedRoute'

import Home from './pages/Home'
import About from './pages/About'
import Events from './pages/Events'
import EventDetail from './pages/EventDetail'
import Contact from './pages/Contact'
import Login from './pages/Login'

import DashboardHome from './pages/dashboard/DashboardHome'
import DashboardEvents from './pages/dashboard/DashboardEvents'
import EventForm from './pages/dashboard/EventForm'
import DashboardParticipants from './pages/dashboard/DashboardParticipants'
import DashboardRegistrations from './pages/dashboard/DashboardRegistrations'
import { useAuth } from './context/AuthContext'

function ScrollReset() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const isDashboard = pathname.startsWith('/dashboard')
  const isLogin = pathname === '/login'
  const showLayout = !isDashboard && !isLogin

  return (
    <>
      <ScrollReset />
      {showLayout && <Header />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:id" element={<EventDetail />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={(
            <ProtectedRoute>
              {user?.role === 'admin' ? <DashboardHome /> : <Navigate to="/dashboard/events" replace />}
            </ProtectedRoute>
          )}
        />
        <Route path="/dashboard/events" element={<ProtectedRoute><DashboardEvents /></ProtectedRoute>} />
        <Route path="/dashboard/events/new" element={<ProtectedRoute adminOnly><EventForm /></ProtectedRoute>} />
        <Route path="/dashboard/events/:id/edit" element={<ProtectedRoute adminOnly><EventForm /></ProtectedRoute>} />
        <Route path="/dashboard/participants" element={<ProtectedRoute adminOnly><DashboardParticipants /></ProtectedRoute>} />
        <Route path="/dashboard/registrations" element={<ProtectedRoute><DashboardRegistrations /></ProtectedRoute>} />
      </Routes>
      {showLayout && <Footer />}
      {showLayout && <ScrollToTop />}
    </>
  )
}
