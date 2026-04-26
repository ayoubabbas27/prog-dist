import { useEffect, useState, type FormEvent } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import { createParticipant, deleteParticipant, listParticipants, updateParticipant, type ParticipantPayload, type ParticipantRecord } from '../../hooks/participants'
import { listRegistrations, type RegistrationRecord } from '../../hooks/registrations'
import { ApiError } from '../../hooks/api'

const BLANK: ParticipantPayload = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  organization: '',
}

function ParticipantModal({
  initial, onSave, onClose,
}: {
  initial?: ParticipantRecord
  onSave: (p: ParticipantPayload) => Promise<void>
  onClose: () => void
}) {
  const [form, setForm] = useState(initial ?? BLANK)
  const [isSaving, setIsSaving] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const set = (k: keyof typeof form, v: string) => setForm((prev) => ({ ...prev, [k]: v }))

  useEffect(() => {
    setForm(initial ?? BLANK)
    setSubmitError('')
  }, [initial])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitError('')
    setIsSaving(true)

    try {
      await onSave({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        organization: form.organization,
      })
    } catch (error) {
      if (error instanceof ApiError && error.status === 400) {
        setSubmitError('Impossible d\'enregistrer les modifications. Vérifiez les informations saisies.')
      } else {
        setSubmitError('Une erreur est survenue. Veuillez réessayer.')
      }
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="dash-modal-overlay">
      <div className="dash-modal" style={{ maxWidth: '540px', width: '95%' }}>
        <div className="dash-modal__header">
          <h3>{initial ? 'Modifier le participant' : 'Nouveau participant'}</h3>
          <button type="button" className="dash-modal__close" onClick={onClose}>
            <i className="bi bi-x-lg" />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Prénom *</label>
              <input value={form.firstName} onChange={(e) => set('firstName', e.target.value)} required placeholder="Sophie" />
            </div>
            <div className="form-group">
              <label>Nom *</label>
              <input value={form.lastName} onChange={(e) => set('lastName', e.target.value)} required placeholder="Martin" />
            </div>
          </div>
          <div className="form-group">
            <label>Email *</label>
            <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} required placeholder="sophie@example.com" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Téléphone</label>
              <input value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+33 6 00 00 00 00" />
            </div>
            <div className="form-group">
              <label>Entreprise</label>
              <input value={form.organization ?? ''} onChange={(e) => set('organization', e.target.value)} placeholder="Mon Entreprise" />
            </div>
          </div>
          {submitError && <div className="dash-alert error" style={{ marginBottom: '0', marginTop: '6px' }}>{submitError}</div>}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', paddingTop: '8px' }}>
            <button type="button" className="outline__btn" onClick={onClose} disabled={isSaving}>Annuler</button>
            <button type="submit" className="primary__btn" disabled={isSaving}>
              <i className={`bi ${initial ? 'bi-check-lg' : 'bi-plus-lg'}`} />
              {isSaving ? 'Enregistrement...' : initial ? 'Enregistrer' : 'Ajouter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function DashboardParticipants() {
  const { isAdmin } = useAuth()
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<ParticipantRecord | undefined>()
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const [participants, setParticipants] = useState<ParticipantRecord[]>([])
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([])

  useEffect(() => {
    let cancelled = false
    Promise.all([listParticipants(), listRegistrations()])
      .then(([participantsData, registrationsData]) => {
        if (cancelled) return
        setParticipants(participantsData)
        setRegistrations(registrationsData)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const filtered = participants.filter((p) =>
    `${p.firstName} ${p.lastName} ${p.email} ${p.organization}`.toLowerCase().includes(search.toLowerCase())
  )

  const handleSave = async (data: ParticipantPayload) => {
    if (editing) {
      const updated = await updateParticipant(editing.id, data)
      setParticipants((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
    } else {
      const created = await createParticipant(data)
      setParticipants((prev) => [...prev, created])
    }
    setShowModal(false)
    setEditing(undefined)
  }

  const handleEdit = (p: ParticipantRecord) => { setEditing(p); setShowModal(true) }
  const handleDelete = (id: number) => setConfirmDelete(id)
  const confirmDel = async () => {
    if (!confirmDelete) return
    await deleteParticipant(confirmDelete)
    setParticipants((prev) => prev.filter((item) => item.id !== confirmDelete))
    setConfirmDelete(null)
  }

  const getRegCount = (pid: number) => registrations.filter((r) => r.participantId === pid).length

  return (
    <DashboardLayout>
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Participants</h1>
          <p className="dash-page-sub">{participants.length} participants enregistrés</p>
        </div>
        {isAdmin && (
          <button
            className="primary__btn"
            style={{ fontSize: '14px', padding: '10px 20px' }}
            onClick={() => { setEditing(undefined); setShowModal(true) }}
          >
            <i className="bi bi-person-plus" /> Ajouter
          </button>
        )}
      </div>

      <div className="dash-card">
        <div className="dash-table-filters">
          <div className="dash-search">
            <i className="bi bi-search" />
            <input
              type="text"
              placeholder="Rechercher un participant..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="dash-count-badge">{filtered.length} résultat{filtered.length > 1 ? 's' : ''}</span>
        </div>

        <div className="dash-table-wrap">
          <table className="dash-table">
            <thead>
              <tr>
                <th>Participant</th>
                <th>Email</th>
                <th>Téléphone</th>
                <th>Entreprise</th>
                <th>Inscriptions</th>
                <th>Ajouté le</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                          className="dash-reg-item__avatar"
                          style={{ width: '38px', height: '38px', fontSize: '14px', flexShrink: 0 }}
                        >
                          {p.firstName[0]}{p.lastName[0]}
                        </div>
                        <div>
                          <div className="table-title">{p.firstName} {p.lastName}</div>
                        </div>
                      </div>
                    </td>
                    <td><a href={`mailto:${p.email}`} className="table-link">{p.email}</a></td>
                    <td><span className="table-text">{p.phone || '—'}</span></td>
                    <td><span className="table-text">{p.organization || '—'}</span></td>
                    <td>
                      <span className="dash-badge" style={{ background: '#7546ff20', color: '#7546ff' }}>
                        {getRegCount(p.id)} événement{getRegCount(p.id) > 1 ? 's' : ''}
                      </span>
                    </td>
                    <td><span className="table-text">{p.createdAt}</span></td>
                    {isAdmin && (
                      <td>
                        <div className="table-actions">
                          <button className="table-action-btn edit" onClick={() => handleEdit(p)} title="Modifier">
                            <i className="bi bi-pencil" />
                          </button>
                          <button className="table-action-btn delete" onClick={() => handleDelete(p.id)} title="Supprimer">
                            <i className="bi bi-trash" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} className="table-empty">
                    <i className="bi bi-people" />
                    <p>Aucun participant trouvé</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <ParticipantModal
          initial={editing}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditing(undefined) }}
        />
      )}

      {confirmDelete && (
        <div className="dash-modal-overlay">
          <div className="dash-modal">
            <div className="dash-modal__icon danger">
              <i className="bi bi-person-x" />
            </div>
            <h3>Supprimer ce participant ?</h3>
            <p>Toutes ses inscriptions seront également supprimées.</p>
            <div className="dash-modal__actions">
              <button className="outline__btn" onClick={() => setConfirmDelete(null)}>Annuler</button>
              <button className="primary__btn" style={{ background: '#ef4444' }} onClick={confirmDel}>Supprimer</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
