import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import TaskForm from '../pages/chef/TaskForm';
import '../pages/chef/chef.css';

const COLUMNS = [
  { id: 'todo', title: 'À faire', accent: '#6366f1' },
  { id: 'in_progress', title: 'En cours', accent: '#7c3aed' },
  { id: 'done', title: 'Terminé', accent: '#22c55e' },
];

const PRIORITY_LABELS = {
  low: 'Basse',
  medium: 'Moyenne',
  high: 'Haute',
  urgent: 'Urgente',
};

function TaskCard({ task, onDragStart }) {
  const overdue =
    task.dueDate &&
    task.status !== 'done' &&
    new Date(task.dueDate) < new Date();

  const initials = task.assignee
    ? `${task.assignee.firstName?.[0] || ''}${task.assignee.lastName?.[0] || ''}`
    : null;

  return (
    <article
      className={`kanban-card glass-panel ${overdue ? 'overdue' : ''}`}
      draggable
      onDragStart={(e) => onDragStart(e, task)}
    >
      <div className="task-card-top">
        <h4>{task.title}</h4>
        <span className={`priority-badge-kanban ${task.priority}`}>
          {PRIORITY_LABELS[task.priority] || task.priority}
        </span>
      </div>
      {task.description && <p>{task.description}</p>}
      {task.dueDate && (
        <span className="due-date" style={{ fontSize: '0.75rem', color: overdue ? '#f87171' : 'var(--text-muted)' }}>
          {new Date(task.dueDate).toLocaleDateString('fr-FR')}
          {overdue ? ' — En retard' : ''}
        </span>
      )}
      {task.assignee && (
        <span className="assignee-avatar" title={`${task.assignee.firstName} ${task.assignee.lastName}`}>
          {initials}
        </span>
      )}
    </article>
  );
}

export default function KanbanBoard() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const canManageTasks = user?.role === 'admin' || user?.role === 'team_lead';

  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState('');
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [draggedTask, setDraggedTask] = useState(null);
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskFormError, setTaskFormError] = useState('');

  const loadProjects = useCallback(async () => {
    const data =
      user?.role === 'team_lead'
        ? await api.getMyProjects()
        : await api.getProjects();
    setProjects(data);
    return data;
  }, [user?.role]);

  const loadTasks = useCallback(async (pid) => {
    if (!pid) return;
    const data = await api.getTasksByProject(pid);
    setTasks(data);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const data = await loadProjects();
        if (!data.length) {
          setError('Aucun projet disponible.');
          setLoading(false);
          return;
        }
        const queryProject = searchParams.get('project');
        const valid =
          queryProject && data.some((p) => p._id === queryProject);
        const pid = valid ? queryProject : data[0]._id;
        setProjectId(pid);
        await loadTasks(pid);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [loadProjects, loadTasks, searchParams]);

  const handleProjectChange = async (e) => {
    const pid = e.target.value;
    setProjectId(pid);
    setSearchParams(pid ? { project: pid } : {});
    setError('');
    try {
      await loadTasks(pid);
    } catch (err) {
      setError(err.message);
    }
  };

  const tasksByStatus = (status) =>
    tasks.filter((t) => t.status === status).sort((a, b) => a.order - b.order);

  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = async (e, newStatus) => {
    e.preventDefault();
    if (!draggedTask || draggedTask.status === newStatus) return;

    const prev = [...tasks];
    setTasks((ts) =>
      ts.map((t) =>
        t._id === draggedTask._id ? { ...t, status: newStatus } : t
      )
    );

    try {
      await api.updateTaskStatus(draggedTask._id, newStatus, 0);
      await loadTasks(projectId);
    } catch (err) {
      setTasks(prev);
      setError(err.message);
    }
    setDraggedTask(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleTaskSubmit = async (data) => {
    setTaskFormError('');
    try {
      if (editingTask) {
        await api.updateTask(editingTask._id, data);
      } else {
        await api.createTask(data);
      }
      setTaskFormOpen(false);
      setEditingTask(null);
      await loadTasks(projectId);
    } catch (e) {
      setTaskFormError(e.message);
    }
  };

  if (loading) {
    return (
      <div className="page-content">
        <p className="loading-text">Chargement du Kanban…</p>
      </div>
    );
  }

  return (
    <div className="page-content kanban-page">
      <header className="page-header">
        <h2>Tableau Kanban</h2>
        <p>Glissez-déposez les tâches entre les colonnes</p>
      </header>

      <div className="kanban-toolbar glass-panel">
        <select
          className="form-select nexus-input"
          value={projectId}
          onChange={handleProjectChange}
        >
          {projects.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name}
            </option>
          ))}
        </select>
        {canManageTasks && projectId && (
          <button
            type="button"
            className="btn-admin primary"
            onClick={() => {
              setEditingTask(null);
              setTaskFormError('');
              setTaskFormOpen(true);
            }}
          >
            + Nouvelle Tâche
          </button>
        )}
      </div>

      {error && <div className="alert-glass">{error}</div>}

      <div className="kanban-board">
        {COLUMNS.map((col) => (
          <section
            key={col.id}
            className="kanban-column glass-panel"
            onDrop={(e) => handleDrop(e, col.id)}
            onDragOver={handleDragOver}
          >
            <header
              className="column-header"
              style={{ borderColor: col.accent }}
            >
              <span className="column-dot" style={{ background: col.accent }} />
              {col.title}
              <span className="column-count">
                {tasksByStatus(col.id).length}
              </span>
            </header>
            <div className="column-body">
              {tasksByStatus(col.id).map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onDragStart={handleDragStart}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      {canManageTasks && (
        <TaskForm
          show={taskFormOpen}
          task={editingTask}
          projectId={projectId}
          onClose={() => {
            setTaskFormOpen(false);
            setEditingTask(null);
            setTaskFormError('');
          }}
          onSubmit={handleTaskSubmit}
          error={taskFormError}
        />
      )}
    </div>
  );
}
