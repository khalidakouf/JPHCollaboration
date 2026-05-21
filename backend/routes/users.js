const express = require('express');
const User = require('../models/User');
const Team = require('../models/Team');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

const attachTeamInfo = async (users) => {
  const teams = await Team.find().select('name leader members');
  return users.map((u) => {
    const obj = u.toObject ? u.toObject() : { ...u };
    const uid = obj._id.toString();
    obj.teamsInfo = teams
      .filter(
        (t) =>
          t.leader?.toString() === uid ||
          t.members.some((m) => m.toString() === uid)
      )
      .map((t) => ({ _id: t._id, name: t.name }));
    return obj;
  });
};

router.get('/', authorize('admin', 'team_lead'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort('-createdAt');
    res.json(await attachTeamInfo(users));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', authorize('admin'), async (req, res) => {
  try {
    const { email, password, firstName, lastName, role, phone } = req.body;
    if (!email || !password || !firstName || !lastName || !role || !phone) {
      return res.status(400).json({ message: 'Tous les champs sont requis' });
    }
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé' });
    }
    const user = await User.create({
      email,
      password,
      firstName,
      lastName,
      phone,
      role,
    });
    const [enriched] = await attachTeamInfo([user]);
    res.status(201).json(enriched);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé' });
    }
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', authorize('admin'), async (req, res) => {
  try {
    const { email, firstName, lastName, phone, role, isActive } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }
    if (email && email.toLowerCase() !== user.email) {
      const exists = await User.findOne({ email: email.toLowerCase() });
      if (exists) {
        return res.status(400).json({ message: 'Cet email est déjà utilisé' });
      }
      user.email = email;
    }
    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (phone !== undefined) user.phone = phone;
    if (role !== undefined) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;
    await user.save();
    const [enriched] = await attachTeamInfo([user]);
    res.json(enriched);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé' });
    }
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', authorize('admin'), async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res
        .status(400)
        .json({ message: 'Vous ne pouvez pas supprimer votre propre compte' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }
    res.json({ message: 'Utilisateur supprimé' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/password', authorize('admin'), async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) {
      return res
        .status(400)
        .json({ message: 'Le mot de passe doit contenir au moins 6 caractères' });
    }
    const user = await User.findById(req.params.id).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }
    user.password = password;
    await user.save();
    res.json({ message: 'Mot de passe mis à jour' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
