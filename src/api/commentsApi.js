/**
 * Comments API Client
 * Handles all API calls related to comments
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Create a new comment
 * @param {String} message - The comment message
 * @param {String} matchId - Optional match ID
 * @param {String} token - User authentication token
 * @returns {Promise<Object>}
 */
export const createComment = async (message, matchId = null, token) => {
  try {
    if (!token) {
      throw new Error('Authentication required');
    }

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };

    const body = { message, matchId };

    const response = await fetch(`${API_URL}/api/comments/create`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to create comment');
    }

    return data;
  } catch (error) {
    console.error('Error creating comment:', error);
    return {
      success: false,
      isSpam: false,
      message: error.message || 'Failed to create comment',
      comment: null,
    };
  }
};

/**
 * Get comments list
 * @param {String} matchId - Optional match ID to filter comments
 * @param {Number} limit - Number of comments to fetch
 * @returns {Promise<Object>}
 */
export const getComments = async (matchId = null, limit = 50) => {
  try {
    const params = new URLSearchParams();
    if (matchId) {
      params.append('matchId', matchId);
    }
    params.append('limit', limit.toString());

    const response = await fetch(`${API_URL}/api/comments/list?${params.toString()}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch comments');
    }

    return data;
  } catch (error) {
    console.error('Error fetching comments:', error);
    return {
      success: false,
      data: { comments: [] },
      count: 0,
    };
  }
};

/**
 * Get admin comments (admin only)
 * @param {String} token - Admin authentication token
 * @param {Object} options - Query options (page, limit, search, filter)
 * @returns {Promise<Object>}
 */
export const getAdminComments = async (token, options = {}) => {
  try {
    if (!token) {
      throw new Error('Authentication required');
    }

    const { page = 1, limit = 50, search = '', filter = '' } = options;

    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (search) params.append('search', search);
    if (filter) params.append('filter', filter);

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };

    const response = await fetch(`${API_URL}/api/admin/comments?${params.toString()}`, {
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch comments');
    }

    return data;
  } catch (error) {
    console.error('Error fetching admin comments:', error);
    return {
      success: false,
      data: { comments: [] },
      count: 0,
    };
  }
};

/**
 * Delete a comment (admin only)
 * @param {String} id - Comment ID
 * @param {String} token - Admin authentication token
 * @returns {Promise<Object>}
 */
export const deleteComment = async (id, token) => {
  try {
    if (!token) {
      throw new Error('Authentication required');
    }

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };

    const response = await fetch(`${API_URL}/api/comments/${id}`, {
      method: 'DELETE',
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete comment');
    }

    return data;
  } catch (error) {
    console.error('Error deleting comment:', error);
    return {
      success: false,
      message: error.message || 'Failed to delete comment',
    };
  }
};

/**
 * Delete a comment from admin panel (admin only)
 * @param {String} id - Comment ID
 * @param {String} token - Admin authentication token
 * @returns {Promise<Object>}
 */
export const adminDeleteComment = async (id, token) => {
  try {
    if (!token) {
      throw new Error('Authentication required');
    }

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };

    const response = await fetch(`${API_URL}/api/admin/comments/${id}`, {
      method: 'DELETE',
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete comment');
    }

    return data;
  } catch (error) {
    console.error('Error deleting comment:', error);
    return {
      success: false,
      message: error.message || 'Failed to delete comment',
    };
  }
};

/**
 * Get admin comments (alias for getAdminComments)
 * @param {String} token - Admin authentication token
 * @param {Object} options - Query options (page, limit, search, filter)
 * @returns {Promise<Object>}
 */
export const adminGetComments = async (token, options = {}) => {
  return getAdminComments(token, options);
};

/**
 * Like or unlike a comment
 * @param {String} id - Comment ID
 * @param {String} token - User authentication token
 * @returns {Promise<Object>}
 */
export const likeComment = async (id, token) => {
  try {
    if (!token) {
      return {
        success: false,
        message: 'Authentication required',
      };
    }

    if (!id) {
      return {
        success: false,
        message: 'Comment ID is required',
      };
    }

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };

    const url = `${API_URL}/api/comments/${id}/like`;
    console.log('Like API call:', url);

    const response = await fetch(url, {
      method: 'POST',
      headers,
    });

    const data = await response.json();
    console.log('Like API response:', data);

    if (!response.ok) {
      return {
        success: false,
        message: data.message || 'Failed to like comment',
        error: data.error || data.message,
      };
    }

    return data;
  } catch (error) {
    console.error('Error liking comment:', error);
    return {
      success: false,
      message: error.message || 'Failed to like comment',
      error: error.message,
    };
  }
};

/**
 * Report a comment
 * @param {String} id - Comment ID
 * @param {String} token - User authentication token
 * @returns {Promise<Object>}
 */
export const reportComment = async (id, token) => {
  try {
    if (!token) {
      return {
        success: false,
        message: 'Authentication required',
      };
    }

    if (!id) {
      return {
        success: false,
        message: 'Comment ID is required',
      };
    }

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };

    const url = `${API_URL}/api/comments/${id}/report`;
    console.log('Report API call:', url);

    const response = await fetch(url, {
      method: 'POST',
      headers,
    });

    const data = await response.json();
    console.log('Report API response:', data);

    if (!response.ok) {
      return {
        success: false,
        message: data.message || 'Failed to report comment',
        error: data.error || data.message,
      };
    }

    return data;
  } catch (error) {
    console.error('Error reporting comment:', error);
    return {
      success: false,
      message: error.message || 'Failed to report comment',
      error: error.message,
    };
  }
};

