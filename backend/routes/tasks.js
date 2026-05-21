const express = require('express');
const Task = require('../models/Task');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

const getCreatorId = (doc) => {
  const c = doc.createdBy;
  return (c?._id || c)?.toString();
};

const canModifyTask = (task, user) =>
  user.role === 'admin' ||
  getCreatorId(task) === user._id.toString();

const LEAD_ROLES = ['admin', 'team_lead'];

const parseDate = (value) => {
  if (value === null || value === '') return null;
  if (value === undefined) return undefined;
  return new Date(value);
};

router.get('/stats/dashboard', async (req, res) => {
  const [todo, inProgress, done, overdue] = await Promise.all([
    Task.countDocuments({ status: 'todo' }),
    Task.countDocuments({ status: 'in_progress' }),
    Task.countDocuments({ status: 'done' }),
    Task.countDocuments({
      status: { $ne: 'done' },
      dueDate: { $lt: new Date() },
    }),
  ]);
  res.json({ todo, inProgress, done, overdue, total: todo + inProgress + done });
});

router.get('/project/:projectId', async (req, res) => {
  const tasks = await Task.find({ project: req.params.projectId })
    .populate('assignee', 'firstName lastName avatar')
    .sort({ status: 1, order: 1 });
  res.json(tasks);
});

router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate(
      'assignee',
      'firstName lastName avatar'
    );
    if (!task) return res.status(404).json({ message: 'Tâche introuvable' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', authorize('admin', 'team_lead'), async (req, res) => {
  try {
    const {
      title,
      description,
      project,
      status,
      priority,
      assignee,
      dueDate,
      order,
      labels,
    } = req.body;
    if (!title || !project) {
      return res.status(400).json({ message: 'Titre et projet requis' });
    }
    const task = await Task.create({
      title,
      description: description || '',
      project,
      status: status || 'todo',
      priority: priority || 'medium',
      assignee: assignee || undefined,
      dueDate: dueDate || undefined,
      order: order ?? 0,
      labels: labels || [],
      createdBy: req.user._id,
    });
    const populated = await Task.findById(task._id).populate(
      'assignee',
      'firstName lastName avatar'
    );
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', authorize('admin', 'team_lead'), async (req, res) => {
  try {
    const existing = await Task.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Tâche introuvable' });

    const isLead = LEAD_ROLES.includes(req.user.role);
    if (!canModifyTask(existing, req.user) && !isLead) {
      return res.status(403).json({ message: 'Modification non autorisée' });
    }

    const {
      title,
      description,
      status,
      priority,
      assignee,
      dueDate,
      order,
      labels,
      project,
    } = req.body;

    const update = {
      title: title ?? existing.title,
      description: description ?? existing.description,
      status: status ?? existing.status,
      priority: priority ?? existing.priority,
      assignee:
        assignee !== undefined
          ? assignee || null
          : existing.assignee,
      order: order ?? existing.order,
      labels: labels ?? existing.labels,
      project: project ?? existing.project,
      dueDate:
        dueDate !== undefined ? parseDate(dueDate) : existing.dueDate,
    };

    const task = await Task.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    }).populate('assignee', 'firstName lastName avatar');

    res.json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', authorize('admin', 'team_lead'), async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Tâche introuvable' });
    if (!canModifyTask(task, req.user)) {
      return res.status(403).json({ message: 'Suppression non autorisée' });
    }
    await task.deleteOne();
    res.json({ message: 'Tâche supprimée' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/status', async (req, res) => {
  try {
    const { status, order } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Tâche introuvable' });

    const canUpdate =
      LEAD_ROLES.includes(req.user.role) ||
      task.assignee?.toString() === req.user._id.toString();

    if (!canUpdate) {
      return res.status(403).json({ message: 'Modification non autorisée' });
    }

    if (status) task.status = status;
    if (order !== undefined) task.order = order;
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
