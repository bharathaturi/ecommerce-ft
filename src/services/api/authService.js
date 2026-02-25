import API from './axios';

const authService = {
  register: (userData) => {
    return API.post('/auth/register', userData);
  },

  login: (credentials) => {
    return API.post('/auth/login', credentials);
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return Promise.resolve();
  },

  refreshToken: () => {
    return API.post('/auth/refresh-token');
  },
};

export default authService;
