require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Team = require('../models/Team');
const Project = require('../models/Project');
const Task = require('../models/Task');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://mongodb:27017/nexus';

/** Compte Administrateur principal */
const ADMIN_EMAIL = 'admin@nexus.io';
const ADMIN_PASSWORD = 'admin123';

async function seed() {
  await mongoose.connect(MONGO_URI);

  const existingAdmin = await User.findOne({ email: ADMIN_EMAIL });
  if (existingAdmin) {
    console.log('✅ Data already exists — skipping seed.');
    await mongoose.disconnect();
    return;
  }

  const admin = await User.create({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    firstName: 'Administrateur',
    lastName: 'Nexus',
    role: 'admin',
  });

  const lead = await User.create({
    email: 'lead@nexus.io',
    password: 'lead123',
    firstName: 'Sophie',
    lastName: 'Dubois',
    role: 'team_lead',
  });

  const collab = await User.create({
    email: 'dev@nexus.io',
    password: 'dev123',
    firstName: 'Lucas',
    lastName: 'Bernard',
    role: 'stagiaire',
  });

  // Team created AFTER users — uses live ObjectIds from variables above
  const team = await Team.create({
    name: 'Équipe Produit',
    description: 'Développement de la plateforme Nexus',
    leader: lead._id,
    members: [lead._id, collab._id, admin._id],
    createdBy: admin._id,
  });

  const project = await Project.create({
    name: 'Lancement Nexus v1',
    description: 'MVP — Dashboard, Kanban, Auth',
    team: team._id,
    status: 'active',
    color: '#7c3aed',
    createdBy: lead._id,
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });

  await Task.insertMany([
    {
      title: 'Configurer Docker',
      project: project._id,
      status: 'done',
      priority: 'high',
      assignee: lead._id,
      createdBy: lead._id,
      order: 0,
    },
    {
      title: 'Implémenter JWT & RBAC',
      project: project._id,
      status: 'in_progress',
      priority: 'urgent',
      assignee: collab._id,
      createdBy: lead._id,
      order: 0,
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Design Glassmorphism',
      project: project._id,
      status: 'todo',
      priority: 'medium',
      assignee: collab._id,
      createdBy: lead._id,
      order: 0,
    },
    {
      title: 'Tests E2E',
      project: project._id,
      status: 'todo',
      priority: 'low',
      createdBy: admin._id,
      order: 1,
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
  ]);

  console.log('Seed terminé — Administrateur principal :');
  console.log(`  ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  console.log(`  Équipe « ${team.name} » — leader: ${lead.email} (${lead._id})`);
  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
