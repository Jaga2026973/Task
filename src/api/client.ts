import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000',
});

// Interceptor to add token to headers
api.interceptors.request.use((config) => {
    let token = localStorage.getItem('auth_token');

    if (token) {
        try {
            // Because useLocalStorage JSON.stringifies the value, we need to parse it
            // if it exists to get the actual raw string token.
            token = JSON.parse(token);
        } catch (e) {
            // If it's not a JSON string, use it as is
        }
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;
