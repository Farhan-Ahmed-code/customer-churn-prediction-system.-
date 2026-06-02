import axios from 'axios';

export const apiClient = axios.create({
    baseURL: 'http://localhost:5000/api',
});

apiClient.interceptors.request.use(config => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) config.headers.Authorization = `Bearer ${user.token}`;
    return config;
});
