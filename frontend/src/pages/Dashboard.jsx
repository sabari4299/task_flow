import { useState, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import { useTasks } from '../hooks/useTasks.js';
import { useStats } from '../hooks/useStats.js';
import { useDebounce } from '../hooks/useDebounce.js';
import StatsBar from '../components/StatsBar.jsx';
import TaskForm from '../components/TaskForm.jsx';
import Filters from '../components/Filters.jsx';
import TaskCard from '../components/TaskCard.jsx';

const INITIAL_FILTERS = { search: '', status: '', priority: '', sort: 'newest', page: 1 };

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const debouncedSearch = useDebounce(filters.search);

  // useMemo keeps the object identity stable, otherwise useTasks would refetch on every render
  const queryParams = useMemo(
    () => ({ ...filters, search: debouncedSearch, limit: 6 }),
    [filters, debouncedSearch]
  );

  const { tasks, pagination, loading, error, version, addTask, updateTask, removeTask } = useTasks(queryParams);
  const stats = useStats(version);

  // Changing any filter sends the user back to page 1
  const updateFilters = (changes) => setFilters((f) => ({ ...f, ...changes, page: 1 }));
  const goToPage = (page) => setFilters((f) => ({ ...f, page }));

  return (
    <div className="container">
      <header className="topbar">
        <div>
          <h1>TaskFlow</h1>
          <p className="subtitle">Hi {user.name}, here's your day</p>
        </div>
        <button className="link" onClick={logout}>Log out</button>
      </header>

      <StatsBar stats={stats} />
      <TaskForm onSubmit={addTask} />
      <Filters filters={filters} onChange={updateFilters} />

      {error && <p className="error">{error}</p>}

      <ul className="task-list">
        <AnimatePresence mode="popLayout">
          {tasks.map((task) => (
            <TaskCard key={task._id} task={task} onUpdate={updateTask} onDelete={removeTask} />
          ))}
        </AnimatePresence>
      </ul>

      {!loading && tasks.length === 0 && <p className="empty">No tasks found. Add one above!</p>}

      {pagination.pages > 1 && (
        <div className="pagination">
          <button disabled={pagination.page <= 1} onClick={() => goToPage(pagination.page - 1)}>Prev</button>
          <span>Page {pagination.page} of {pagination.pages}</span>
          <button disabled={pagination.page >= pagination.pages} onClick={() => goToPage(pagination.page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}
