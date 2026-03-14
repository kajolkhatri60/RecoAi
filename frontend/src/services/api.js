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
  
  getMoodRecommendations: async (mood, category = null) => {
    const res = await fetch(`${API_URL}/recommendations/mood`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ mood, category })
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
  },

  saveTasteVector: async (userId, tasteData) => {
    const res = await fetch(`${API_URL}/users/${userId}/taste-vector`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(tasteData)
    });
    if (!res.ok) {
      throw new Error('Failed to save taste vector');
    }
    return res.json();
  },

  getProfileStats: async () => {
    const res = await fetch(`${API_URL}/users/profile/stats`, {
      headers: getAuthHeader()
    });
    if (!res.ok) throw new Error('Failed to fetch profile stats');
    return res.json();
  }
};

export const locationAPI = {
  getNearbyPlaces: async (lat, lng, radius = 10000, mood = null, query = null) => {
    const params = new URLSearchParams({ lat, lng, radius });
    if (mood) params.append("mood", mood);
    if (query) params.append("query", query);
    const res = await fetch(`${API_URL}/recommendations/travel/nearby?${params}`, {
      headers: getAuthHeader()
    });
    if (!res.ok) throw new Error('Failed to fetch nearby places');
    return res.json();
  },

  submitPlaceFeedback: async (feedbackData) => {
    const res = await fetch(`${API_URL}/recommendations/travel/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(feedbackData)
    });
    if (!res.ok) throw new Error('Failed to submit place feedback');
    return res.json();
  },

  getLikedPlaces: async () => {
    const res = await fetch(`${API_URL}/recommendations/travel/liked`, {
      headers: getAuthHeader()
    });
    if (!res.ok) throw new Error('Failed to fetch liked places');
    return res.json();
  }
};
