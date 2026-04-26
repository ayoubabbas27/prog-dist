import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function Footer() {
  const [email, setEmail] = useState('')

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          
          <div className="footer-brand">
            <div className="footer-logo">Yoev<em>nt</em></div>
            <p className="footer-desc">
              Pellentesque nec tempor sapien. Pellentesque vel placerat nibh.
              Suspendisse venenatis — connecting creative minds worldwide.
            </p>
            <div className="footer-subscribe">
              <input
                type="email"
                placeholder="Enter Your Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="button" aria-label="Subscribe">
                <i className="bi bi-send" />
              </button>
            </div>
          </div>

          
          <div>
            <h6 className="footer-col-title">Useful Links</h6>
            <ul className="footer-links">
              <li><Link to="/about">About Events</Link></li>
              <li><Link to="/events">Future Events</Link></li>
              <li><Link to="/events">Top Speakers</Link></li>
              <li><Link to="/contact">FAQ Pages</Link></li>
              <li><Link to="/events/1">Get Ticket</Link></li>
            </ul>
          </div>

          
          <div>
            <h6 className="footer-col-title">Contact Info</h6>
            <div className="footer-contact-item">
              <i className="bi bi-geo-alt" />
              <p>2 Rue des Lilas, 75020 Paris, France</p>
            </div>
            <div className="footer-contact-item">
              <i className="bi bi-telephone" />
              <a href="tel:+33142721234">+33 1 42 72 12 34</a>
            </div>
            <div className="footer-contact-item">
              <i className="bi bi-envelope" />
              <a href="mailto:info@email.com">info@email.com</a>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          <div className="footer-bottom-inner">
            <p className="footer-copy">
              © 2026 <a href="#">yoevnt</a>. All Rights Reserved.
            </p>
            <div className="footer-social">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                <i className="bi bi-facebook" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <i className="bi bi-linkedin" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">
                <i className="bi bi-twitter-x" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                <i className="bi bi-instagram" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
