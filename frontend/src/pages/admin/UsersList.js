import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import UserForm from './UserForm';
import TeamForm from './TeamForm';
import ResetPasswordModal from './ResetPasswordModal';
import './admin.css';

const ROLE_LABELS = {
  admin: 'Admin',
  team_lead: 'Chef de Projet',
  employée: 'Employée',
  stagiaire: 'Stagiaire',
  collaborator: 'Stagiaire',
};

const ROLE_FILTER_OPTIONS = [
  { value: 'all', label: 'Tous' },
  { value: 'admin', label: 'Admin' },
  { value: 'team_lead', label: 'Chef de Projet' },
  { value: 'employée', label: 'Employée' },
  { value: 'stagiaire', label: 'Stagiaire' },
];

export default function UsersList() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [resetUser, setResetUser] = useState(null);
  const [formError, setFormError] = useState('');
  const [resetError, setResetError] = useState('');
  const [teamFormOpen, setTeamFormOpen] = useState(false);
  const [teamFormError, setTeamFormError] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getUsers();
      setUsers(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      const name = `${u.firstName} ${u.lastName}`.toLowerCase();
      return name.includes(q) || u.email.toLowerCase().includes(q);
    });
  }, [users, roleFilter, search]);

  const handleCreate = () => {
    setEditingUser(null);
    setFormError('');
    setFormOpen(true);
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormError('');
    setFormOpen(true);
  };

  const handleFormSubmit = async (data) => {
    setFormError('');
    try {
      if (editingUser) {
        await api.updateUser(editingUser._id, data);
      } else {
        await api.createUser(data);
      }
      setFormOpen(false);
      setEditingUser(null);
      await loadUsers();
    } catch (e) {
      setFormError(e.message);
    }
  };

  const handleDelete = async (user) => {
    if (user._id === currentUser?._id) {
      alert('Vous ne pouvez pas supprimer votre propre compte.');
      return;
    }
    const name = `${user.firstName} ${user.lastName}`;
    if (!window.confirm(`Supprimer l'utilisateur « ${name} » ?`)) return;
    try {
      await api.deleteUser(user._id);
      setUsers((prev) => prev.filter((u) => u._id !== user._id));
    } catch (e) {
      alert(e.message);
    }
  };

  const handleCreateTeam = async (data) => {
    setTeamFormError('');
    try {
      await api.createTeam(data);
      setTeamFormOpen(false);
      alert('Équipe créée avec succès.');
    } catch (e) {
      setTeamFormError(e.message);
    }
  };

  const handleResetPassword = async (password) => {
    setResetError('');
    try {
      await api.resetUserPassword(resetUser._id, password);
      setResetUser(null);
      alert('Mot de passe mis à jour avec succès.');
    } catch (e) {
      setResetError(e.message);
    }
  };

  return (
    <div className="page-content admin-page">
      <header className="page-header">
        <div>
          <h2>Gestion des utilisateurs</h2>
          <p>Administration des comptes et des rôles</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn-admin" onClick={() => { setTeamFormError(''); setTeamFormOpen(true); }}>
            + Créer une équipe
          </button>
          <button type="button" className="btn-admin primary" onClick={handleCreate}>
            + Ajouter utilisateur
          </button>
        </div>
      </header>

      {error && <div className="alert-glass error">{error}</div>}

      <div className="admin-toolbar glass-panel mb-3 p-3">
        <input
          type="search"
          className="form-control nexus-input"
          placeholder="Rechercher par nom ou email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="form-select nexus-input"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          style={{ maxWidth: '180px' }}
        >
          {ROLE_FILTER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="glass-panel admin-table-wrap">
        {loading ? (
          <p className="p-4 loading-text">Chargement…</p>
        ) : (
          <table className="table admin-table mb-0">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>Rôle</th>
                <th>Téléphone</th>
                <th>Équipes</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-4" style={{ color: 'var(--text-muted)' }}>
                    Aucun utilisateur trouvé
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <strong>
                        {u.firstName} {u.lastName}
                      </strong>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`role-badge-pill ${u.role}`}>
                        {ROLE_LABELS[u.role] || u.role}
                      </span>
                    </td>
                    <td>{u.phone || '—'}</td>
                    <td>
                      <span className="teams-hint">
                        {u.teamsInfo?.length
                          ? u.teamsInfo.map((t) => t.name).join(', ')
                          : '—'}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${u.isActive ? 'active' : 'inactive'}`}>
                        {u.isActive ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-actions">
                        <button
                          type="button"
                          className="btn-admin"
                          onClick={() => handleEdit(u)}
                        >
                          Modifier
                        </button>
                        <button
                          type="button"
                          className="btn-admin"
                          onClick={() => {
                            setResetError('');
                            setResetUser(u);
                          }}
                        >
                          Mot de passe
                        </button>
                        <button
                          type="button"
                          className="btn-admin danger"
                          onClick={() => handleDelete(u)}
                          disabled={u._id === currentUser?._id}
                          title={
                            u._id === currentUser?._id
                              ? 'Impossible de supprimer votre compte'
                              : ''
                          }
                        >
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      <UserForm
        show={formOpen}
        user={editingUser}
        onClose={() => {
          setFormOpen(false);
          setEditingUser(null);
          setFormError('');
        }}
        onSubmit={handleFormSubmit}
        error={formError}
      />

      <ResetPasswordModal
        show={Boolean(resetUser)}
        user={resetUser}
        onClose={() => {
          setResetUser(null);
          setResetError('');
        }}
        onSubmit={handleResetPassword}
        error={resetError}
      />

      <TeamForm
        show={teamFormOpen}
        onClose={() => {
          setTeamFormOpen(false);
          setTeamFormError('');
        }}
        onSuccess={handleCreateTeam}
        error={teamFormError}
      />
    </div>
  );
}
