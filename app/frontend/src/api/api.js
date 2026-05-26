const API = import.meta.env.VITE_API_URL || '';

export const fetchAPI = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');

  const res = await fetch(`${API}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    },
    ...options
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Error en la API');
  }

  return data;
};

