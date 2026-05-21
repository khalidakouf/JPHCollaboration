import React, { useEffect, useState } from 'react';
import { api } from '../../api';

const emptyForm = {
  name: '',
  description: '',
  memberIds: [],
};

export default function TeamForm({ show, onClose, onSuccess, error }) {
  const [form, setForm] = useState(emptyForm);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (!show) return;
    api
      .getUsers()
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setUsers(list.filter((u) => u.isActive !== false));
      })
      .catch(() => setUsers([]));
    setForm(emptyForm);
  }, [show]);

  if (!show) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleMembersChange = (e) => {
    const selected = Array.from(e.target.selectedOptions, (opt) => opt.value);
    setForm((f) => ({ ...f, memberIds: selected }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSuccess({
      name: form.name.trim(),
      description: form.description.trim(),
      memberIds: form.memberIds,
    });
  };

  return (
    <div className="nexus-modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="nexus-modal glass-panel"
        onClick={(ev) => ev.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <h3>Créer une équipe</h3>
        {error && <div className="alert-glass error mb-3">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label" htmlFor="teamName">
                Nom *
              </label>
              <input
                id="teamName"
                name="name"
                className="form-control nexus-input"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="teamDesc">
                Description
              </label>
              <textarea
                id="teamDesc"
                name="description"
                className="form-control nexus-input"
                rows={3}
                value={form.description}
                onChange={handleChange}
              />
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="teamMembers">
                Membres (Ctrl+clic pour sélection multiple)
              </label>
              <select
                id="teamMembers"
                name="memberIds"
                className="form-select nexus-input"
                multiple
                size={6}
                value={form.memberIds}
                onChange={handleMembersChange}
              >
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.firstName} {u.lastName} ({u.role})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-admin" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="btn-admin primary">
              Créer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
