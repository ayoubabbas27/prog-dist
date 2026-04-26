import { Link } from 'react-router-dom'

interface BreadcrumbProps {
  title: string
  current: string
  parent?: { label: string; path: string }
}

export default function Breadcrumb({ title, current, parent }: BreadcrumbProps) {
  return (
    <div className="breadcrumb-section">
      <div className="container">
        <div className="breadcrumb-inner">
          <h1 className="breadcrumb-title fade-up">{title}</h1>
          <nav className="breadcrumb-nav fade-up fade-up-delay-1">
            <Link to="/">Home</Link>
            <span>/</span>
            {parent && (
              <>
                <Link to={parent.path}>{parent.label}</Link>
                <span>/</span>
              </>
            )}
            <p>{current}</p>
          </nav>
        </div>
      </div>
    </div>
  )
}
