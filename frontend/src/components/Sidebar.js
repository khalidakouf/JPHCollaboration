import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '◉' },
  { to: '/kanban', label: 'Kanban', icon: '▦' },
];

const adminNavItems = [
  { to: '/admin/users', label: 'Gestion Utilisateurs', icon: '👤' },
];

const chefNavItems = [
  { to: '/chef/projects', label: 'Mes Projets', icon: '📁' },
];

export default function Sidebar() {
  const { darkMode, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  return (
    <aside className="nexus-sidebar glass-panel">
      <div className="sidebar-brand">
        <span className="brand-icon">JPH</span>
        <div>
          <h1>JPHCollaboration</h1>
          <small>Collaboration</small>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
        {user?.role === 'admin' &&
          adminNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        {(user?.role === 'admin' || user?.role === 'team_lead') &&
          chefNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
      </nav>

      <div className="sidebar-footer">
        <button
          type="button"
          className="btn-theme"
          onClick={toggleTheme}
          aria-label="Basculer le thème"
        >
          {darkMode ? '☀️ Mode clair' : '🌙 Mode sombre'}
        </button>
        {user && (
          <div className="user-block">
            <div className="user-avatar">
              {user.firstName?.[0]}
              {user.lastName?.[0]}
            </div>
            <div className="user-info">
              <strong>
                {user.firstName} {user.lastName}
              </strong>
              <span className="role-badge">{user.role}</span>
            </div>
            <button type="button" className="btn-logout" onClick={logout}>
              Déconnexion
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
