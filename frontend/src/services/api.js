import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Token management
const getToken = () => localStorage.getItem('auth_token');
const setToken = (token) => localStorage.setItem('auth_token', token);
const removeToken = () => localStorage.removeItem('auth_token');

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      removeToken();
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: async (userData) => {
    const response = await apiClient.post('/auth/register', userData);
    if (response.data.access_token) {
      setToken(response.data.access_token);
    }
    return response.data;
  },

  login: async (credentials) => {
    const response = await apiClient.post('/auth/login', credentials);
    if (response.data.access_token) {
      setToken(response.data.access_token);
    }
    return response.data;
  },

  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      removeToken();
    }
  },

  getProfile: async () => {
    const response = await apiClient.get('/auth/profile');
    return response.data;
  },

  verifyToken: async () => {
    const response = await apiClient.get('/auth/verify');
    return response.data;
  }
};

// Manga API
export const mangaAPI = {
  getFeatured: async (limit = 8) => {
    const response = await apiClient.get(`/manga/featured?limit=${limit}`);
    return response.data;
  },

  getTrending: async (period = 'day', limit = 10) => {
    const response = await apiClient.get(`/manga/trending?period=${period}&limit=${limit}`);
    return response.data;
  },

  getPopular: async (limit = 10) => {
    const response = await apiClient.get(`/manga/popular?limit=${limit}`);
    return response.data;
  },

  getLatest: async (limit = 10) => {
    const response = await apiClient.get(`/manga/latest?limit=${limit}`);
    return response.data;
  },

  search: async (query, filters = {}) => {
    const params = new URLSearchParams({ q: query, ...filters });
    const response = await apiClient.get(`/manga/search?${params}`);
    return response.data;
  },

  getDetails: async (mangaId) => {
    const response = await apiClient.get(`/manga/${mangaId}`);
    return response.data;
  },

  create: async (mangaData) => {
    const response = await apiClient.post('/manga/create', mangaData);
    return response.data;
  },

  uploadCover: async (mangaId, coverFile) => {
    const formData = new FormData();
    formData.append('cover_image', coverFile);
    
    const response = await apiClient.post(`/manga/${mangaId}/cover`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  toggleBookmark: async (mangaId) => {
    const response = await apiClient.post(`/manga/${mangaId}/bookmark`);
    return response.data;
  },

  getUserBookmarks: async () => {
    const response = await apiClient.get('/manga/user/bookmarks');
    return response.data;
  },

  createChapter: async (mangaId, chapterData) => {
    const response = await apiClient.post(`/chapters/${mangaId}/chapters`, chapterData);
    return response.data;
  },

  uploadPages: async (mangaId, chapterNumber, pageFiles) => {
    const formData = new FormData();
    pageFiles.forEach((file, index) => {
      formData.append('pages', file);
    });

    const response = await apiClient.post(
      `/chapters/${mangaId}/chapters/${chapterNumber}/pages`, 
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      }
    );
    return response.data;
  }
};

// Chapters API
export const chaptersAPI = {
  getMangaChapters: async (mangaId) => {
    const response = await apiClient.get(`/chapters/${mangaId}/chapters`);
    return response.data;
  },

  getChapterDetails: async (mangaId, chapterNumber) => {
    const response = await apiClient.get(`/chapters/${mangaId}/chapters/${chapterNumber}`);
    return response.data;
  },

  uploadPages: async (mangaId, chapterNumber, pageFiles) => {
    const formData = new FormData();
    pageFiles.forEach((file, index) => {
      formData.append('pages', file);
    });

    const response = await apiClient.post(
      `/chapters/${mangaId}/chapters/${chapterNumber}/pages`, 
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      }
    );
    return response.data;
  },

  createChapter: async (mangaId, chapterData) => {
    const response = await apiClient.post(`/chapters/${mangaId}/chapters`, chapterData);
    return response.data;
  },

  updateReadingProgress: async (mangaId, chapterNumber, pageNumber = 0) => {
    const response = await apiClient.post('/chapters/reading/progress', {
      manga_id: mangaId,
      chapter_number: chapterNumber,
      page_number: pageNumber
    });
    return response.data;
  },

  getReadingHistory: async () => {
    const response = await apiClient.get('/chapters/reading/history');
    return response.data;
  }
};

// Genres API
export const genresAPI = {
  getAll: async () => {
    const response = await apiClient.get('/genres/');
    return response.data;
  },

  getTypes: async () => {
    const response = await apiClient.get('/genres/types');
    return response.data;
  },

  getPopular: async (limit = 10) => {
    const response = await apiClient.get(`/genres/popular?limit=${limit}`);
    return response.data;
  }
};

// Utility functions
export { getToken, setToken, removeToken };