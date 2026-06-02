import axios from 'axios';

export const apiClient = axios.create({
    baseURL: 'https://customer-churn-prediction-system-wc78.onrender.com/api',
});

apiClient.interceptors.request.use(config => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) config.headers.Authorization = `Bearer ${user.token}`;
    return config;
});
