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

export const justOneAPI = {
  getJustOne: async (mood, time_available, category = null, excluded_ids = []) => {
    const res = await fetch(`${API_URL}/recommendations/just-one`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ mood, time_available, category, excluded_ids })
    });
    if (!res.ok) throw new Error('Failed to get recommendation');
    return res.json();
  }
};

export const musicVibeAPI = {
  getPlaylist: async ({ mood, music_type, artists = [], language = "mixed", excluded_titles = [] }) => {
    const res = await fetch(`${API_URL}/recommendations/music-vibe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ mood, music_type, artists, language, excluded_titles })
    });
    if (!res.ok) throw new Error('Failed to generate playlist');
    return res.json();
  }
};

export const musicSearchAPI = {
  search: async (q, search_type = "artist", mood = null) => {
    const params = new URLSearchParams({ q, search_type });
    if (mood) params.append("mood", mood);
    const res = await fetch(`${API_URL}/recommendations/music/search?${params}`, {
      headers: getAuthHeader()
    });
    if (!res.ok) throw new Error('Search failed');
    return res.json();
  }
};

export const musicDiscoverAPI = {
  discover: async ({ mode = "auto", based_on = null, mood = null, genres = [], language = "mixed" }) => {
    const res = await fetch(`${API_URL}/recommendations/music/discover`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ mode, based_on, mood, genres, language })
    });
    if (!res.ok) throw new Error('Music discovery failed');
    return res.json();
  }
};

export const arcAPI = {
  createArc: async (theme) => {
    const res = await fetch(`${API_URL}/recommendations/arc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ theme })
    });
    if (!res.ok) throw new Error('Failed to create arc');
    return res.json();
  },
  getMyArcs: async (userId) => {
    const res = await fetch(`${API_URL}/recommendations/arc/my-arcs/${userId}`, {
      headers: getAuthHeader()
    });
    if (!res.ok) throw new Error('Failed to fetch arcs');
    return res.json();
  },
  completeStep: async (arcId, stepOrder) => {
    const res = await fetch(`${API_URL}/recommendations/arc/${arcId}/complete-step`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ step_order: stepOrder })
    });
    if (!res.ok) throw new Error('Failed to complete step');
    return res.json();
  }
};

export const clashAPI = {
  createClash: async (hostUserId, category = null) => {
    const res = await fetch(`${API_URL}/clash/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ host_user_id: hostUserId, category })
    });
    if (!res.ok) throw new Error('Failed to create clash');
    return res.json();
  },
  joinClash: async (roomCode, userId) => {
    const res = await fetch(`${API_URL}/clash/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ room_code: roomCode, user_id: userId })
    });
    if (!res.ok) throw new Error('Failed to join clash');
    return res.json();
  },
  getStatus: async (roomCode) => {
    const res = await fetch(`${API_URL}/clash/${roomCode}/status`, {
      headers: getAuthHeader()
    });
    if (!res.ok) throw new Error('Failed to get clash status');
    return res.json();
  },
  generate: async (roomCode) => {
    const res = await fetch(`${API_URL}/clash/${roomCode}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() }
    });
    if (!res.ok) throw new Error('Failed to generate clash results');
    return res.json();
  }
};

export const subscriptionsAPI = {
  update: async (subscriptions) => {
    const res = await fetch(`${API_URL}/users/subscriptions`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ subscriptions })
    });
    if (!res.ok) throw new Error('Failed to update subscriptions');
    return res.json();
  },
  getAvailableNow: async (userId) => {
    const res = await fetch(`${API_URL}/recommendations/available-now/${userId}`, {
      headers: getAuthHeader()
    });
    if (!res.ok) throw new Error('Failed to fetch available now');
    return res.json();
  }
};


