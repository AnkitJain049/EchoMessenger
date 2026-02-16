/**
 * API Configuration
 * Base URL is loaded from environment variables (VITE_API_URL)
 * For development: http://localhost:3001
 * For production: Set via .env or environment
 */

export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: `${API_BASE_URL}/api/auth/login`,
    REGISTER: `${API_BASE_URL}/api/auth/register`,
    PROFILE: `${API_BASE_URL}/api/auth/profile`,
    ALL_USERS: (userId) => `${API_BASE_URL}/api/auth/allusers/${userId}`,
  },
  CLOUDINARY: {
    UPLOAD_PHOTO: `${API_BASE_URL}/api/cloudinary/upload-photo`,
  },
  SOCKET: {
    URL: API_BASE_URL,
  },
};
