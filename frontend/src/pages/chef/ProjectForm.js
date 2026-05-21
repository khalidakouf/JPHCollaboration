import React, { useEffect, useState } from 'react';
import { api } from '../../api';

const STATUSES = [
  { value: 'planning', label: 'Planning' },
  { value: 'active', label: 'Active' },
  { value: 'on_hold', label: 'On Hold' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const emptyForm = {
  name: '',
  description: '',
  status: 'active',
  startDate: '',
  endDate: '',
  color: '#7c3aed',
  team: '',
};

export default function ProjectForm({ show, project, onClose, onSubmit, error }) {
  const [form, setForm] = useState(emptyForm);
  const [teams, setTeams] = useState([]);
  const isEdit = Boolean(project);

  useEffect(() => {
    if (!show) return;
    api
      .getTeams()
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setTeams(list);
      })
      .catch(() => setTeams([]));
  }, [show]);

  useEffect(() => {
    if (!show) return;
    if (project) {
      setForm({
        name: project.name || '',
        description: project.description || '',
        status: project.status || 'active',
        startDate: project.startDate
          ? new Date(project.startDate).toISOString().slice(0, 10)
          : '',
        endDate: project.endDate
          ? new Date(project.endDate).toISOString().slice(0, 10)
          : '',
        color: project.color || '#7c3aed',
        team: project.team?._id || project.team || '',
      });
    } else {
      setForm({ ...emptyForm, team: '' });
    }
  }, [show, project]);

  if (!show) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      status: form.status,
      color: form.color,
      startDate: form.startDate ? form.startDate : null,
      endDate: form.endDate ? form.endDate : null,
      team: form.team || null,
    };

    onSubmit(payload);
  };

  return (
    <div className="nexus-modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="nexus-modal glass-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <h3>{isEdit ? 'Modifier le projet' : 'Nouveau projet'}</h3>
        {error && <div className="alert-glass error mb-3">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label" htmlFor="name">
                Nom *
              </label>
              <input
                id="name"
                name="name"
                className="form-control nexus-input"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="description">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                className="form-control nexus-input"
                rows={3}
                value={form.description}
                onChange={handleChange}
              />
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="team">
                Équipe
              </label>
              {teams.length === 0 ? (
                <p className="text-muted" style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>
                  Aucune équipe disponible — contactez l&apos;administrateur
                </p>
              ) : (
                <select
                  id="team"
                  name="team"
                  className="form-select nexus-input"
                  value={form.team}
                  onChange={handleChange}
                >
                  <option value="">Aucune équipe</option>
                  {teams.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="status">
                Statut
              </label>
              <select
                id="status"
                name="status"
                className="form-select nexus-input"
                value={form.status}
                onChange={handleChange}
              >
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label">Couleur</label>
              <div className="color-picker-row">
                <input
                  type="color"
                  name="color"
                  value={form.color}
                  onChange={handleChange}
                />
                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  {form.color}
                </span>
              </div>
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="startDate">
                Date de début
              </label>
              <input
                id="startDate"
                name="startDate"
                type="date"
                className="form-control nexus-input"
                value={form.startDate}
                onChange={handleChange}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="endDate">
                Date de fin
              </label>
              <input
                id="endDate"
                name="endDate"
                type="date"
                className="form-control nexus-input"
                value={form.endDate}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-admin" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="btn-admin primary">
              {isEdit ? 'Enregistrer' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
