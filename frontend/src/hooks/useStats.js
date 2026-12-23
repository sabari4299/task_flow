import { useState, useEffect } from 'react';
import client from '../api/client.js';

// Re-fetches whenever `version` changes (i.e. after any task is added/updated/deleted)
export function useStats(version) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let ignore = false; // prevents setting state if the component unmounted mid-request
    client
      .get('/tasks/stats')
      .then(({ data }) => !ignore && setStats(data))
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [version]);

  return stats;
}
