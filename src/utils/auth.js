/**
 * Authentication Utility Functions
 * Handles all authentication-related API calls and token management
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Get stored token from localStorage
 */
export const getToken = () => {
  return localStorage.getItem('token');
};

/**
 * Get stored user from localStorage
 * Returns full user object including role
 */
export const getUser = () => {
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;
  try {
    const user = JSON.parse(userStr);
    // Ensure role is included
    return user;
  } catch (error) {
    console.error('Error parsing user data:', error);
    return null;
  }
};

/**
 * Save authentication data to localStorage
 * Ensures role and isVIP are properly stored
 */
export const saveAuth = (token, user) => {
  localStorage.setItem('token', token);
  // Ensure role and isVIP are included when saving
  const userData = {
    ...user,
    role: user.role || 'user', // Default to 'user' if role is missing
    isVIP: user.isVIP || false, // Ensure isVIP is boolean
  };
  localStorage.setItem('user', JSON.stringify(userData));
};

/**
 * Clear authentication data from localStorage
 */
export const clearAuth = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
  return !!getToken();
};

/**
 * Check if user is admin
 */
export const isAdmin = () => {
  const user = getUser();
  return user?.role === 'admin';
};

/**
 * Check if user is VIP
 */
export const isVIP = () => {
  const user = getUser();
  if (!user?.isVIP) return false;

  // Check if VIP is still active (not expired)
  if (user.vipExpiryDate) {
    const expiryDate = new Date(user.vipExpiryDate);
    return expiryDate > new Date();
  }

  return user.isVIP || false;
};

/**
 * Register a new user
 * Accepts: name, email, password
 */
export const register = async (name, email, password) => {
  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        name,
        email,
        password
      }),
    });

    // Handle network errors
    if (!response.ok) {
      let errorMessage = 'Registration failed. Please try again.';
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } catch (e) {
        // If response is not JSON, use status text
        errorMessage = response.statusText || errorMessage;
      }

      // Handle specific error cases
      if (response.status === 409) {
        throw new Error(errorMessage || 'Email already exists. Please use a different email.');
      }
      if (response.status === 400) {
        throw new Error(errorMessage || 'Invalid input. Please check your information.');
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || 'Registration failed. Please try again.');
    }

    // Backend returns data in data.data structure
    return {
      success: true,
      token: data.data?.token || data.token,
      user: data.data?.user || data.user,
    };
  } catch (error) {
    // Handle network errors
    if (error.message === 'Failed to fetch' || error.message.includes('fetch')) {
      throw new Error('Cannot connect to server. Please make sure the backend is running.');
    }
    throw error;
  }
};

/**
 * Login user
 * Accepts: email, password
 */
export const login = async (email, password) => {
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });

    // Handle network errors
    if (!response.ok) {
      let errorMessage = 'Login failed. Please try again.';
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } catch (e) {
        // If response is not JSON, use status text
        errorMessage = response.statusText || errorMessage;
      }

      if (response.status === 401) {
        throw new Error('Invalid email or password. Please try again.');
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || 'Invalid email or password');
    }

    // Backend returns data in data.data structure
    return {
      success: true,
      token: data.data?.token || data.token,
      user: data.data?.user || data.user,
    };
  } catch (error) {
    // Handle network errors
    if (error.message === 'Failed to fetch' || error.message.includes('fetch')) {
      throw new Error('Cannot connect to server. Please make sure the backend is running.');
    }
    throw error;
  }
};

/**
 * Verify current session with backend
 */
export const verifySession = async () => {
  try {
    const token = getToken();
    if (!token) {
      return { authenticated: false, user: null };
    }

    const response = await fetch(`${API_URL}/auth/me`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      // Token might be invalid, but don't clear it immediately
      // Let the App.jsx fallback to localStorage handle it
      console.warn('Session verification failed, using cached credentials');
      return { authenticated: false, user: null };
    }

    // Update stored user data
    if (data.data?.user) {
      saveAuth(token, data.data.user);
    }

    return {
      authenticated: true,
      user: data.data?.user || null,
    };
  } catch (error) {
    console.error('Session verification error:', error);
    // Don't clear auth on network errors - preserve session
    console.warn('Network error during verification, using cached credentials');
    return { authenticated: false, user: null };
  }
};

/**
 * Admin Login
 * Authenticates admin using separate admin endpoint
 * POST /api/admin/login
 */
export const adminLogin = async (email, password) => {
  try {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const response = await fetch(`${apiUrl}/admin/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
      credentials: 'include',
    });

    // Check if response is ok before parsing JSON
    if (!response.ok) {
      let errorMessage = 'Failed to connect to server';
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } catch (e) {
        // If response is not JSON, use status text
        errorMessage = response.statusText || errorMessage;
      }

      if (response.status === 401) {
        throw new Error('Invalid admin credentials');
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || 'Invalid admin credentials');
    }

    // Backend returns { success: true, token, ... }
    // Create user object with admin role
    const user = {
      email: email,
      role: 'admin',
    };

    // Handle both response formats: { token } or { data: { token } }
    const token = data.token || data.data?.token;

    if (!token) {
      throw new Error('Token not received from server');
    }

    return {
      success: true,
      token: token,
      user: user,
    };
  } catch (error) {
    // Handle network errors
    if (error.message === 'Failed to fetch' || error.message.includes('fetch')) {
      throw new Error('Cannot connect to server. Please make sure the backend is running on http://localhost:5000');
    }
    throw error;
  }
};

/**
 * Make authenticated API request
 */
export const authenticatedFetch = async (url, options = {}) => {
  const token = getToken();

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return fetch(url, {
    ...options,
    headers,
  });
};

