import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Breadcrumb from '../components/Breadcrumb'
import { listPublicEvents, type EventRecord } from '../hooks/events'

const categories = ['All', 'Technology', 'Design', 'Development', 'Business', 'Marketing']

function formatEventDate(date: string) {
  const value = new Date(date)
  return {
    day: value.getDate().toString().padStart(2, '0'),
    month: value.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
  }
}

export default function Events() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [events, setEvents] = useState<EventRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    listPublicEvents()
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

  const filtered = useMemo(() => (
    activeCategory === 'All'
      ? events
      : events.filter((e) => e.category === activeCategory)
  ), [activeCategory, events])

  return (
    <>
      <Breadcrumb title="Events" current="Events" />

      <section className="events-list-section">
        <div className="container">
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <p className="section-header__subtitle">Upcoming</p>
              <h2 style={{ fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 800, color: 'var(--secondary)' }}>
                All Events
              </h2>
            </div>
            <p style={{ fontSize: '15px', color: 'var(--text-light)' }}>
              Showing {filtered.length} of {events.length} events
            </p>
          </div>

          
          <div className="events-filters">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          
          {loading ? (
            <div style={{ padding: '60px 0', color: 'var(--text-light)' }}>Loading events...</div>
          ) : filtered.length > 0 ? (
            <div className="events-list-grid">
              {filtered.map((event, i) => (
                <div
                  className="event-card fade-up"
                  key={event.id}
                  style={{ animationDelay: `${i * 0.06}s` }}
                >
                  <div className="event-card__img">
                    <img src={event.image} alt={event.title} />
                    <span className="event-card__badge">{event.category}</span>
                    <div className="event-card__date">
                      <div className="event-card__date-day">{formatEventDate(event.date).day}</div>
                      <div className="event-card__date-mon">{formatEventDate(event.date).month}</div>
                    </div>
                  </div>
                  <div className="event-card__body">
                    <div className="event-card__meta">
                      <span className="event-card__meta-item">
                        <i className="bi bi-clock" />
                        {event.time ?? 'All day'}
                      </span>
                      <span className="event-card__meta-item">
                        <i className="bi bi-geo-alt" />
                        {event.location.split(',')[0]}
                      </span>
                    </div>
                    <h3 className="event-card__title">
                      <Link to={`/events/${event.id}`}>{event.title}</Link>
                    </h3>
                    <div className="event-card__footer">
                      <div className="event-card__price">
                        ${Number(event.price)} <span>/ person</span>
                      </div>
                      <Link
                        to={`/events/${event.id}`}
                        className="primary__btn"
                        style={{ padding: '9px 20px', fontSize: '13px' }}
                      >
                        Get Ticket
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-light)' }}>
              <i className="bi bi-calendar-x" style={{ fontSize: '48px', marginBottom: '16px', display: 'block' }} />
              <h3 style={{ fontSize: '22px', marginBottom: '8px', color: 'var(--secondary)' }}>
                No events found
              </h3>
              <p>Try selecting a different category</p>
            </div>
          )}
        </div>
      </section>

      
      <section className="cta-section">
        <div className="container">
          <div className="cta-inner">
            <div className="cta-text">
              <h2>Want to Host Your Own Event?</h2>
              <p>Partner with yoevnt to create world-class experiences for your audience.</p>
            </div>
            <Link to="/contact" className="cta-btn">
              Get in Touch
              <i className="bi bi-arrow-right" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
