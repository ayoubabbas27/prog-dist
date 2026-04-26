import { Link } from 'react-router-dom'
import Breadcrumb from '../components/Breadcrumb'

const teamMembers = [
  {
    name: 'Sarah Chen',
    role: 'Executive Director',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop',
  },
  {
    name: 'Marcus Williams',
    role: 'Head of Programming',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&auto=format&fit=crop',
  },
  {
    name: 'Elena Rodriguez',
    role: 'Creative Director',
    image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&auto=format&fit=crop',
  },
  {
    name: 'James Park',
    role: 'Technology Lead',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop',
  },
]

const values = [
  {
    icon: 'bi-lightbulb',
    title: 'Innovation First',
    desc: 'We champion bold ideas and experimental thinking, creating space for the next generation of breakthroughs.',
  },
  {
    icon: 'bi-globe2',
    title: 'Global Inclusion',
    desc: 'Diversity is our strength. We actively welcome perspectives from every culture, background, and industry.',
  },
  {
    icon: 'bi-people',
    title: 'Community Driven',
    desc: 'Our conferences are built by the community, for the community — shaped by genuine attendee feedback.',
  },
  {
    icon: 'bi-shield-check',
    title: 'Excellence & Trust',
    desc: 'Every detail matters. We deliver world-class experiences that exceed expectations, year after year.',
  },
  {
    icon: 'bi-arrows-expand',
    title: 'Growth Mindset',
    desc: 'We believe every interaction is a learning opportunity — for attendees, speakers, and our own team.',
  },
  {
    icon: 'bi-heart',
    title: 'Impact Focused',
    desc: 'Meaningful change is our metric for success. We measure outcomes, not just attendance numbers.',
  },
]

const stats = [
  { num: '15+', label: 'Years Running' },
  { num: '500K+', label: 'Total Attendees' },
  { num: '200+', label: 'Expert Speakers' },
  { num: '50+', label: 'Countries' },
]

export default function About() {
  return (
    <>
      <Breadcrumb title="About Us" current="About Us" />

      
      <section className="about-page-content">
        <div className="container">
          <div className="about-grid">
            <div className="about-img-wrap fade-up">
              <div className="about-img-main">
                <img
                  src="https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&auto=format&fit=crop"
                  alt="About yoevnt"
                />
              </div>
              <div className="about-img-card">
                <div className="about-img-card-num">15+</div>
                <div className="about-img-card-text">Years of Excellence</div>
              </div>
            </div>

            <div className="fade-up fade-up-delay-1">
              <p className="about-subtitle">Who We Are</p>
              <h2 className="about-title">
                Uniting Creative Minds<br />
                <span>Around the World</span>
              </h2>
              <p className="about-desc">
                yoevnt is a global conference production company dedicated to creating immersive,
                transformative events that connect industry pioneers with curious minds. Founded in
                2010, we've grown from a small Toronto-based meetup to the world's most anticipated
                series of innovation conferences.
              </p>
              <p className="about-desc">
                Every event we produce is designed with a single goal: to leave attendees fundamentally
                changed — with new knowledge, new relationships, and renewed purpose.
              </p>
              <div className="about-features">
                {[
                  'World-Class Speakers & Industry Leaders',
                  'Cutting-Edge Topics & Fresh Insights',
                  'Interactive Workshops & Hands-On Sessions',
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
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginTop: '32px' }}>
                <Link to="/contact" className="primary__btn">
                  Contact Us
                  <i className="bi bi-arrow-right" />
                </Link>
                <a href="tel:+33142721234" className="outline__btn">
                  <i className="bi bi-telephone" />
                  +33 1 42 72 12 34
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      
      <section className="funfact-section">
        <div className="container">
          <div className="funfact-grid">
            {stats.map((s, i) => (
              <div className="funfact-item" key={i}>
                <div className="funfact-num">{s.num}</div>
                <div className="funfact-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      
      <section className="values-section">
        <div className="container">
          <div className="section-header text-center">
            <p className="section-header__subtitle">Our Values</p>
            <h2 className="section-header__title">
              What We <span className="highlight-text">Stand For</span>
            </h2>
          </div>
          <div className="values-grid">
            {values.map((v, i) => (
              <div className="value-card fade-up" key={i} style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="value-card__icon">
                  <i className={`bi ${v.icon}`} />
                </div>
                <h3 className="value-card__title">{v.title}</h3>
                <p className="value-card__desc">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      
      <section className="speakers-section" style={{ background: '#fff' }}>
        <div className="container">
          <div className="section-header text-center">
            <p className="section-header__subtitle">Our Team</p>
            <h2 className="section-header__title">
              The People <span className="highlight-text">Behind</span> the Magic
            </h2>
          </div>
          <div className="speakers-grid">
            {teamMembers.map((m) => (
              <div className="speaker-card" key={m.name}>
                <div className="speaker-card__img">
                  <img src={m.image} alt={m.name} />
                </div>
                <div className="speaker-card__body">
                  <div className="speaker-card__name">{m.name}</div>
                  <div className="speaker-card__role">{m.role}</div>
                  <div className="speaker-card__social">
                    <a href="#" aria-label="Twitter"><i className="bi bi-twitter-x" /></a>
                    <a href="#" aria-label="LinkedIn"><i className="bi bi-linkedin" /></a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      
      <section className="cta-section">
        <div className="container">
          <div className="cta-inner">
            <div className="cta-text">
              <h2>Ready to Be Part of Our Next Event?</h2>
              <p>Join thousands of innovators making history at yoevnt conferences.</p>
            </div>
            <Link to="/events" className="cta-btn">
              Browse Events
              <i className="bi bi-arrow-right" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
