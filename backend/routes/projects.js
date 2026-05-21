const express = require('express');
const Project = require('../models/Project');
const Task = require('../models/Task');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

const getCreatorId = (doc) => {
  const c = doc.createdBy;
  return (c?._id || c)?.toString();
};

const canModifyProject = (project, user) =>
  user.role === 'admin' ||
  getCreatorId(project) === user._id.toString();

const parseDate = (value) => {
  if (value === null || value === '') return null;
  if (value === undefined) return undefined;
  return new Date(value);
};

router.get('/', async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('team', 'name')
      .populate('createdBy', 'firstName lastName')
      .sort('-createdAt');
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/my', async (req, res) => {
  try {
    const projects = await Project.find({ createdBy: req.user._id })
      .populate('team', 'name')
      .populate('createdBy', 'firstName lastName')
      .sort('-createdAt');
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('team', 'name')
      .populate('createdBy', 'firstName lastName');
    if (!project) return res.status(404).json({ message: 'Projet introuvable' });
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', authorize('admin', 'team_lead'), async (req, res) => {
  try {
    const { name, description, status, startDate, endDate, color, team } = req.body;
    const project = await Project.create({
      name,
      description: description || '',
      status: status || 'active',
      color: color || '#7c3aed',
      team: team || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      createdBy: req.user._id,
    });
    const populated = await Project.findById(project._id)
      .populate('team', 'name')
      .populate('createdBy', 'firstName lastName');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', authorize('admin', 'team_lead'), async (req, res) => {
  try {
    const existing = await Project.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Projet introuvable' });
    if (!canModifyProject(existing, req.user)) {
      return res.status(403).json({ message: 'Modification non autorisée' });
    }

    const { name, description, status, startDate, endDate, color, team } = req.body;
    const update = {
      name: name ?? existing.name,
      description: description ?? existing.description,
      status: status ?? existing.status,
      color: color ?? existing.color,
      team: team ?? existing.team,
      startDate:
        startDate !== undefined ? parseDate(startDate) : existing.startDate,
      endDate: endDate !== undefined ? parseDate(endDate) : existing.endDate,
    };

    const project = await Project.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    })
      .populate('team', 'name')
      .populate('createdBy', 'firstName lastName');

    res.json(project);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', authorize('admin', 'team_lead'), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Projet introuvable' });
    if (!canModifyProject(project, req.user)) {
      return res.status(403).json({ message: 'Suppression non autorisée' });
    }
    await Task.deleteMany({ project: project._id });
    await project.deleteOne();
    res.json({ message: 'Projet supprimé' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
