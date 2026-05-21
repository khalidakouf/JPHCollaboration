const express = require('express');
const Team = require('../models/Team');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', async (req, res) => {
  try {
    let teams;
    if (req.user.role === 'admin') {
      teams = await Team.find().populate(
        'leader members',
        'firstName lastName email'
      );
    } else {
      teams = await Team.find({
        $or: [{ leader: req.user._id }, { members: req.user._id }],
      }).populate('leader members', 'firstName lastName email');
    }
    res.json(teams);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', authorize('admin', 'team_lead'), async (req, res) => {
  try {
    const { name, description, memberIds } = req.body;
    const team = await Team.create({
      name,
      description,
      leader: req.user._id,
      members: memberIds
        ? [req.user._id, ...memberIds]
        : [req.user._id],
      createdBy: req.user._id,
    });
    const populated = await Team.findById(team._id).populate(
      'leader members',
      'firstName lastName email'
    );
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
