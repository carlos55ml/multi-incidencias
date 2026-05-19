import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Layout() {
  const { user, tenant, logout } = useAuth();

  return (
    <div className="layout">
      <header className="header">
        <div>
          <strong>Multi-Incidencias</strong>
          {tenant && (
            <span className="tenant-badge" style={{ marginLeft: "0.75rem" }}>
              {tenant.name}
            </span>
          )}
        </div>
        <nav>
          <NavLink to="/form">Nuevo Envío</NavLink>
          <NavLink to="/submissions">Envíos</NavLink>
          <span style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
            {user?.email}
          </span>
          <button type="button" className="secondary" onClick={logout}>
            Salir
          </button>
        </nav>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
