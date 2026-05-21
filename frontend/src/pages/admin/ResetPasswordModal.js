import React, { useState } from 'react';

export default function ResetPasswordModal({ show, user, onClose, onSubmit, error }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [localError, setLocalError] = useState('');

  if (!show || !user) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError('');
    if (password.length < 6) {
      setLocalError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    if (password !== confirm) {
      setLocalError('Les mots de passe ne correspondent pas');
      return;
    }
    onSubmit(password);
    setPassword('');
    setConfirm('');
  };

  const handleClose = () => {
    setPassword('');
    setConfirm('');
    setLocalError('');
    onClose();
  };

  const displayError = localError || error;

  return (
    <div className="nexus-modal-backdrop" onClick={handleClose} role="presentation">
      <div
        className="nexus-modal glass-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <h3>Réinitialiser le mot de passe</h3>
        <p className="text-muted mb-3" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          {user.firstName} {user.lastName} — {user.email}
        </p>
        {displayError && <div className="alert-glass error mb-3">{displayError}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label" htmlFor="newPassword">
              Nouveau mot de passe *
            </label>
            <input
              id="newPassword"
              type="password"
              className="form-control nexus-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="confirmPassword">
              Confirmer le mot de passe *
            </label>
            <input
              id="confirmPassword"
              type="password"
              className="form-control nexus-input"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              minLength={6}
              required
            />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-admin" onClick={handleClose}>
              Annuler
            </button>
            <button type="submit" className="btn-admin primary">
              Réinitialiser
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
