const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const authAPI = {
  register: async (userData) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || data.message || 'Registration failed');
    }
    return data;
  },
  
  login: async (credentials) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    return res.json();
  },
  
  googleAuth: async (token) => {
    const res = await fetch(`${API_URL}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token })
    });
    return res.json();
  },
  
  getProfile: async () => {
    const res = await fetch(`${API_URL}/auth/profile`, {
      headers: getAuthHeader()
    });
    return res.json();
  }
};

export const recommendationAPI = {
  getRecommendations: async (category) => {
    const res = await fetch(`${API_URL}/recommendations/${category}`, {
      headers: getAuthHeader()
    });
    return res.json();
  },
  
  submitFeedback: async (feedbackData) => {
    const res = await fetch(`${API_URL}/recommendations/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(feedbackData)
    });
    return res.json();
  }
};

export const userAPI = {
  getPreferences: async () => {
    const res = await fetch(`${API_URL}/users/preferences`, {
      headers: getAuthHeader()
    });
    return res.json();
  },
  
  updatePreferences: async (preferences) => {
    const res = await fetch(`${API_URL}/users/preferences`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(preferences)
    });
    return res.json();
  }
};
