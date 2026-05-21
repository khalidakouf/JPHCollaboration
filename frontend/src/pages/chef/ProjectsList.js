import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import ProjectForm from './ProjectForm';
import './chef.css';

const STATUS_LABELS = {
  planning: 'Planning',
  active: 'Active',
  on_hold: 'On Hold',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const STATUS_FILTERS = [
  { value: 'all', label: 'Tous' },
  { value: 'planning', label: 'Planning' },
  { value: 'active', label: 'Active' },
  { value: 'on_hold', label: 'On Hold' },
  { value: 'completed', label: 'Completed' },
];

async function attachProgress(projects) {
  return Promise.all(
    projects.map(async (p) => {
      try {
        const tasks = await api.getTasksByProject(p._id);
        const total = tasks.length;
        const done = tasks.filter((t) => t.status === 'done').length;
        const progress = total ? Math.round((done / total) * 100) : 0;
        return { ...p, progress, taskTotal: total, taskDone: done };
      } catch {
        return { ...p, progress: 0, taskTotal: 0, taskDone: 0 };
      }
    })
  );
}

export default function ProjectsList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const canManage = user?.role === 'admin' || user?.role === 'team_lead';

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formError, setFormError] = useState('');

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data =
        user?.role === 'admin'
          ? await api.getProjects()
          : await api.getMyProjects();
      const withProgress = await attachProgress(data);
      setProjects(withProgress);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [user?.role]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const filteredProjects = useMemo(() => {
    if (statusFilter === 'all') return projects;
    return projects.filter((p) => p.status === statusFilter);
  }, [projects, statusFilter]);

  const handleCreate = () => {
    setEditingProject(null);
    setFormError('');
    setFormOpen(true);
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setFormError('');
    setFormOpen(true);
  };

  const handleFormSubmit = async (data) => {
    setFormError('');
    try {
      if (editingProject) {
        await api.updateProject(editingProject._id, data);
      } else {
        await api.createProject(data);
      }
      setFormOpen(false);
      setEditingProject(null);
      await loadProjects();
    } catch (e) {
      setFormError(e.message);
    }
  };

  const handleDelete = async (project) => {
    if (!window.confirm(`Supprimer le projet « ${project.name} » et toutes ses tâches ?`)) {
      return;
    }
    try {
      await api.deleteProject(project._id);
      setProjects((prev) => prev.filter((p) => p._id !== project._id));
    } catch (e) {
      alert(e.message);
    }
  };

  const canModify = (project) =>
    user?.role === 'admin' ||
    project.createdBy?._id === user?._id ||
    project.createdBy === user?._id;

  return (
    <div className="page-content chef-page">
      <header className="page-header">
        <div>
          <h2>Mes Projets</h2>
          <p>
            {user?.role === 'admin'
              ? 'Tous les projets de la plateforme'
              : 'Projets que vous avez créés'}
          </p>
        </div>
        {canManage && (
          <button type="button" className="btn-admin primary" onClick={handleCreate}>
            + Nouveau Projet
          </button>
        )}
      </header>

      {error && <div className="alert-glass error">{error}</div>}

      <div className="chef-toolbar glass-panel p-3">
        <select
          className="form-select nexus-input"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ maxWidth: '200px' }}
        >
          {STATUS_FILTERS.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="loading-text">Chargement des projets…</p>
      ) : filteredProjects.length === 0 ? (
        <div className="glass-panel p-4" style={{ color: 'var(--text-muted)' }}>
          Aucun projet trouvé.
        </div>
      ) : (
        <div className="projects-grid">
          {filteredProjects.map((p) => (
            <article key={p._id} className="project-card glass-panel">
              <div className="project-card-header">
                <div
                  className="project-color-bar"
                  style={{ background: p.color || '#7c3aed' }}
                />
                <div style={{ flex: 1 }}>
                  <h3>{p.name}</h3>
                  <span className={`status-badge-project ${p.status}`}>
                    {STATUS_LABELS[p.status] || p.status}
                  </span>
                </div>
              </div>
              <p className="project-card-desc">
                {p.description || 'Aucune description'}
              </p>
              {p.endDate && (
                <p className="project-deadline">
                  Échéance :{' '}
                  {new Date(p.endDate).toLocaleDateString('fr-FR')}
                </p>
              )}
              <div className="progress-wrap">
                <div className="progress-label">
                  <span>Progression</span>
                  <span>
                    {p.taskDone}/{p.taskTotal} — {p.progress}%
                  </span>
                </div>
                <div className="progress-bar-nexus">
                  <div className="fill" style={{ width: `${p.progress}%` }} />
                </div>
              </div>
              <div className="project-card-actions">
                <button
                  type="button"
                  className="btn-admin primary"
                  onClick={() => navigate(`/kanban?project=${p._id}`)}
                >
                  Ouvrir Kanban
                </button>
                {canModify(p) && (
                  <>
                    <button
                      type="button"
                      className="btn-admin"
                      onClick={() => handleEdit(p)}
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      className="btn-admin danger"
                      onClick={() => handleDelete(p)}
                    >
                      Supprimer
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <ProjectForm
        show={formOpen}
        project={editingProject}
        onClose={() => {
          setFormOpen(false);
          setEditingProject(null);
          setFormError('');
        }}
        onSubmit={handleFormSubmit}
        error={formError}
      />
    </div>
  );
}
