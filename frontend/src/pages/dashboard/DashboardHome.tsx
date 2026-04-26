import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import { getDashboardStats, type DashboardStats } from '../../hooks/dashboard'
import { listEvents, type EventRecord } from '../../hooks/events'
import { listParticipants, type ParticipantRecord } from '../../hooks/participants'
import { listRegistrations, type RegistrationRecord } from '../../hooks/registrations'

function StatCard({
  icon, label, value, sub, color, trend,
}: {
  icon: string; label: string; value: string | number; sub?: string; color: string; trend?: string
}) {
  return (
    <div className="dash-stat">
      <div className="dash-stat__icon" style={{ background: color + '18', color }}>
        <i className={`bi ${icon}`} />
      </div>
      <div className="dash-stat__body">
        <div className="dash-stat__value">{value}</div>
        <div className="dash-stat__label">{label}</div>
        {sub && <div className="dash-stat__sub">{sub}</div>}
      </div>
      {trend && (
        <div className={`dash-stat__trend ${trend.startsWith('+') ? 'up' : 'down'}`}>
          <i className={`bi bi-arrow-${trend.startsWith('+') ? 'up' : 'down'}-short`} />
          {trend}
        </div>
      )}
    </div>
  )
}

function MiniBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.round((value / max) * 100)
  return (
    <div className="mini-bar">
      <div className="mini-bar__fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  )
}

export default function DashboardHome() {
  const { user, isAdmin } = useAuth()
  const [events, setEvents] = useState<EventRecord[]>([])
  const [participants, setParticipants] = useState<ParticipantRecord[]>([])
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([])
  const [dashboard, setDashboard] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    Promise.all([
      listEvents(),
      listParticipants(),
      listRegistrations(),
      getDashboardStats(),
    ])
      .then(([eventsData, participantsData, registrationsData, dashboardData]) => {
        if (cancelled) return
        setEvents(eventsData)
        setParticipants(participantsData)
        setRegistrations(registrationsData)
        setDashboard(dashboardData)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const stats = useMemo(() => {
    const totalRevenue = registrations
      .filter((r) => r.status === 'confirmed')
      .reduce((sum, r) => {
        const ev = events.find((e) => e.id === r.eventId)
        return sum + (ev ? Number(ev.price) : 0)
      }, 0)
    const confirmed = registrations.filter((r) => r.status === 'confirmed').length
    const upcoming = events.filter((e) => e.status === 'upcoming').length
    return {
      totalRevenue,
      confirmed,
      upcoming,
      totalEvents: dashboard?.totalEvents ?? events.length,
      totalParticipants: dashboard?.totalParticipants ?? participants.length,
      totalRegistrations: dashboard?.totalRegistrations ?? registrations.length,
    }
  }, [events, registrations])

  const topEvents = useMemo(() => {
    return [...events]
      .filter((e) => e.status === 'upcoming')
      .sort((a, b) => b.registeredCount - a.registeredCount)
      .slice(0, 4)
  }, [events])

  const recentRegs = useMemo(() => {
    return [...registrations]
      .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt))
      .slice(0, 5)
  }, [registrations])

  const statusColor: Record<string, string> = {
    confirmed: '#22c55e',
    waitlisted: '#f59e0b',
    cancelled: '#ef4444',
  }
  const statusLabel: Record<string, string> = {
    confirmed: 'Confirmé',
    waitlisted: "Liste d'attente",
    cancelled: 'Annulé',
  }

  return (
    <DashboardLayout>
      
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Tableau de bord</h1>
          <p className="dash-page-sub">
            Bienvenue, {user?.name} —{' '}
            {isAdmin ? 'accès complet administrateur' : 'accès en lecture seule'}
          </p>
        </div>
        {isAdmin && (
          <div style={{ display: 'flex', gap: '12px' }}>
            <Link to="/dashboard/events/new" className="primary__btn" style={{ fontSize: '14px', padding: '10px 20px' }}>
              <i className="bi bi-plus-lg" /> Nouvel Événement
            </Link>
          </div>
        )}
      </div>

      {loading && (
        <div className="dash-alert" style={{ marginBottom: '24px' }}>
          <i className="bi bi-arrow-clockwise spin" /> Loading dashboard data...
        </div>
      )}

      
      <div className="dash-stats-grid">
        <StatCard icon="bi-calendar-event" label="Événements à venir" value={stats.upcoming} sub={`${events.length} au total`} color="#7546ff" trend="+2" />
        <StatCard icon="bi-people" label="Participants" value={participants.length} sub="inscrits sur la plateforme" color="#3b82f6" trend="+3" />
        <StatCard icon="bi-ticket-perforated" label="Inscriptions" value={registrations.length} sub={`${stats.confirmed} confirmées`} color="#22c55e" trend="+5" />
        <StatCard icon="bi-currency-euro" label="Revenus estimés" value={`${stats.totalRevenue.toLocaleString()} €`} sub="inscriptions confirmées" color="#f59e0b" trend="+12%" />
      </div>

      
      <div className="dash-grid-2col">
        
        <div className="dash-card">
          <div className="dash-card__header">
            <h3 className="dash-card__title">Événements à venir</h3>
            <Link to="/dashboard/events" className="dash-card__link">Voir tout</Link>
          </div>
          <div className="dash-event-list">
            {topEvents.map((ev) => {
              const fillPct = Math.round((ev.registeredCount / ev.capacity) * 100)
              return (
                <div className="dash-event-item" key={ev.id}>
                  <img src={ev.image} alt={ev.title} className="dash-event-item__img" />
                  <div className="dash-event-item__body">
                    <div className="dash-event-item__title">{ev.title}</div>
                    <div className="dash-event-item__meta">
                      <span><i className="bi bi-calendar3" /> {ev.date}</span>
                      <span><i className="bi bi-geo-alt" /> {ev.location.split(',')[0]}</span>
                    </div>
                    <div className="dash-event-item__progress">
                      <MiniBar value={ev.registeredCount} max={ev.capacity} color="#7546ff" />
                      <span className="dash-event-item__fill">{fillPct}% rempli</span>
                    </div>
                  </div>
                  <div className="dash-event-item__price">{Number(ev.price)}€</div>
                </div>
              )
            })}
          </div>
        </div>

        
        <div className="dash-card">
          <div className="dash-card__header">
            <h3 className="dash-card__title">Inscriptions récentes</h3>
            <Link to="/dashboard/registrations" className="dash-card__link">Voir tout</Link>
          </div>
          <div className="dash-reg-list">
            {recentRegs.map((reg) => {
              const participant = participants.find((p) => p.id === reg.participantId) ?? reg.participant
              const event = events.find((e) => e.id === reg.eventId)
              return (
                <div className="dash-reg-item" key={reg.id}>
                  <div
                    className="dash-reg-item__avatar"
                    style={{ background: '#7546ff20', color: '#7546ff' }}
                  >
                    {participant?.firstName?.[0]}{participant?.lastName?.[0]}
                  </div>
                  <div className="dash-reg-item__body">
                    <div className="dash-reg-item__name">
                      {participant?.firstName} {participant?.lastName}
                    </div>
                    <div className="dash-reg-item__event">{event?.title ?? reg.eventTitle}</div>
                  </div>
                  <div>
                    <span
                      className="dash-badge"
                      style={{ background: statusColor[reg.status] + '20', color: statusColor[reg.status] }}
                    >
                      {statusLabel[reg.status]}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      
      <div className="dash-card" style={{ marginTop: '24px' }}>
        <div className="dash-card__header">
          <h3 className="dash-card__title">Répartition par catégorie</h3>
        </div>
        <div className="dash-category-grid">
          {['Technology', 'Design', 'Development', 'Business', 'Marketing'].map((cat) => {
            const count = events.filter((e) => e.category === cat).length
            const totalRegs = registrations.filter((r) => {
              const ev = events.find((e) => e.id === r.eventId)
              return ev?.category === cat
            }).length
            const colors: Record<string, string> = {
              Technology: '#7546ff', Design: '#3b82f6', Development: '#22c55e',
              Business: '#f59e0b', Marketing: '#ef4444',
            }
            return (
              <div className="dash-cat-item" key={cat}>
                <div className="dash-cat-item__icon" style={{ background: colors[cat] + '18', color: colors[cat] }}>
                  <i className="bi bi-tag" />
                </div>
                <div>
                  <div className="dash-cat-item__name">{cat}</div>
                  <div className="dash-cat-item__sub">{count} événement{count > 1 ? 's' : ''} · {totalRegs} inscription{totalRegs > 1 ? 's' : ''}</div>
                </div>
                <MiniBar value={count} max={events.length} color={colors[cat]} />
              </div>
            )
          })}
        </div>
      </div>
    </DashboardLayout>
  )
}
