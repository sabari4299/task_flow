import axios from 'axios';

export const TOKEN_KEY = 'taskflow_token';

const client = axios.create({ baseURL: '/api' });

// Attach the JWT to every outgoing request
client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is rejected, clear it and send the user to login
client.interceptors.response.use(
  (res) => res,
  (error) => {
    const isAuthCall = error.config?.url?.startsWith('/auth/');
    if (error.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem(TOKEN_KEY);
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Turns any axios error into a readable string for the UI
export const getErrorMessage = (error) =>
  error.response?.data?.details?.[0]?.message ||
  error.response?.data?.message ||
  'Something went wrong. Please try again.';

export default client;
