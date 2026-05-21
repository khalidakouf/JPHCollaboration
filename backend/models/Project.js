const mongoose = require('mongoose');

const STATUSES = ['planning', 'active', 'on_hold', 'completed', 'cancelled'];

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: false,
    },
    status: {
      type: String,
      enum: STATUSES,
      default: 'active',
    },
    startDate: { type: Date },
    endDate: { type: Date },
    color: { type: String, default: '#7c3aed' },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
module.exports.STATUSES = STATUSES;
