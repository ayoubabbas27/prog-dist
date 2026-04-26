import { useEffect, useState } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import Breadcrumb from '../components/Breadcrumb'
import { getPublicEvent, listPublicEvents, type EventRecord } from '../hooks/events'
import { createMyRegistration, listRegistrations } from '../hooks/registrations'
import { useAuth } from '../context/AuthContext'

export default function EventDetail() {
  const { id } = useParams<{ id: string }>()
  const { isAuthenticated, isAdmin } = useAuth()
  const [event, setEvent] = useState<EventRecord | null>(null)
  const [related, setRelated] = useState<EventRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [registering, setRegistering] = useState(false)
  const [registered, setRegistered] = useState(false)
  const [registerError, setRegisterError] = useState('')

  useEffect(() => {
    const eventId = Number(id)
    if (!eventId) return

    let cancelled = false
    Promise.all([
      getPublicEvent(eventId),
      listPublicEvents(),
    ])
      .then(([currentEvent, allEvents]) => {
        if (cancelled) return
        setEvent(currentEvent)
        setRelated(allEvents.filter((item) => item.id !== currentEvent.id).slice(0, 3))
      })
      .catch(() => {
        if (!cancelled) setNotFound(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id])

  useEffect(() => {
    if (!isAuthenticated || isAdmin) return
    const eventId = Number(id)
    if (!eventId) return

    let cancelled = false
    listRegistrations()
      .then((regs) => {
        if (cancelled) return
        setRegistered(regs.some((r) => r.eventId === eventId && r.status !== 'cancelled'))
      })
      .catch(() => {
        if (!cancelled) setRegistered(false)
      })
    return () => {
      cancelled = true
    }
  }, [id, isAuthenticated, isAdmin])

  const handleRegister = async () => {
    if (!event) return
    setRegisterError('')
    setRegistering(true)
    try {
      await createMyRegistration(event.id)
      setRegistered(true)
    } catch (error) {
      setRegisterError(error instanceof Error ? error.message : 'Registration failed.')
    } finally {
      setRegistering(false)
    }
  }

  if (loading) {
    return <div className="container" style={{ padding: '140px 0' }}>Loading event...</div>
  }

  if (notFound || !event) {
    return <Navigate to="/events" replace />
  }

  const eventDate = new Date(event.date)
  const displayDate = eventDate.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  const schedule = [
    { time: '09:00 AM', title: 'Registration & Welcome Coffee', speaker: '' },
    { time: '10:00 AM', title: 'Opening Keynote: The Future of Innovation', speaker: 'Sarah Chen' },
    { time: '11:30 AM', title: 'Panel: AI & Human Collaboration', speaker: 'Multiple Speakers' },
    { time: '01:00 PM', title: 'Lunch & Networking Break', speaker: '' },
    { time: '02:00 PM', title: 'Workshop: Building for the Next Decade', speaker: 'Marcus Williams' },
    { time: '04:00 PM', title: 'Fireside Chat: Leadership in Uncertainty', speaker: 'Elena Rodriguez' },
    { time: '05:30 PM', title: 'Closing Ceremony & Networking Dinner', speaker: '' },
  ]

  return (
    <>
      <Breadcrumb
        title={event.title}
        current={event.title}
        parent={{ label: 'Events', path: '/events' }}
      />

      <div className="event-detail">
        <div className="container">
          <div className="event-detail__grid">
            
            <div>
              <div className="event-detail__img fade-up">
                <img src={event.image} alt={event.title} />
              </div>

              
              <div className="event-detail__meta-list fade-up">
                <div className="event-detail__meta-item">
                  <div className="event-detail__meta-icon">
                    <i className="bi bi-calendar3" />
                  </div>
                  <div>
                    <div className="event-detail__meta-label">Date</div>
                    <div className="event-detail__meta-val">{displayDate}</div>
                  </div>
                </div>
                <div className="event-detail__meta-item">
                  <div className="event-detail__meta-icon">
                    <i className="bi bi-clock" />
                  </div>
                  <div>
                    <div className="event-detail__meta-label">Time</div>
                    <div className="event-detail__meta-val">{event.time ?? 'All day'}</div>
                  </div>
                </div>
                <div className="event-detail__meta-item">
                  <div className="event-detail__meta-icon">
                    <i className="bi bi-geo-alt" />
                  </div>
                  <div>
                    <div className="event-detail__meta-label">Location</div>
                    <div className="event-detail__meta-val">{event.location}</div>
                  </div>
                </div>
                <div className="event-detail__meta-item">
                  <div className="event-detail__meta-icon">
                    <i className="bi bi-people" />
                  </div>
                  <div>
                    <div className="event-detail__meta-label">Seats</div>
                    <div className="event-detail__meta-val">{event.capacity.toLocaleString()} Available</div>
                  </div>
                </div>
              </div>

              <h2 className="event-detail__title fade-up">{event.title}</h2>

              <div className="event-detail__desc fade-up">
                {event.description.split('\n\n').map((para: string, i: number) => (
                  <p key={i} style={{ marginBottom: '20px' }}>{para}</p>
                ))}
              </div>

              
              <div className="fade-up" style={{ marginTop: '48px' }}>
                <h3
                  style={{
                    fontSize: '24px',
                    fontWeight: 800,
                    color: 'var(--secondary)',
                    marginBottom: '28px',
                    fontFamily: 'var(--heading-font)',
                  }}
                >
                  Event Schedule
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {schedule.map((item, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        gap: '20px',
                        padding: '20px 24px',
                        background: i % 2 === 0 ? 'var(--light-bg)' : 'var(--white)',
                        borderRadius: '14px',
                        border: '1px solid var(--border)',
                        alignItems: 'center',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '13px',
                          fontWeight: 700,
                          color: 'var(--primary)',
                          minWidth: '90px',
                          fontFamily: 'var(--heading-font)',
                        }}
                      >
                        {item.time}
                      </span>
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontSize: '15px',
                            fontWeight: 600,
                            color: 'var(--secondary)',
                            marginBottom: item.speaker ? '4px' : 0,
                          }}
                        >
                          {item.title}
                        </div>
                        {item.speaker && (
                          <div style={{ fontSize: '13px', color: 'var(--text-light)' }}>
                            <i className="bi bi-person" style={{ marginRight: '4px' }} />
                            {item.speaker}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              
              <div style={{ marginTop: '64px' }}>
                <h3
                  style={{
                    fontSize: '24px',
                    fontWeight: 800,
                    color: 'var(--secondary)',
                    marginBottom: '28px',
                    fontFamily: 'var(--heading-font)',
                  }}
                >
                  Related Events
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' }}>
                  {related.map((ev) => (
                    <div className="event-card" key={ev.id}>
                      <div className="event-card__img" style={{ height: '160px' }}>
                        <img src={ev.image} alt={ev.title} />
                        <span className="event-card__badge">{ev.category}</span>
                      </div>
                      <div className="event-card__body" style={{ padding: '16px' }}>
                        <h4
                          className="event-card__title"
                          style={{ fontSize: '15px', marginBottom: '12px' }}
                        >
                          <Link to={`/events/${ev.id}`}>{ev.title}</Link>
                        </h4>
                        <div
                          style={{
                            fontSize: '13px',
                            color: 'var(--text-light)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                          }}
                        >
                          <i className="bi bi-calendar3" />
                          {new Date(ev.date).getDate().toString().padStart(2, '0')} {new Date(ev.date).toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            
            <div style={{ position: 'sticky', top: '100px' }}>
              
              <div className="event-sidebar__card">
                <div className="event-sidebar__title">
                  <i className="bi bi-ticket-perforated" style={{ marginRight: '8px', color: 'var(--primary)' }} />
                  Get Your Ticket
                </div>
              <div className="event-sidebar__price">${Number(event.price)}</div>
                <div className="event-sidebar__price-note">Per person — all sessions included</div>
                {isAuthenticated && !isAdmin ? (
                  <button
                    className="primary__btn"
                    style={{ width: '100%', justifyContent: 'center', marginBottom: '12px' }}
                    onClick={handleRegister}
                    disabled={registered || registering || event.status === 'cancelled'}
                  >
                    {registered ? 'Already Registered' : registering ? 'Registering...' : 'Register Now'}
                  </button>
                ) : (
                  <Link
                    to="/login"
                    className="primary__btn"
                    style={{ width: '100%', justifyContent: 'center', marginBottom: '12px' }}
                  >
                    Login to Register
                  </Link>
                )}
                {registerError && (
                  <div style={{ marginBottom: '12px', color: '#ef4444', fontSize: '13px' }}>
                    {registerError}
                  </div>
                )}
              </div>

              
              <div className="event-sidebar__card">
                <div className="event-sidebar__title">Event Info</div>
                <div className="event-sidebar__info-item">
                  <i className="bi bi-calendar3" style={{ color: 'var(--primary)', width: '20px', marginTop: '2px' }} />
                  <div>
                    <div className="event-sidebar__info-label">Date</div>
                    <div className="event-sidebar__info-val">{displayDate}</div>
                  </div>
                </div>
                <div className="event-sidebar__info-item">
                  <i className="bi bi-clock" style={{ color: 'var(--primary)', width: '20px', marginTop: '2px' }} />
                  <div>
                    <div className="event-sidebar__info-label">Time</div>
                    <div className="event-sidebar__info-val">{event.time ?? 'All day'}</div>
                  </div>
                </div>
                <div className="event-sidebar__info-item">
                  <i className="bi bi-geo-alt" style={{ color: 'var(--primary)', width: '20px', marginTop: '2px' }} />
                  <div>
                    <div className="event-sidebar__info-label">Venue</div>
                    <div className="event-sidebar__info-val">{event.location}</div>
                  </div>
                </div>
                <div className="event-sidebar__info-item">
                  <i className="bi bi-tag" style={{ color: 'var(--primary)', width: '20px', marginTop: '2px' }} />
                  <div>
                    <div className="event-sidebar__info-label">Category</div>
                    <div className="event-sidebar__info-val">{event.category}</div>
                  </div>
                </div>
                <div className="event-sidebar__info-item">
                  <i className="bi bi-person" style={{ color: 'var(--primary)', width: '20px', marginTop: '2px' }} />
                  <div>
                    <div className="event-sidebar__info-label">Organizer</div>
                    <div className="event-sidebar__info-val">{event.organizer}</div>
                  </div>
                </div>
              </div>

              
              <div className="event-sidebar__card">
                <div className="event-sidebar__title">Share This Event</div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  {['bi-facebook', 'bi-twitter-x', 'bi-linkedin', 'bi-link-45deg'].map((icon) => (
                    <button
                      key={icon}
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '10px',
                        background: 'var(--light-bg)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--text-light)',
                        fontSize: '17px',
                        cursor: 'pointer',
                        transition: 'var(--transition)',
                        border: '1px solid var(--border)',
                      }}
                      onMouseEnter={(e) => {
                        const el = e.currentTarget as HTMLButtonElement
                        el.style.background = 'var(--primary)'
                        el.style.color = '#fff'
                        el.style.borderColor = 'var(--primary)'
                      }}
                      onMouseLeave={(e) => {
                        const el = e.currentTarget as HTMLButtonElement
                        el.style.background = 'var(--light-bg)'
                        el.style.color = 'var(--text-light)'
                        el.style.borderColor = 'var(--border)'
                      }}
                    >
                      <i className={`bi ${icon}`} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
