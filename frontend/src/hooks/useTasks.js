import { useState, useEffect, useCallback } from 'react';
import client, { getErrorMessage } from '../api/client.js';

export function useTasks(filters) {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0); // bumps after each change so stats can refetch

  const bump = () => setVersion((v) => v + 1);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await client.get('/tasks', { params: filters });
      setTasks(data.tasks);
      setPagination(data.pagination);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const addTask = async (payload) => {
    await client.post('/tasks', payload);
    await fetchTasks();
    bump();
  };

  // Optimistic update: change the UI first, roll back if the server says no
  const updateTask = async (id, changes) => {
    const previous = tasks;
    setTasks((list) => list.map((t) => (t._id === id ? { ...t, ...changes } : t)));
    try {
      await client.patch(`/tasks/${id}`, changes);
      bump();
    } catch (err) {
      setTasks(previous);
      setError(getErrorMessage(err));
    }
  };

  const removeTask = async (id) => {
    const previous = tasks;
    setTasks((list) => list.filter((t) => t._id !== id));
    try {
      await client.delete(`/tasks/${id}`);
      bump();
    } catch (err) {
      setTasks(previous);
      setError(getErrorMessage(err));
    }
  };

  return { tasks, pagination, loading, error, version, addTask, updateTask, removeTask };
}
