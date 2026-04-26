import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPwd, setShowPwd] = useState(false)

  if (isAuthenticated) {
    navigate('/dashboard', { replace: true })
    return null
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const result = await login(email, password)
    setLoading(false)
    if (result.ok) {
      navigate('/dashboard')
    } else {
      setError(result.error || 'Connexion échouée.')
    }
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <div className="login-page">
      
      <div className="login-left">
        <div className="login-left__inner">
          <Link to="/" className="login-logo">Yoev<em>nt</em></Link>
          <div className="login-left__content">
            <div className="login-left__badge">
              <span className="hero-oc__badge-dot" />
              Espace Administration
            </div>
            <h1 className="login-left__title">
              Gérez vos<br />
              <span>événements</span><br />
              en toute simplicité
            </h1>
            <p className="login-left__desc">
              Tableau de bord complet pour la gestion des événements,
              participants et inscriptions — en temps réel.
            </p>
            <div className="login-left__stats">
              {[
                { num: '6', label: 'Événements actifs' },
                { num: '8', label: 'Participants' },
                { num: '10', label: 'Inscriptions' },
              ].map((s) => (
                <div className="login-stat" key={s.label}>
                  <div className="login-stat__num">{s.num}</div>
                  <div className="login-stat__label">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      
      <div className="login-right">
        <div className="login-form-wrap">
          <div className="login-form-header">
            <h2>Connexion</h2>
            <p>Entrez vos identifiants pour accéder au dashboard</p>
          </div>

          {error && (
            <div className="login-error">
              <i className="bi bi-exclamation-circle" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="email">Adresse Email</label>
              <div className="input-icon-wrap">
                <i className="bi bi-envelope input-icon" />
                <input
                  id="email"
                  type="email"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Mot de passe</label>
              <div className="input-icon-wrap">
                <i className="bi bi-lock input-icon" />
                <input
                  id="password"
                  type={showPwd ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="input-toggle-pwd"
                  onClick={() => setShowPwd(!showPwd)}
                  aria-label={showPwd ? 'Masquer' : 'Afficher'}
                >
                  <i className={`bi ${showPwd ? 'bi-eye-slash' : 'bi-eye'}`} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="primary__btn"
              disabled={loading}
              style={{ width: '100%', justifyContent: 'center', padding: '15px', fontSize: '16px' }}
            >
              {loading ? (
                <><i className="bi bi-arrow-clockwise spin" /> Connexion en cours...</>
              ) : (
                <><i className="bi bi-box-arrow-in-right" /> Se connecter</>
              )}
            </button>
          </form>

          <p className="login-back">
            <Link to="/"><i className="bi bi-arrow-left" /> Retour au site</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
