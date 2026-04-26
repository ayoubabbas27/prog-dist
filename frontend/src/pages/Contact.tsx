import { useState } from 'react'
import Breadcrumb from '../components/Breadcrumb'

interface FormData {
  firstName: string
  lastName: string
  email: string
  phone: string
  subject: string
  message: string
}

export default function Contact() {
  const [form, setForm] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setSubmitted(true)
    }, 1200)
  }

  const contactItems = [
    {
      icon: 'bi-geo-alt',
      label: 'Our Address',
      val: '2 Rue des Lilas, 75020 Paris, France',
    },
    {
      icon: 'bi-telephone',
      label: 'Phone Numbers',
      val: '+33-1-42721234 | +33-1-43721234',
      href: 'tel:+33142721234',
    },
    {
      icon: 'bi-envelope',
      label: 'Email Address',
      val: 'info@yoevnt.com',
      href: 'mailto:info@yoevnt.com',
    },
    {
      icon: 'bi-clock',
      label: 'Office Hours',
      val: 'Mon – Fri: 9:00 AM – 6:00 PM EST',
    },
  ]

  return (
    <>
      <Breadcrumb title="Contact Us" current="Contact" />

      <section className="contact-section">
        <div className="container">
          <div className="contact-grid">
            
            <div className="fade-up">
              <p className="section-header__subtitle">Get in Touch</p>
              <h2
                style={{
                  fontSize: 'clamp(28px, 4vw, 44px)',
                  fontWeight: 800,
                  color: 'var(--secondary)',
                  marginBottom: '20px',
                  lineHeight: '1.2',
                  fontFamily: 'var(--heading-font)',
                }}
              >
                We'd Love to<br />
                <span style={{ color: 'var(--primary)' }}>Hear From You</span>
              </h2>
              <p style={{ fontSize: '16px', lineHeight: '1.8', color: 'var(--text)', marginBottom: '40px' }}>
                Whether you have a question about our events, need help with your ticket,
                want to explore partnership opportunities, or simply want to say hello —
                our team is always here to help.
              </p>

              {contactItems.map((item, i) => (
                <div className="contact-info__item" key={i}>
                  <div className="contact-info__icon">
                    <i className={`bi ${item.icon}`} />
                  </div>
                  <div>
                    <div className="contact-info__label">{item.label}</div>
                    {item.href ? (
                      <a href={item.href} className="contact-info__val">
                        {item.val}
                      </a>
                    ) : (
                      <div className="contact-info__val">{item.val}</div>
                    )}
                  </div>
                </div>
              ))}

              
              <div style={{ marginTop: '32px' }}>
                <p
                  style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '2px',
                    color: 'var(--text-light)',
                    marginBottom: '16px',
                  }}
                >
                  Follow Us
                </p>
                <div style={{ display: 'flex', gap: '12px' }}>
                  {[
                    { icon: 'bi-facebook', href: 'https://facebook.com' },
                    { icon: 'bi-linkedin', href: 'https://linkedin.com' },
                    { icon: 'bi-twitter-x', href: 'https://twitter.com' },
                    { icon: 'bi-instagram', href: 'https://instagram.com' },
                  ].map(({ icon, href }) => (
                    <a
                      key={icon}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '12px',
                        background: 'rgba(117, 70, 255, 0.08)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--primary)',
                        fontSize: '18px',
                        transition: 'var(--transition)',
                      }}
                      onMouseEnter={(e) => {
                        const el = e.currentTarget as HTMLAnchorElement
                        el.style.background = 'var(--primary)'
                        el.style.color = '#fff'
                      }}
                      onMouseLeave={(e) => {
                        const el = e.currentTarget as HTMLAnchorElement
                        el.style.background = 'rgba(117, 70, 255, 0.08)'
                        el.style.color = 'var(--primary)'
                      }}
                    >
                      <i className={`bi ${icon}`} />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            
            <div className="fade-up fade-up-delay-1">
              <div
                style={{
                  background: 'var(--white)',
                  borderRadius: '24px',
                  padding: '40px',
                  boxShadow: 'var(--shadow-lg)',
                  border: '1px solid var(--border)',
                }}
              >
                {submitted ? (
                  <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <div
                      style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: '50%',
                        background: 'rgba(117, 70, 255, 0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 24px',
                        color: 'var(--primary)',
                        fontSize: '36px',
                      }}
                    >
                      <i className="bi bi-check2-circle" />
                    </div>
                    <h3
                      style={{
                        fontSize: '24px',
                        fontWeight: 800,
                        color: 'var(--secondary)',
                        marginBottom: '12px',
                        fontFamily: 'var(--heading-font)',
                      }}
                    >
                      Message Sent!
                    </h3>
                    <p style={{ color: 'var(--text)', marginBottom: '24px' }}>
                      Thank you for reaching out. Our team will get back to you within 24 hours.
                    </p>
                    <button
                      className="outline__btn"
                      onClick={() => setSubmitted(false)}
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="contact-form">
                    <h3
                      style={{
                        fontSize: '22px',
                        fontWeight: 800,
                        color: 'var(--secondary)',
                        marginBottom: '28px',
                        fontFamily: 'var(--heading-font)',
                      }}
                    >
                      Send Us a Message
                    </h3>

                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="firstName">First Name</label>
                        <input
                          id="firstName"
                          name="firstName"
                          type="text"
                          placeholder="John"
                          value={form.firstName}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="lastName">Last Name</label>
                        <input
                          id="lastName"
                          name="lastName"
                          type="text"
                          placeholder="Doe"
                          value={form.lastName}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          placeholder="john@example.com"
                          value={form.email}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="phone">Phone Number</label>
                        <input
                          id="phone"
                          name="phone"
                          type="tel"
                          placeholder="+33 6 12 34 56 78"
                          value={form.phone}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="subject">Subject</label>
                      <select
                        id="subject"
                        name="subject"
                        value={form.subject}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select a subject</option>
                        <option value="ticket">Ticket Inquiry</option>
                        <option value="speaker">Speaker Application</option>
                        <option value="sponsor">Sponsorship</option>
                        <option value="partnership">Partnership</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="message">Your Message</label>
                      <textarea
                        id="message"
                        name="message"
                        placeholder="Tell us how we can help you..."
                        value={form.message}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className="primary__btn"
                      disabled={loading}
                      style={{
                        width: '100%',
                        justifyContent: 'center',
                        fontSize: '16px',
                        padding: '16px',
                        opacity: loading ? 0.8 : 1,
                      }}
                    >
                      {loading ? (
                        <>
                          <i className="bi bi-arrow-clockwise" style={{ animation: 'spin 1s linear infinite' }} />
                          Sending...
                        </>
                      ) : (
                        <>
                          Send Message
                          <i className="bi bi-send" />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      
      <div
        style={{
          background: 'var(--light-bg)',
          height: '400px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: '16px',
          color: 'var(--text-light)',
        }}
      >
        <i className="bi bi-map" style={{ fontSize: '48px' }} />
        <p style={{ fontSize: '16px', fontWeight: 500 }}>
          2 Rue des Lilas, 75020 Paris, France
        </p>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  )
}
