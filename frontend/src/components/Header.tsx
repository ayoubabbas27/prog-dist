import { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navLinks = [
  { label: "Home", path: "/" },
  { label: "About", path: "/about" },
  {
    label: "Events",
    path: "/events",
  },
  { label: "Contact", path: "/contact" },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { isAuthenticated, logout, user } = useAuth();
  const dashboardTarget = user?.role === 'admin' ? '/dashboard' : '/dashboard/events';
  const isHome = location.pathname === "/";

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const isTransparent = !scrolled && isHome;
  const headerBg = isTransparent ? "transparent" : "#fff";
  const linkColor = isTransparent ? "rgba(255,255,255,0.85)" : undefined;

  return (
    <>
      <header
        className={`site-header ${scrolled ? "scrolled" : isHome ? "" : "scrolled"}`}
        style={{ background: headerBg }}
      >
        <div className="container">
          <div className="header-inner">
            <Link to="/" className="site-logo">
              <span style={{ color: isTransparent ? "#fff" : undefined }}>
                Yoev<em>nt</em>
              </span>
            </Link>

            <nav className="main-nav">
              <ul>
                {navLinks.map((link) => (
                  <li key={link.path}>
                    <NavLink
                      to={link.path}
                      className={({ isActive }) => (isActive ? "active" : "")}
                      end={link.path === "/"}
                      style={{ color: linkColor }}
                    >
                      {link.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="header-actions">
              {isAuthenticated ? (
                <>
                  <Link
                    to={dashboardTarget}
                    className="primary__btn"
                    style={{ padding: "10px 20px", fontSize: "14px" }}
                  >
                    <i className="bi bi-grid-1x2" /> Dashboard
                  </Link>
                  <button
                    onClick={logout}
                    style={{
                      fontSize: "13px",
                      color: isTransparent
                        ? "rgba(255,255,255,0.7)"
                        : "var(--text-light)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontFamily: "var(--body-font)",
                      fontWeight: 500,
                    }}
                  >
                    <i
                      className="bi bi-box-arrow-left"
                      style={{ marginRight: "4px" }}
                    />
                    Déconnexion
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="outline__btn"
                    style={{
                      padding: "9px 20px",
                      fontSize: "14px",
                      borderColor: isTransparent
                        ? "rgba(255,255,255,0.4)"
                        : undefined,
                      color: isTransparent ? "#fff" : undefined,
                    }}
                  >
                    Connexion
                  </Link>
                  <Link
                    to="/events/1"
                    className="primary__btn"
                    style={{ padding: "10px 20px", fontSize: "14px" }}
                  >
                    Get Ticket
                  </Link>
                </>
              )}
              <button
                className="mobile-menu-btn"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
              >
                <span style={isTransparent ? { background: "#fff" } : {}} />
                <span style={isTransparent ? { background: "#fff" } : {}} />
                <span style={isTransparent ? { background: "#fff" } : {}} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div
        className={`mobile-nav-overlay ${mobileOpen ? "open" : ""}`}
        onClick={() => setMobileOpen(false)}
      />
      <nav className={`mobile-nav ${mobileOpen ? "open" : ""}`}>
        <button
          className="mobile-nav-close"
          onClick={() => setMobileOpen(false)}
        >
          <i className="bi bi-x" />
        </button>
        <Link
          to="/"
          className="site-logo"
          style={{ marginBottom: "32px", display: "block" }}
        >
          <span>
            Yoev<em>nt</em>
          </span>
        </Link>
        <ul style={{ flexDirection: "column" }}>
          {navLinks.map((link) => (
            <li key={link.path}>
              <NavLink
                to={link.path}
                className={({ isActive }) => (isActive ? "active" : "")}
                end={link.path === "/"}
              >
                {link.label}
              </NavLink>
            </li>
          ))}
          {isAuthenticated && (
            <li>
              <Link to={dashboardTarget}>Dashboard</Link>
            </li>
          )}
        </ul>
        <div
          style={{
            marginTop: "32px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          {isAuthenticated ? (
            <button
              className="outline__btn"
              onClick={logout}
              style={{ width: "100%", justifyContent: "center" }}
            >
              <i className="bi bi-box-arrow-left" /> Déconnexion
            </button>
          ) : (
            <>
              <Link
                to="/login"
                className="outline__btn"
                style={{ width: "100%", justifyContent: "center" }}
              >
                Connexion
              </Link>
              <Link
                to="/events/1"
                className="primary__btn"
                style={{ width: "100%", justifyContent: "center" }}
              >
                Get Ticket
              </Link>
            </>
          )}
        </div>
      </nav>
    </>
  );
}
