export default function Filters({ filters, onChange }) {
  const set = (name) => (e) => onChange({ [name]: e.target.value });

  return (
    <div className="filters">
      <input placeholder="Search tasks…" value={filters.search} onChange={set('search')} />
      <select value={filters.status} onChange={set('status')}>
        <option value="">All status</option>
        <option value="todo">To do</option>
        <option value="in-progress">In progress</option>
        <option value="done">Done</option>
      </select>
      <select value={filters.priority} onChange={set('priority')}>
        <option value="">All priority</option>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
      <select value={filters.sort} onChange={set('sort')}>
        <option value="newest">Newest</option>
        <option value="oldest">Oldest</option>
        <option value="due">Due date</option>
      </select>
    </div>
  );
}
