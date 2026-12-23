import { motion } from 'framer-motion';

const NEXT_STATUS = { todo: 'in-progress', 'in-progress': 'done', done: 'todo' };
const STATUS_LABEL = { todo: 'To do', 'in-progress': 'In progress', done: 'Done' };

const isOverdue = (task) =>
  task.status !== 'done' && task.dueDate && new Date(task.dueDate) < new Date();

export default function TaskCard({ task, onUpdate, onDelete }) {
  const overdue = isOverdue(task);

  return (
    <motion.li
      layout // animates position changes when siblings are added/removed
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, x: -60, transition: { duration: 0.2 } }}
      whileHover={{ y: -2 }}
      className={`task-card priority-${task.priority} ${task.status === 'done' ? 'is-done' : ''}`}
    >
      <div className="task-main">
        <h3>{task.title}</h3>
        <div className="meta">
          <span className={`badge badge-${task.priority}`}>{task.priority}</span>
          {task.dueDate && (
            <span className={overdue ? 'due overdue' : 'due'}>
              {overdue ? 'Overdue · ' : 'Due '}
              {new Date(task.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </span>
          )}
        </div>
      </div>

      <div className="task-actions">
        <motion.button whileTap={{ scale: 0.92 }} onClick={() => onUpdate(task._id, { status: NEXT_STATUS[task.status] })}>
          {STATUS_LABEL[task.status]}
        </motion.button>
        <button className="danger" onClick={() => onDelete(task._id)} aria-label="Delete task">✕</button>
      </div>
    </motion.li>
  );
}
