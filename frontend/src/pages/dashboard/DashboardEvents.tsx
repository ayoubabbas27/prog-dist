import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import { deleteEvent, listEvents, type EventRecord } from '../../hooks/events'

const statusColor: Record<string, string> = {
  upcoming: '#7546ff', ongoing: '#3b82f6', past: '#888', cancelled: '#ef4444',
}
const statusLabel: Record<string, string> = {
  upcoming: 'À venir', ongoing: 'En cours', past: 'Passé', cancelled: 'Annulé',
}

function EventRow({ event, onDelete, isAdmin }: { event: EventRecord; onDelete: (id: number) => void; isAdmin: boolean }) {
  const fillPct = Math.round((event.registeredCount / event.capacity) * 100)
  return (
    <tr>
      <td>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img src={event.image} alt={event.title} className="table-img" />
          <div>
            <div className="table-title">{event.title}</div>
            <div className="table-sub">{event.category}</div>
          </div>
        </div>
      </td>
      <td><span className="table-text">{event.date}</span></td>
      <td><span className="table-text">{event.location}</span></td>
      <td>
        <div className="table-fill">
          <div className="table-fill__bar">
            <div
              className="table-fill__inner"
              style={{ width: `${fillPct}%`, background: fillPct > 90 ? '#ef4444' : '#7546ff' }}
            />
          </div>
          <span className="table-fill__pct">{fillPct}%</span>
        </div>
        <div className="table-sub">{event.registeredCount}/{event.capacity}</div>
      </td>
      <td>
        <span
          className="dash-badge"
          style={{ background: statusColor[event.status] + '20', color: statusColor[event.status] }}
        >
          {statusLabel[event.status]}
        </span>
      </td>
      <td><span className="table-price">{Number(event.price)}€</span></td>
      <td>
        <div className="table-actions">
          <Link
            to={`/events/${event.id}`}
            className="table-action-btn view"
            title="Voir"
          >
            <i className="bi bi-eye" />
          </Link>
          {isAdmin && (
            <>
              <Link
                to={`/dashboard/events/${event.id}/edit`}
                className="table-action-btn edit"
                title="Modifier"
              >
                <i className="bi bi-pencil" />
              </Link>
              <button
                className="table-action-btn delete"
                title="Supprimer"
                onClick={() => onDelete(event.id)}
              >
                <i className="bi bi-trash" />
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  )
}

export default function DashboardEvents() {
  const { isAdmin } = useAuth()
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const [events, setEvents] = useState<EventRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    listEvents()
      .then((data) => {
        if (!cancelled) setEvents(data)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const filtered = useMemo(() => events.filter((e) => {
    const matchSearch = e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.location.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'all' || e.status === filterStatus
    return matchSearch && matchStatus
  }), [events, search, filterStatus])

  const handleDelete = (id: number) => setConfirmDelete(id)
  const confirmDel = async () => {
    if (!confirmDelete) return
    await deleteEvent(confirmDelete)
    setEvents((prev) => prev.filter((event) => event.id !== confirmDelete))
    setConfirmDelete(null)
  }

  return (
    <DashboardLayout>
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Événements</h1>
          <p className="dash-page-sub">{events.length} événements enregistrés</p>
        </div>
        {isAdmin && (
          <Link to="/dashboard/events/new" className="primary__btn" style={{ fontSize: '14px', padding: '10px 20px' }}>
            <i className="bi bi-plus-lg" /> Ajouter
          </Link>
        )}
      </div>

      <div className="dash-card">
        {loading && <div className="dash-alert" style={{ marginBottom: '16px' }}>Loading events...</div>}
        
        <div className="dash-table-filters">
          <div className="dash-search">
            <i className="bi bi-search" />
            <input
              type="text"
              placeholder="Rechercher un événement..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="dash-filter-tabs">
            {['all', 'upcoming', 'ongoing', 'past', 'cancelled'].map((s) => (
              <button
                key={s}
                className={`filter-btn ${filterStatus === s ? 'active' : ''}`}
                onClick={() => setFilterStatus(s)}
                style={{ padding: '8px 16px', fontSize: '13px' }}
              >
                {s === 'all' ? 'Tous' : statusLabel[s]}
              </button>
            ))}
          </div>
        </div>

        
        <div className="dash-table-wrap">
          <table className="dash-table">
            <thead>
              <tr>
                <th>Événement</th>
                <th>Date</th>
                <th>Lieu</th>
                <th>Remplissage</th>
                <th>Statut</th>
                <th>Prix</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map((event) => (
                  <EventRow
                    key={event.id}
                    event={event}
                    onDelete={handleDelete}
                    isAdmin={isAdmin}
                  />
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="table-empty">
                    <i className="bi bi-calendar-x" />
                    <p>Aucun événement trouvé</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      
      {confirmDelete && (
        <div className="dash-modal-overlay">
          <div className="dash-modal">
            <div className="dash-modal__icon danger">
              <i className="bi bi-exclamation-triangle" />
            </div>
            <h3>Supprimer l'événement ?</h3>
            <p>Cette action est irréversible. Toutes les inscriptions associées seront également supprimées.</p>
            <div className="dash-modal__actions">
              <button className="outline__btn" onClick={() => setConfirmDelete(null)}>Annuler</button>
              <button className="primary__btn" style={{ background: '#ef4444' }} onClick={confirmDel}>
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
