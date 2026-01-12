/**
 * Predictions API Client
 * Handles all API calls related to predictions
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Get all predictions (non-VIP)
 */
export const getAllPredictions = async (page = 1, limit = 50) => {
  try {
    const response = await fetch(`${API_URL}/api/predictions/all?page=${page}&limit=${limit}`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch predictions');
    }
    
    return data;
  } catch (error) {
    console.error('Error fetching all predictions:', error);
    return {
      success: false,
      data: { predictions: [] },
      count: 0,
    };
  }
};

/**
 * Get banker predictions
 */
export const getBankerPredictions = async (page = 1, limit = 50) => {
  try {
    const response = await fetch(`${API_URL}/api/predictions/banker?page=${page}&limit=${limit}`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch banker predictions');
    }
    
    return data;
  } catch (error) {
    console.error('Error fetching banker predictions:', error);
    return {
      success: false,
      data: { predictions: [] },
      count: 0,
    };
  }
};

/**
 * Get surprise predictions
 */
export const getSurprisePredictions = async (page = 1, limit = 50) => {
  try {
    const response = await fetch(`${API_URL}/api/predictions/surprise?page=${page}&limit=${limit}`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch surprise predictions');
    }
    
    return data;
  } catch (error) {
    console.error('Error fetching surprise predictions:', error);
    return {
      success: false,
      data: { predictions: [] },
      count: 0,
    };
  }
};

/**
 * Get VIP predictions (requires authentication)
 */
export const getVIPPredictions = async (token, page = 1, limit = 50) => {
  try {
    const headers = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(`${API_URL}/api/predictions/vip?page=${page}&limit=${limit}`, {
      headers,
    });
    const data = await response.json();
    
    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('VIP membership required');
      }
      throw new Error(data.message || 'Failed to fetch VIP predictions');
    }
    
    return data;
  } catch (error) {
    console.error('Error fetching VIP predictions:', error);
    return {
      success: false,
      data: { predictions: [] },
      count: 0,
      error: error.message,
    };
  }
};

/**
 * Get single prediction by ID
 */
export const getPredictionById = async (id, token = null) => {
  try {
    const headers = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(`${API_URL}/api/predictions/${id}`, {
      headers,
    });
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch prediction');
    }
    
    return data;
  } catch (error) {
    console.error('Error fetching prediction:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Generate predictions (Admin only)
 */
export const generatePredictions = async (token, date = null) => {
  try {
    const headers = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const body = date ? { date } : {};
    
    const response = await fetch(`${API_URL}/api/predictions/generate`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to generate predictions');
    }
    
    return data;
  } catch (error) {
    console.error('Error generating predictions:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

