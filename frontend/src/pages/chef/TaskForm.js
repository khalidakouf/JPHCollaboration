import React, { useEffect, useState } from 'react';
import { api } from '../../api';

const PRIORITIES = [
  { value: 'low', label: 'Basse' },
  { value: 'medium', label: 'Moyenne' },
  { value: 'high', label: 'Haute' },
  { value: 'urgent', label: 'Urgente' },
];

const STATUSES = [
  { value: 'todo', label: 'À faire' },
  { value: 'in_progress', label: 'En cours' },
  { value: 'done', label: 'Terminé' },
];

const emptyForm = {
  title: '',
  description: '',
  priority: 'medium',
  assignee: '',
  dueDate: '',
  status: 'todo',
};

export default function TaskForm({
  show,
  task,
  projectId,
  onClose,
  onSubmit,
  error,
}) {
  const [form, setForm] = useState(emptyForm);
  const [users, setUsers] = useState([]);
  const isEdit = Boolean(task);

  useEffect(() => {
    api
      .getUsers()
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setUsers(list.filter((u) => u.isActive !== false));
      })
      .catch(() => setUsers([]));
  }, []);

  useEffect(() => {
    if (!show) return;
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'medium',
        assignee: task.assignee?._id || task.assignee || '',
        dueDate: task.dueDate
          ? new Date(task.dueDate).toISOString().slice(0, 10)
          : '',
        status: task.status || 'todo',
      });
    } else {
      setForm(emptyForm);
    }
  }, [show, task]);

  if (!show) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !projectId) return;

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      status: form.status,
      project: projectId,
      assignee: form.assignee || null,
      dueDate: form.dueDate ? form.dueDate : null,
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
        <h3>{isEdit ? 'Modifier la tâche' : 'Nouvelle tâche'}</h3>
        {error && <div className="alert-glass error mb-3">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label" htmlFor="title">
                Titre *
              </label>
              <input
                id="title"
                name="title"
                className="form-control nexus-input"
                value={form.title}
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
            <div className="col-md-6">
              <label className="form-label" htmlFor="priority">
                Priorité
              </label>
              <select
                id="priority"
                name="priority"
                className="form-select nexus-input"
                value={form.priority}
                onChange={handleChange}
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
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
              <label className="form-label" htmlFor="assignee">
                Assigné à
              </label>
              <select
                id="assignee"
                name="assignee"
                className="form-select nexus-input"
                value={form.assignee}
                onChange={handleChange}
              >
                <option value="">-- Aucun assigné --</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.firstName} {u.lastName} ({u.role})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="dueDate">
                Échéance
              </label>
              <input
                id="dueDate"
                name="dueDate"
                type="date"
                className="form-control nexus-input"
                value={form.dueDate}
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
