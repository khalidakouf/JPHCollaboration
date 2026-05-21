import React, { useEffect, useState } from 'react';

const ROLES = [
  { value: 'admin', label: 'Admin' },
  { value: 'team_lead', label: 'Chef de Projet' },
  { value: 'employée', label: 'Employée' },
  { value: 'stagiaire', label: 'Stagiaire' },
];

const emptyForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  role: 'stagiaire',
  password: '',
  isActive: true,
};

export default function UserForm({ show, user, onClose, onSubmit, error }) {
  const [form, setForm] = useState(emptyForm);
  const isEdit = Boolean(user);

  useEffect(() => {
    if (!show) return;
    if (user) {
      setForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        role: user.role || 'stagiaire',
        password: '',
        isActive: user.isActive !== false,
      });
    } else {
      setForm(emptyForm);
    }
  }, [show, user]);

  if (!show) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({
      ...f,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { firstName, lastName, email, phone, role, password, isActive } = form;
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !phone.trim() || !role) {
      return;
    }
    if (!isEdit && (!password || password.length < 6)) {
      return;
    }
    if (isEdit) {
      onSubmit({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role,
        isActive,
      });
    } else {
      onSubmit({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role,
        password,
      });
    }
  };

  return (
    <div className="nexus-modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="nexus-modal glass-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <h3>{isEdit ? 'Modifier l\'utilisateur' : 'Ajouter un utilisateur'}</h3>
        {error && <div className="alert-glass error mb-3">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label" htmlFor="firstName">
                Prénom *
              </label>
              <input
                id="firstName"
                name="firstName"
                className="form-control nexus-input"
                value={form.firstName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="lastName">
                Nom *
              </label>
              <input
                id="lastName"
                name="lastName"
                className="form-control nexus-input"
                value={form.lastName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="email">
                Email *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-control nexus-input"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="phone">
                Téléphone *
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                className="form-control nexus-input"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="role">
                Rôle *
              </label>
              <select
                id="role"
                name="role"
                className="form-select nexus-input"
                value={form.role}
                onChange={handleChange}
                required
              >
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
            {!isEdit && (
              <div className="col-12">
                <label className="form-label" htmlFor="password">
                  Mot de passe *
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  className="form-control nexus-input"
                  value={form.password}
                  onChange={handleChange}
                  minLength={6}
                  required
                />
              </div>
            )}
            {isEdit && (
              <div className="col-12">
                <div className="form-check">
                  <input
                    id="isActive"
                    name="isActive"
                    type="checkbox"
                    className="form-check-input"
                    checked={form.isActive}
                    onChange={handleChange}
                  />
                  <label className="form-check-label" htmlFor="isActive">
                    Compte actif
                  </label>
                </div>
              </div>
            )}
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
