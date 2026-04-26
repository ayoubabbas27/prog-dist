import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Countdown from '../components/Countdown'
import { speakers, brands } from '../data/data'
import { listPublicEvents, type EventRecord } from '../hooks/events'

function HeroSection() {
  return (
    <section className="hero-oc">
      <div className="hero-oc__bg" />
      <div className="hero-oc__grid" />
      <div className="container">
        <div className="hero-oc__inner">
          <div className="hero-oc__content">
            <div className="hero-oc__badge">
              <span className="hero-oc__badge-dot" />
              Online Conference 2026
            </div>
            <h1 className="hero-oc__title fade-up">
              Connect &amp; Learn<br />
              with the <em>World's</em><br />
              Best Minds
            </h1>
            <p className="hero-oc__desc fade-up fade-up-delay-1">
              Join thousands of innovators, creators, and leaders at the most
              impactful virtual conference of the year. Gain insights, forge
              connections, and shape the future — from anywhere.
            </p>
            <div className="hero-oc__meta fade-up fade-up-delay-1">
              <div className="hero-oc__meta-item">
                <i className="bi bi-calendar3" />
                <span>September 15–16, 2026</span>
              </div>
              <div className="hero-oc__meta-item">
                <i className="bi bi-camera-video" />
                <span>Virtual &amp; In-Person</span>
              </div>
              <div className="hero-oc__meta-item">
                <i className="bi bi-people" />
                <span>5,000+ Attendees</span>
              </div>
            </div>
            <div className="hero-oc__actions fade-up fade-up-delay-2">
              <Link to="/events/1" className="primary__btn">
                <i className="bi bi-ticket-perforated" />
                Get Your Ticket
              </Link>
              <Link to="/about" className="hero-oc__btn-ghost">
                <i className="bi bi-play-circle" />
                Learn More
              </Link>
            </div>
          </div>

          
          <div className="hero-oc__visual fade-up fade-up-delay-1">
            <div className="hero-oc__img-wrap">
              <img
                src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900&auto=format&fit=crop"
                alt="Conference"
              />
            </div>
            <div className="hero-oc__card">
              <div className="hero-oc__card-num">200+</div>
              <div className="hero-oc__card-label">World-Class Speakers</div>
            </div>
            <div className="hero-oc__card2">
              <div className="hero-oc__card2-num">50+</div>
              <div className="hero-oc__card2-label">Countries</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function FunfactSection() {
  const stats = [
    { num: '200K', suffix: '', label: 'Speakers & Experts' },
    { num: '500', suffix: 'K+', label: 'Total Attendees' },
    { num: '300', suffix: '+', label: 'Workshops & Panels' },
    { num: '50', suffix: '+', label: 'Countries Represented' },
  ]
  return (
    <section className="funfact-section">
      <div className="container">
        <div className="funfact-grid">
          {stats.map((s, i) => (
            <div className="funfact-item" key={i}>
              <div className="funfact-num">
                {s.num}<span>{s.suffix}</span>
              </div>
              <div className="funfact-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function AboutSection() {
  return (
    <section className="about-section">
      <div className="container">
        <div className="about-grid">
          <div className="about-img-wrap fade-up">
            <div className="about-img-main">
              <img
                src="https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&auto=format&fit=crop"
                alt="About the Conference"
              />
            </div>
            <div className="about-img-card">
              <div className="about-img-card-num">15+</div>
              <div className="about-img-card-text">Years of Excellence</div>
            </div>
          </div>
          <div className="about-content fade-up fade-up-delay-1">
            <p className="about-subtitle">About the Conference</p>
            <h2 className="about-title">
              Education for a<br />
              <span>Changing World</span>
            </h2>
            <p className="about-desc">
              Pioneering the future of innovation and design — where creativity meets
              collaboration at global forums. Our conference brings together the brightest
              minds to explore transformative ideas.
            </p>
            <div className="about-features">
              {[
                'World-Class Speakers & Industry Leaders',
                'Cutting-Edge Topics & Insights',
                'Interactive Workshops & Hands-On Learning',
                'Global Networking Opportunities',
              ].map((feat) => (
                <div className="about-feature" key={feat}>
                  <div className="about-feature-icon">
                    <i className="bi bi-check2" />
                  </div>
                  <span className="about-feature-text">{feat}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <Link to="/about" className="primary__btn">Read More</Link>
              <a href="tel:+33142721234" className="outline__btn">
                <i className="bi bi-telephone" />
                +33 1 42 72 12 34
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function FeaturesSection() {
  const features = [
    {
      icon: 'bi-mic',
      title: 'World-Class Speakers',
      desc: '200+ industry leaders and visionaries sharing their expertise across keynotes, panels, and workshops.',
    },
    {
      icon: 'bi-camera-video',
      title: 'Hybrid Experience',
      desc: 'Attend in-person or virtually with full access to all sessions, recordings, and networking features.',
    },
    {
      icon: 'bi-people',
      title: 'Global Community',
      desc: 'Connect with 5,000+ peers from 50+ countries. Build lasting relationships that transcend borders.',
    },
    {
      icon: 'bi-lightbulb',
      title: 'Innovation Labs',
      desc: 'Hands-on workshops where you apply cutting-edge techniques and emerge with tangible new skills.',
    },
    {
      icon: 'bi-trophy',
      title: 'Award Ceremony',
      desc: 'Celebrating the most impactful innovations and outstanding contributors of the year.',
    },
    {
      icon: 'bi-headset',
      title: '24/7 Support',
      desc: 'Dedicated event staff and a comprehensive app to ensure your experience is seamless.',
    },
  ]

  return (
    <section className="features-section">
      <div className="container">
        <div className="section-header text-center">
          <p className="section-header__subtitle">Why Attend</p>
          <h2 className="section-header__title">
            Everything You Need for an <span className="highlight-text">Exceptional</span> Experience
          </h2>
        </div>
        <div className="features-grid">
          {features.map((f, i) => (
            <div className="feature-card fade-up" key={i} style={{ animationDelay: `${i * 0.08}s` }}>
              <div className="feature-card__icon">
                <i className={`bi ${f.icon}`} />
              </div>
              <h3 className="feature-card__title">{f.title}</h3>
              <p className="feature-card__desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function EventsSection() {
  const [events, setEvents] = useState<EventRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    listPublicEvents()
      .then((data) => {
        if (!cancelled) setEvents(data.slice(0, 3))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section className="events-section">
      <div className="container">
        <div
          className="section-header"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}
        >
          <div>
            <p className="section-header__subtitle">Upcoming Events</p>
            <h2 className="section-header__title">
              Don't Miss Our <span className="highlight-text">Future Events</span>
            </h2>
          </div>
          <Link to="/events" className="outline__btn" style={{ flexShrink: 0 }}>
            View All Events
            <i className="bi bi-arrow-right" />
          </Link>
        </div>
        <div className="events-grid">
          {loading ? (
            <div style={{ padding: '32px 0', color: 'var(--text-light)' }}>Loading events...</div>
          ) : events.length > 0 ? events.map((event) => (
            <div className="event-card fade-up" key={event.id}>
              <div className="event-card__img">
                <img src={event.image} alt={event.title} />
                <span className="event-card__badge">{event.category}</span>
                <div className="event-card__date">
                  <div className="event-card__date-day">{new Date(event.date).getDate().toString().padStart(2, '0')}</div>
                  <div className="event-card__date-mon">
                    {new Date(event.date).toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}
                  </div>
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
                  <Link to={`/events/${event.id}`} className="primary__btn" style={{ padding: '9px 20px', fontSize: '13px' }}>
                    Get Ticket
                  </Link>
                </div>
              </div>
            </div>
          )) : (
            <div style={{ padding: '32px 0', color: 'var(--text-light)' }}>No events available.</div>
          )}
        </div>
      </div>
    </section>
  )
}

function SpeakersSection() {
  return (
    <section className="speakers-section">
      <div className="container">
        <div className="section-header text-center">
          <p className="section-header__subtitle">Our Speakers</p>
          <h2 className="section-header__title">
            Meet the <span className="highlight-text">Brilliant Minds</span> Behind the Conference
          </h2>
        </div>
        <div className="speakers-grid">
          {speakers.map((s) => (
            <div className="speaker-card" key={s.id}>
              <div className="speaker-card__img">
                <img src={s.image} alt={s.name} />
              </div>
              <div className="speaker-card__body">
                <div className="speaker-card__name">{s.name}</div>
                <div className="speaker-card__role">{s.role} @ {s.company}</div>
                <div className="speaker-card__social">
                  <a href="#" aria-label="Twitter"><i className="bi bi-twitter-x" /></a>
                  <a href="#" aria-label="LinkedIn"><i className="bi bi-linkedin" /></a>
                  <a href="#" aria-label="Instagram"><i className="bi bi-instagram" /></a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function BrandsSection() {
  return (
    <section className="brands-section">
      <div className="container">
        <p className="brands-label">Trusted by Leading Organizations</p>
        <div className="brands-grid">
          {brands.map((b) => (
            <span className="brand-item" key={b}>{b}</span>
          ))}
        </div>
      </div>
    </section>
  )
}

function CTASection() {
  return (
    <section className="cta-section">
      <div className="container">
        <div className="cta-inner">
          <div className="cta-text">
            <h2>Ready to Join the Next Generation of Innovators?</h2>
            <p>Secure your spot today — limited seats available for in-person attendance.</p>
          </div>
          <Link to="/events/1" className="cta-btn">
            Register Now
            <i className="bi bi-arrow-right" />
          </Link>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <HeroSection />
      <Countdown />
      <FunfactSection />
      <AboutSection />
      <FeaturesSection />
      <EventsSection />
      <SpeakersSection />
      <BrandsSection />
      <CTASection />
    </>
  )
}
