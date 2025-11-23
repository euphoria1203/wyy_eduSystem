// 公共工具函数
const API_BASE_URL = 'http://localhost:8080';

// 获取token
function getToken() {
    return localStorage.getItem('token');
}

// 设置token
function setToken(token) {
    localStorage.setItem('token', token);
}

// 移除token
function removeToken() {
    localStorage.removeItem('token');
}

// 获取用户信息
function getUserInfo() {
    const userInfo = localStorage.getItem('userInfo');
    return userInfo ? JSON.parse(userInfo) : null;
}

// 设置用户信息
function setUserInfo(userInfo) {
    localStorage.setItem('userInfo', JSON.stringify(userInfo));
}

// 清除用户信息
function clearUserInfo() {
    localStorage.removeItem('userInfo');
}

// 检查是否登录
function checkLogin() {
    const token = getToken();
    if (!token) {
        window.location.href = '/login.html';
        return false;
    }
    return true;
}

// 退出登录
function logout() {
    removeToken();
    clearUserInfo();
    // 清除Cookie中的token
    document.cookie = "token=; path=/; max-age=0";
    window.location.href = '/login.html';
}

// 封装请求
async function request(url, method = 'GET', data = null) {
    const token = getToken();
    const config = {
        method: method,
        headers: {
            'Content-Type': 'application/json',
        }
    };
    
    if (token) {
        config.headers['token'] = token;
    }
    
    if (data && (method === 'POST' || method === 'PUT')) {
        config.body = JSON.stringify(data);
    }
    
    console.log('发送请求:', method, API_BASE_URL + url, config);
    
    try {
        const response = await fetch(API_BASE_URL + url, config);
        console.log('响应状态:', response.status, response.statusText);
        
        if (!response.ok) {
            console.error('HTTP错误:', response.status);
            return { code: 0, msg: `HTTP错误: ${response.status}` };
        }
        
        const result = await response.json();
        console.log('响应结果:', result);
        
        if (result.code === 0 && result.msg === 'NOTLOGIN') {
            console.log('未登录，跳转到登录页');
            logout();
            return null;
        }
        
        return result;
    } catch (error) {
        console.error('请求失败:', error);
        return { code: 0, msg: '请求失败: ' + error.message };
    }
}

// GET请求
async function get(url) {
    return request(url, 'GET');
}

// POST请求
async function post(url, data) {
    return request(url, 'POST', data);
}

// PUT请求
async function put(url, data) {
    return request(url, 'PUT', data);
}

// DELETE请求
async function deleteRequest(url) {
    return request(url, 'DELETE');
}

// 显示消息提示
function showMessage(message, type = 'success') {
    // 简单的alert实现，可以后续替换为更美观的提示组件
    if (type === 'success') {
        alert('成功: ' + message);
    } else {
        alert('错误: ' + message);
    }
}

// 格式化日期
function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN');
}

