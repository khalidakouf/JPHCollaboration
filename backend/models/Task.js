const mongoose = require('mongoose');

const KANBAN_STATUSES = ['todo', 'in_progress', 'done'];
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    status: {
      type: String,
      enum: KANBAN_STATUSES,
      default: 'todo',
    },
    priority: {
      type: String,
      enum: PRIORITIES,
      default: 'medium',
    },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    dueDate: { type: Date },
    order: { type: Number, default: 0 },
    completedAt: { type: Date },
    labels: [{ type: String }],
  },
  { timestamps: true }
);

taskSchema.index({ project: 1, status: 1, order: 1 });

taskSchema.pre('save', function (next) {
  if (this.status === 'done' && !this.completedAt) {
    this.completedAt = new Date();
  } else if (this.status !== 'done') {
    this.completedAt = undefined;
  }
  next();
});

module.exports = mongoose.model('Task', taskSchema);
module.exports.KANBAN_STATUSES = KANBAN_STATUSES;
module.exports.PRIORITIES = PRIORITIES;
