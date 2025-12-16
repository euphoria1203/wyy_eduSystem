const request = axios.create({
    baseURL: '', // Same origin
    timeout: 5000
});

// Request interceptor
request.interceptors.request.use(
    config => {
        const token = localStorage.getItem('token');
        if (token) {
            // Although we set cookie in backend, some APIs might check header too, or just for consistency
            // But backend LoginController sets cookie. 
            // If backend uses cookie for auth, browser sends it automatically.
            // If backend uses header, we need this. 
            // Let's assume backend might check header or cookie.
            // But wait, LoginController sets cookie.
        }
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
        if (res.code === 1) {
            return res.data;
        } else {
            ElementPlus.ElMessage.error(res.msg || 'Error');
            return Promise.reject(new Error(res.msg || 'Error'));
        }
    },
    error => {
        console.log('err' + error);
        let msg = error.message;
        if (error.response) {
            if (error.response.status === 401) {
                msg = '未登录或登录过期，请重新登录';
                localStorage.removeItem('user');
                localStorage.removeItem('token');
                window.location.href = '/#/login';
            } else if (error.response.data && error.response.data.msg) {
                msg = error.response.data.msg;
            }
        }
        ElementPlus.ElMessage.error(msg);
        return Promise.reject(error);
    }
);

export default request;
