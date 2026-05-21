import React, { useEffect, useState } from 'react';
import { api } from '../api';

const statCards = [
  { key: 'todo', label: 'À faire', color: 'var(--purple)' },
  { key: 'inProgress', label: 'En cours', color: 'var(--accent)' },
  { key: 'done', label: 'Terminées', color: '#22c55e' },
  { key: 'overdue', label: 'En retard', color: '#ef4444' },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .dashboardStats()
      .then(setStats)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="page-content">
      <header className="page-header">
        <h2>Tableau de bord</h2>
        <p>Vue d&apos;ensemble de l&apos;activité de l&apos;équipe</p>
      </header>

      {error && <div className="alert-glass">{error}</div>}

      <div className="stats-grid">
        {statCards.map((card) => (
          <div key={card.key} className="stat-card glass-panel">
            <div
              className="stat-indicator"
              style={{ background: card.color }}
            />
            <div>
              <span className="stat-value">
                {stats ? (stats[card.key] ?? 0) : '—'}
              </span>
              <span className="stat-label">{card.label}</span>
            </div>
          </div>
        ))}
      </div>

      {stats && (
        <div className="glass-panel welcome-card">
          <h3>Bienvenue sur Nexus</h3>
          <p>
            {stats.total} tâches au total dont{' '}
            <strong>{stats.overdue}</strong> en retard. Consultez le{' '}
            <strong>Kanban</strong> pour gérer le flux de travail.
          </p>
        </div>
      )}
    </div>
  );
}
