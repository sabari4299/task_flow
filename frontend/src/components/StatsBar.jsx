import { motion } from 'framer-motion';
import AnimatedNumber from './AnimatedNumber.jsx';

const CARDS = [
  { key: 'total', label: 'Total' },
  { key: 'in-progress', label: 'In progress' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'completionRate', label: 'Completed', suffix: '%' },
];

export default function StatsBar({ stats }) {
  if (!stats) return <div className="stats-skeleton" />;

  const maxPerDay = Math.max(...stats.last7Days.map((d) => d.count), 1);

  return (
    <section className="stats">
      <div className="stat-cards">
        {CARDS.map(({ key, label, suffix }, i) => (
          <motion.div
            key={key}
            className="stat-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }} // staggered entrance
          >
            <strong><AnimatedNumber value={stats[key]} suffix={suffix} /></strong>
            <span>{label}</span>
          </motion.div>
        ))}
      </div>

      <div className="chart">
        <p className="chart-title">Completed this week</p>
        <div className="bars">
          {stats.last7Days.map((day) => (
            <div key={day.date} className="bar-col" title={`${day.date}: ${day.count}`}>
              <motion.div
                className="bar"
                initial={{ height: 0 }}
                animate={{ height: `${(day.count / maxPerDay) * 100}%` }}
                transition={{ type: 'spring', stiffness: 120, damping: 14 }}
              />
              <small>{new Date(day.date).toLocaleDateString('en', { weekday: 'narrow' })}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
