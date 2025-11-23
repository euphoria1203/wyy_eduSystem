const request = axios.create({
    baseURL: '/', // Base URL is root since we are serving from same origin
    timeout: 5000
});

// Request interceptor
request.interceptors.request.use(
    config => {
        // If we had a token in localStorage, we would add it here.
        // But the backend sets a cookie, so browser handles it automatically.
        return config;
    },
    error => {
        return Promise.reject(error);
    }
);

// Response interceptor
request.interceptors.response.use(
    response => {
        const res = response.data;
        // Handle NOTLOGIN
        if (res.code === 0 && res.msg === 'NOTLOGIN') {
            localStorage.removeItem('user');
            window.location.hash = '/login';
            return Promise.reject(new Error('未登录'));
        }
        return res;
    },
    error => {
        if (error.response && error.response.status === 401) {
            // Redirect to login
            localStorage.removeItem('user');
            window.location.hash = '/login';
        }
        return Promise.reject(error);
    }
);

export default request;
