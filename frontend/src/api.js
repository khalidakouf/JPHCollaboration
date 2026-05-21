const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const getToken = () => localStorage.getItem('nexus_token');

export const api = {
  async request(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${API_URL}${path}`, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Erreur réseau');
    return data;
  },

  login: (email, password) =>
    api.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  me: () => api.request('/auth/me'),

  dashboardStats: () => api.request('/tasks/stats/dashboard'),

  getProjects: () => api.request('/projects'),

  getMyProjects: () => api.request('/projects/my'),

  getProject: (id) => api.request(`/projects/${id}`),

  createProject: (data) =>
    api.request('/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateProject: (id, data) =>
    api.request(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteProject: (id) =>
    api.request(`/projects/${id}`, { method: 'DELETE' }),

  getTeams: () => api.request('/teams'),

  createTeam: (data) =>
    api.request('/teams', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getTasksByProject: (projectId) => api.request(`/tasks/project/${projectId}`),

  getTask: (id) => api.request(`/tasks/${id}`),

  createTask: (data) =>
    api.request('/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateTask: (id, data) =>
    api.request(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteTask: (id) =>
    api.request(`/tasks/${id}`, { method: 'DELETE' }),

  updateTaskStatus: (taskId, status, order) =>
    api.request(`/tasks/${taskId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, order }),
    }),

  getUsers: () => api.request('/users'),

  createUser: (data) =>
    api.request('/users', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateUser: (id, data) =>
    api.request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteUser: (id) =>
    api.request(`/users/${id}`, { method: 'DELETE' }),

  resetUserPassword: (id, password) =>
    api.request(`/users/${id}/password`, {
      method: 'PATCH',
      body: JSON.stringify({ password }),
    }),
};
