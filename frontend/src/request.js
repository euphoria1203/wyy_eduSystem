import axios from 'axios';
import { ElMessage } from 'element-plus';

const request = axios.create({
    baseURL: '/api', // Use proxy
    timeout: 5000
});

// Request interceptor
request.interceptors.request.use(
    config => {
        const token = localStorage.getItem('token');
        if (token) {
            // config.headers['Authorization'] = token; // If needed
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
            ElMessage.error(res.msg || 'Error');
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
        ElMessage.error(msg);
        return Promise.reject(error);
    }
);

export default request;
