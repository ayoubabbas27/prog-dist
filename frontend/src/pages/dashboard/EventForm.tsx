import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import { createEvent, getEvent, updateEvent, type EventPayload } from '../../hooks/events'

const BLANK: EventPayload & { time: string } = {
  title: '',
  description: '',
  category: 'Technology',
  location: '',
  date: '',
  time: '',
  capacity: 100,
  price: 0,
  image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900&auto=format&fit=crop',
  status: 'upcoming',
}

export default function EventForm() {
  const { id } = useParams<{ id: string }>()
  const isEdit = !!id
  const navigate = useNavigate()
  const [form, setForm] = useState<typeof BLANK>(BLANK)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(isEdit)

  const set = (field: keyof typeof form, value: string | number) =>
    setForm((prev) => ({ ...prev, [field]: value }))

  useEffect(() => {
    if (!isEdit || !id) {
      setLoading(false)
      return
    }

    let cancelled = false
    getEvent(Number(id))
      .then((event) => {
        if (cancelled) return
        setForm({
          title: event.title,
          description: event.description,
          category: event.category,
          location: event.location,
          date: event.date,
          time: event.time ? event.time.slice(0, 5) : '',
          capacity: event.capacity,
          price: event.price,
          image: event.image,
          status: event.status,
        })
      })
      .catch(() => {
        navigate('/dashboard/events', { replace: true })
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id, isEdit, navigate])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (isEdit && id) {
      await updateEvent(Number(id), {
        title: form.title,
        description: form.description,
        category: form.category,
        location: form.location,
        date: form.date,
        time: form.time || null,
        capacity: form.capacity,
        price: form.price,
        image: form.image,
        status: form.status,
      })
    } else {
      await createEvent({
        title: form.title,
        description: form.description,
        category: form.category,
        location: form.location,
        date: form.date,
        time: form.time || null,
        capacity: form.capacity,
        price: form.price,
        image: form.image,
        status: form.status,
      })
    }
    setSaved(true)
    setTimeout(() => navigate('/dashboard/events'), 1200)
  }

  return (
    <DashboardLayout>
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">{isEdit ? 'Modifier l\'événement' : 'Nouvel événement'}</h1>
          <p className="dash-page-sub">Remplissez les informations ci-dessous</p>
        </div>
      </div>

      {loading && (
        <div className="dash-alert" style={{ marginBottom: '20px' }}>
          Loading event...
        </div>
      )}

      {saved && (
        <div className="dash-alert success">
          <i className="bi bi-check-circle" />
          {isEdit ? 'Événement mis à jour avec succès !' : 'Événement créé avec succès !'}
        </div>
      )}

      <div className="dash-card">
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Titre de l'événement *</label>
              <input
                type="text"
                placeholder="Ex: Global Tech Summit 2025"
                value={form.title}
                onChange={(e) => set('title', e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Catégorie *</label>
              <select value={form.category} onChange={(e) => set('category', e.target.value)} required>
                {['Technology', 'Design', 'Development', 'Business', 'Marketing'].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Date *</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => set('date', e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Statut *</label>
              <select value={form.status} onChange={(e) => set('status', e.target.value as NonNullable<EventPayload['status']>) } required>
                <option value="upcoming">À venir</option>
                <option value="ongoing">En cours</option>
                <option value="past">Passé</option>
                <option value="cancelled">Annulé</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              rows={4}
              placeholder="Description de l'événement"
            />
          </div>


          <div className="form-group">
            <label>Lieu *</label>
            <input
              type="text"
              placeholder="Ex: Paris, France ou Virtual"
              value={form.location}
              onChange={(e) => set('location', e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Capacité (places) *</label>
              <input
                type="number"
                min={1}
                value={form.capacity}
                onChange={(e) => set('capacity', Number(e.target.value))}
                required
              />
            </div>
            <div className="form-group">
              <label>Prix (€) *</label>
              <input
                type="number"
                min={0}
                step={0.01}
                value={form.price}
                onChange={(e) => set('price', Number(e.target.value))}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>URL de l'image</label>
            <input
              type="url"
              placeholder="https://..."
              value={form.image}
              onChange={(e) => set('image', e.target.value)}
            />
            {form.image && (
              <div style={{ marginTop: '12px' }}>
                <img
                  src={form.image}
                  alt="preview"
                  style={{ height: '120px', width: '100%', objectFit: 'cover', borderRadius: '10px' }}
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                />
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', paddingTop: '8px' }}>
            <button type="button" className="outline__btn" onClick={() => navigate('/dashboard/events')}>
              Annuler
            </button>
            <button type="submit" className="primary__btn">
              <i className={`bi ${isEdit ? 'bi-check-lg' : 'bi-plus-lg'}`} />
              {isEdit ? 'Enregistrer les modifications' : 'Créer l\'événement'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  )
}
