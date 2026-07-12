import { NavLink, Outlet } from 'react-router-dom';

const navItems = [
  { to: '/dashboard', label: 'Inicio' },
  { to: '/eventos', label: 'Eventos' },
  { to: '/participantes', label: 'Participantes' },
  { to: '/inscripciones', label: 'Inscripciones' },
];

export default function AppLayout() {
  return (
    <div className="app-shell">
      <nav className="navbar navbar-expand-lg navbar-dark campus-navbar sticky-top shadow-sm">
        <div className="container-fluid px-lg-4">
          <NavLink className="navbar-brand d-flex align-items-center gap-2" to="/dashboard">
            <span className="brand-mark" aria-hidden="true">CF</span>
            <span>
              <strong>CampusFlow</strong>
              <small className="d-block brand-subtitle">Eventos universitarios</small>
            </span>
          </NavLink>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#campusNavigation"
            aria-controls="campusNavigation"
            aria-expanded="false"
            aria-label="Mostrar navegación"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="campusNavigation">
            <ul className="navbar-nav ms-auto gap-lg-2 py-2 py-lg-0">
              {navItems.map((item) => (
                <li className="nav-item" key={item.to}>
                  <NavLink
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                    to={item.to}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </nav>

      <main className="container-fluid main-content px-3 px-lg-4 py-4">
        <Outlet />
      </main>

      <footer className="app-footer text-center py-3">
        CampusFlow · Proyecto final de Desarrollo de Aplicaciones Web
      </footer>
    </div>
  );
}
