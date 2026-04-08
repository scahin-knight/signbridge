// API utilities for communicating with FastAPI backend

const API_BASE = import.meta.env.VITE_API_URL || '/api';

/**
 * Helper for making API requests
 */
async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('signbridge_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || 'Request failed');
    }

    return data;
  } catch (error) {
    if (error.message === 'Failed to fetch') {
      // Backend not running — return null for graceful degradation
      console.warn('Backend not available, running in offline mode');
      return null;
    }
    throw error;
  }
}

// Auth endpoints
export async function signup(username, password) {
  return apiRequest('/signup', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export async function login(username, password) {
  return apiRequest('/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

// Progress endpoints
export async function getProgress() {
  return apiRequest('/progress');
}

export async function saveProgress(lesson, score) {
  return apiRequest('/progress', {
    method: 'POST',
    body: JSON.stringify({ lesson, score }),
  });
}

// Lessons endpoint
export async function getLessons() {
  return apiRequest('/lessons');
}
