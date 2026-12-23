import mongoose from 'mongoose';

export const STATUSES = ['todo', 'in-progress', 'done'];
export const PRIORITIES = ['low', 'medium', 'high'];

const taskSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    status: { type: String, enum: STATUSES, default: 'todo' },
    priority: { type: String, enum: PRIORITIES, default: 'medium' },
    dueDate: { type: Date },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

// Speeds up the most common query: "my tasks filtered by status"
taskSchema.index({ user: 1, status: 1, createdAt: -1 });

export default mongoose.model('Task', taskSchema);
