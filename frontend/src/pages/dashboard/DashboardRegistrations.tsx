import { useEffect, useState, type FormEvent } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import { createRegistration, deleteRegistration, listRegistrations, updateRegistration, type RegistrationPayload, type RegistrationRecord } from '../../hooks/registrations'
import { listParticipants, type ParticipantRecord } from '../../hooks/participants'
import { listEvents, type EventRecord } from '../../hooks/events'

const statusColor: Record<string, string> = {
  confirmed: '#22c55e', waitlisted: '#f59e0b', cancelled: '#ef4444',
}
const statusLabel: Record<string, string> = {
  confirmed: 'Confirmé', waitlisted: "Liste d'attente", cancelled: 'Annulé',
}

function RegistrationModal({
  initial, onSave, onClose, participants, events,
}: {
  initial?: RegistrationRecord
  onSave: (r: RegistrationPayload & { notes?: string }) => void
  onClose: () => void
  participants: ParticipantRecord[]
  events: EventRecord[]
}) {
  const [form, setForm] = useState<RegistrationPayload>(
    initial
      ? {
          participantId: initial.participantId,
          eventId: initial.eventId,
          status: initial.status,
          ticketType: initial.ticketType,
          notes: initial.notes,
        }
      : { participantId: participants[0]?.id ?? 1, eventId: events[0]?.id ?? 1, status: 'confirmed', ticketType: 'standard', notes: '' }
  )
  const [notes, setNotes] = useState(initial?.notes ?? '')

  return (
    <div className="dash-modal-overlay">
      <div className="dash-modal" style={{ maxWidth: '500px', width: '95%' }}>
        <div className="dash-modal__header">
          <h3>{initial ? 'Modifier l\'inscription' : 'Nouvelle inscription'}</h3>
          <button className="dash-modal__close" onClick={onClose}><i className="bi bi-x-lg" /></button>
        </div>
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); onSave({ ...form, notes }) }}>
          <div className="form-group">
            <label>Participant *</label>
            <select
              value={form.participantId}
              onChange={(e) => setForm((p) => ({ ...p, participantId: Number(e.target.value) }))}
              required
            >
              {participants.map((p) => (
                <option key={p.id} value={p.id}>{p.firstName} {p.lastName} — {p.email}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Événement *</label>
            <select
              value={form.eventId}
              onChange={(e) => setForm((p) => ({ ...p, eventId: Number(e.target.value) }))}
              required
            >
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>{ev.title}</option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Statut *</label>
              <select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as RegistrationPayload['status'] }))} required>
                <option value="confirmed">Confirmé</option>
                <option value="waitlisted">Liste d'attente</option>
                <option value="cancelled">Annulé</option>
              </select>
            </div>
            <div className="form-group">
              <label>Type de billet *</label>
              <select value={form.ticketType} onChange={(e) => setForm((p) => ({ ...p, ticketType: e.target.value as RegistrationPayload['ticketType'] }))} required>
                <option value="standard">Standard</option>
                <option value="vip">VIP</option>
                <option value="online">En ligne</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} placeholder="Notes internes" />
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', paddingTop: '8px' }}>
            <button type="button" className="outline__btn" onClick={onClose}>Annuler</button>
            <button type="submit" className="primary__btn">
              <i className={`bi ${initial ? 'bi-check-lg' : 'bi-plus-lg'}`} />
              {initial ? 'Enregistrer' : 'Inscrire'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function DashboardRegistrations() {
  const { isAdmin } = useAuth()
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<RegistrationRecord | undefined>()
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([])
  const [participants, setParticipants] = useState<ParticipantRecord[]>([])
  const [events, setEvents] = useState<EventRecord[]>([])

  useEffect(() => {
    let cancelled = false

    const loaders = isAdmin
      ? Promise.all([listRegistrations(), listParticipants(), listEvents()])
      : Promise.all([listRegistrations(), Promise.resolve([] as ParticipantRecord[]), listEvents()])

    loaders.then(([registrationsData, participantsData, eventsData]) => {
      if (cancelled) return
      setRegistrations(registrationsData)
      setParticipants(participantsData)
      setEvents(eventsData)
    })

    return () => {
      cancelled = true
    }
  }, [isAdmin])

  const filtered = registrations.filter((r) => {
    const participant = participants.find((item) => item.id === r.participantId) ?? r.participant
    const event = events.find((item) => item.id === r.eventId)
    const matchSearch = `${participant?.firstName ?? ''} ${participant?.lastName ?? ''} ${participant?.email ?? ''} ${event?.title ?? r.eventTitle}`.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'all' || r.status === filterStatus
    return matchSearch && matchStatus
  })

  const isDuplicate = (participantId: number, eventId: number, excludeId?: number) =>
    registrations.some((r) => r.participantId === participantId && r.eventId === eventId && r.id !== excludeId)

  const handleSave = async (data: RegistrationPayload & { notes?: string }) => {
    if (!data.participantId) {
      alert('Participant requis')
      return
    }
    if (isDuplicate(data.participantId, data.eventId, editing?.id)) {
      alert('Ce participant est déjà inscrit à cet événement !')
      return
    }
    if (editing) {
      const updated = await updateRegistration(editing.id, data)
      setRegistrations((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
    } else {
      const created = await createRegistration(data)
      setRegistrations((prev) => [...prev, created])
    }
    setShowModal(false)
    setEditing(undefined)
  }

  const ticketBadgeColor: Record<string, string> = {
    standard: '#3b82f6', vip: '#7546ff', online: '#22c55e',
  }

  return (
    <DashboardLayout>
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Inscriptions</h1>
          <p className="dash-page-sub">{registrations.length} inscriptions au total</p>
        </div>
        {isAdmin && (
          <button
            className="primary__btn"
            style={{ fontSize: '14px', padding: '10px 20px' }}
            onClick={() => { setEditing(undefined); setShowModal(true) }}
          >
            <i className="bi bi-plus-lg" /> Inscrire
          </button>
        )}
      </div>

      
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
          {(['confirmed', 'waitlisted', 'cancelled'] as const).map((s) => {
          const count = registrations.filter((r) => r.status === s).length
          return (
            <div
              key={s}
              className="dash-badge"
              style={{ background: statusColor[s] + '15', color: statusColor[s], padding: '8px 16px', fontSize: '14px', fontWeight: 600 }}
            >
              {count} {statusLabel[s]}{count > 1 && s !== 'cancelled' ? 'e' : ''}{count > 1 ? 's' : ''}
            </div>
          )
        })}
      </div>

      <div className="dash-card">
        <div className="dash-table-filters">
          <div className="dash-search">
            <i className="bi bi-search" />
            <input
              type="text"
              placeholder="Rechercher une inscription..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="dash-filter-tabs">
            {['all', 'confirmed', 'waitlisted', 'cancelled'].map((s) => (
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
                <th>Participant</th>
                <th>Événement</th>
                <th>Type de billet</th>
                <th>Statut</th>
                <th>Date d'inscription</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map((reg) => {
                  const p = participants.find((item) => item.id === reg.participantId) ?? reg.participant
                  const ev = events.find((item) => item.id === reg.eventId)
                  return (
                    <tr key={reg.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div className="dash-reg-item__avatar" style={{ width: '36px', height: '36px', fontSize: '13px', flexShrink: 0 }}>
                            {p?.firstName?.[0]}{p?.lastName?.[0]}
                          </div>
                          <div>
                            <div className="table-title">{p?.firstName} {p?.lastName}</div>
                            <div className="table-sub">{p?.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="table-title">{ev?.title ?? reg.eventTitle}</div>
                        <div className="table-sub">{ev?.date ?? reg.eventDate}</div>
                      </td>
                      <td>
                        <span
                          className="dash-badge"
                          style={{ background: ticketBadgeColor[reg.ticketType] + '20', color: ticketBadgeColor[reg.ticketType], textTransform: 'capitalize' }}
                        >
                          {reg.ticketType}
                        </span>
                      </td>
                      <td>
                        <span className="dash-badge" style={{ background: statusColor[reg.status] + '20', color: statusColor[reg.status] }}>
                          {statusLabel[reg.status]}
                        </span>
                      </td>
                      <td><span className="table-text">{reg.registeredAt}</span></td>
                      {isAdmin && (
                        <td>
                          <div className="table-actions">
                            <button className="table-action-btn edit" title="Modifier" onClick={() => { setEditing(reg); setShowModal(true) }}>
                              <i className="bi bi-pencil" />
                            </button>
                            <button className="table-action-btn delete" title="Supprimer" onClick={() => setConfirmDelete(reg.id)}>
                              <i className="bi bi-trash" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="table-empty">
                    <i className="bi bi-ticket-perforated" />
                    <p>Aucune inscription trouvée</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <RegistrationModal
          initial={editing}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditing(undefined) }}
          participants={participants}
          events={events}
        />
      )}

      {confirmDelete && (
        <div className="dash-modal-overlay">
          <div className="dash-modal">
            <div className="dash-modal__icon danger">
              <i className="bi bi-exclamation-triangle" />
            </div>
            <h3>Supprimer cette inscription ?</h3>
            <p>Cette action est irréversible.</p>
            <div className="dash-modal__actions">
              <button className="outline__btn" onClick={() => setConfirmDelete(null)}>Annuler</button>
              <button className="primary__btn" style={{ background: '#ef4444' }} onClick={async () => { await deleteRegistration(confirmDelete!); setRegistrations((prev) => prev.filter((item) => item.id !== confirmDelete)); setConfirmDelete(null) }}>
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
