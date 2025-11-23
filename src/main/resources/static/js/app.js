// 创建 API 请求客户端
const request = axios.create({
    baseURL: '/',
    timeout: 5000
});

// 响应拦截器
request.interceptors.response.use(
    response => {
        const res = response.data;
        if (res.code === 0 && res.msg === 'NOTLOGIN') {
            localStorage.removeItem('user');
            window.location.hash = '/login';
            return Promise.reject(new Error('未登录'));
        }
        return res;
    },
    error => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('user');
            window.location.hash = '/login';
        }
        return Promise.reject(error);
    }
);

// 全局注册 request
window.request = request;

// ============ 组件定义 ============

// 登录组件
const Login = {
    template: `
        <div class="login-container">
            <el-card class="login-card">
                <template #header>
                    <div class="card-header">
                        <span>教务管理系统登录</span>
                    </div>
                </template>
                <el-form :model="loginForm" :rules="rules" ref="loginFormRef" label-width="0px">
                    <el-form-item prop="username">
                        <el-input v-model="loginForm.username" placeholder="用户名" prefix-icon="User"></el-input>
                    </el-form-item>
                    <el-form-item prop="password">
                        <el-input v-model="loginForm.password" type="password" placeholder="密码" prefix-icon="Lock" show-password></el-input>
                    </el-form-item>
                    <el-form-item>
                        <el-button type="primary" :loading="loading" @click="handleLogin" style="width: 100%">登录</el-button>
                    </el-form-item>
                    <div style="text-align: right;">
                        <el-link type="primary" @click="$router.push('/register')">注册账号</el-link>
                    </div>
                </el-form>
            </el-card>
        </div>
    `,
    data() {
        return {
            loginForm: { username: '', password: '' },
            rules: {
                username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
                password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
            },
            loading: false
        };
    },
    methods: {
        handleLogin() {
            this.$refs.loginFormRef.validate(async (valid) => {
                if (valid) {
                    this.loading = true;
                    try {
                        const res = await request.post('/auth/login', this.loginForm);
                        if (res.code === 1) {
                            this.$message.success('登录成功');
                            localStorage.setItem('user', JSON.stringify(res.data));
                            const role = res.data.role;
                            if (role === 'student') {
                                this.$router.push('/student');
                            } else if (role === 'teacher') {
                                this.$router.push('/teacher');
                            } else if (role === 'admin') {
                                this.$router.push('/admin');
                            }
                        } else {
                            this.$message.error(res.msg || '登录失败');
                        }
                    } catch (error) {
                        console.error(error);
                        this.$message.error('系统错误');
                    } finally {
                        this.loading = false;
                    }
                }
            });
        }
    },
    mounted() {
        const style = document.createElement('style');
        style.innerHTML = '.login-container { display: flex; justify-content: center; align-items: center; height: 100vh; background-color: #2d3a4b; } .login-card { width: 400px; } .card-header { text-align: center; font-size: 20px; font-weight: bold; }';
        document.head.appendChild(style);
    }
};

// 注册组件
const Register = {
    template: `
        <div class="login-container">
            <el-card class="login-card">
                <template #header>
                    <div class="card-header">
                        <span>注册新账号</span>
                    </div>
                </template>
                <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
                    <el-form-item label="用户名" prop="username">
                        <el-input v-model="form.username" placeholder="请输入用户名"></el-input>
                    </el-form-item>
                    <el-form-item label="密码" prop="password">
                        <el-input v-model="form.password" type="password" placeholder="请输入密码" show-password></el-input>
                    </el-form-item>
                    <el-form-item label="确认密码" prop="confirmPassword">
                        <el-input v-model="form.confirmPassword" type="password" placeholder="请再次输入密码" show-password></el-input>
                    </el-form-item>
                    <el-form-item label="角色" prop="role">
                        <el-radio-group v-model="form.role">
                            <el-radio label="student">学生</el-radio>
                            <el-radio label="teacher">教师</el-radio>
                        </el-radio-group>
                    </el-form-item>
                    <el-form-item>
                        <el-button type="primary" :loading="loading" @click="handleRegister" style="width: 100%">注册</el-button>
                    </el-form-item>
                    <div style="text-align: right;">
                        <el-link type="primary" @click="$router.push('/login')">已有账号？去登录</el-link>
                    </div>
                </el-form>
            </el-card>
        </div>
    `,
    data() {
        const validatePass2 = (rule, value, callback) => {
            if (value === '') {
                callback(new Error('请再次输入密码'));
            } else if (value !== this.form.password) {
                callback(new Error('两次输入密码不一致!'));
            } else {
                callback();
            }
        };
        return {
            form: { username: '', password: '', confirmPassword: '', role: 'student' },
            rules: {
                username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
                password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
                confirmPassword: [{ validator: validatePass2, trigger: 'blur' }],
                role: [{ required: true, message: '请选择角色', trigger: 'change' }]
            },
            loading: false
        };
    },
    methods: {
        handleRegister() {
            this.$refs.formRef.validate(async (valid) => {
                if (valid) {
                    this.loading = true;
                    try {
                        const res = await request.post('/auth/register', {
                            username: this.form.username,
                            password: this.form.password,
                            role: this.form.role
                        });
                        if (res.code === 1) {
                            this.$message.success('注册成功，请登录');
                            this.$router.push('/login');
                        } else {
                            this.$message.error(res.msg || '注册失败');
                        }
                    } catch (error) {
                        console.error(error);
                        this.$message.error('系统错误');
                    } finally {
                        this.loading = false;
                    }
                }
            });
        }
    },
    mounted() {
        const style = document.createElement('style');
        style.innerHTML = '.login-container { display: flex; justify-content: center; align-items: center; height: 100vh; background-color: #2d3a4b; } .login-card { width: 400px; } .card-header { text-align: center; font-size: 20px; font-weight: bold; }';
        document.head.appendChild(style);
    }
};

// 布局组件
const Layout = {
    template: `
        <el-container style="height: 100vh;">
            <el-aside width="200px" style="background-color: #545c64">
                <div style="height: 60px; line-height: 60px; text-align: center; color: #fff; font-size: 18px; font-weight: bold;">
                    教务系统
                </div>
                <el-menu
                    :default-active="$route.path"
                    background-color="#545c64"
                    text-color="#fff"
                    active-text-color="#ffd04b"
                    router
                    style="border-right: none;"
                >
                    <template v-if="role === 'student'">
                        <el-menu-item index="/student">
                            <span>个人信息</span>
                        </el-menu-item>
                        <el-menu-item index="/student/courses">
                            <span>我的课程</span>
                        </el-menu-item>
                        <el-menu-item index="/student/scores">
                            <span>我的成绩</span>
                        </el-menu-item>
                        <el-menu-item index="/student/select-course">
                            <span>选课中心</span>
                        </el-menu-item>
                    </template>

                    <template v-if="role === 'teacher'">
                        <el-menu-item index="/teacher">
                            <span>个人信息</span>
                        </el-menu-item>
                        <el-menu-item index="/teacher/courses">
                            <span>课程管理</span>
                        </el-menu-item>
                        <el-menu-item index="/teacher/grades">
                            <span>成绩录入</span>
                        </el-menu-item>
                    </template>

                    <template v-if="role === 'admin'">
                        <el-menu-item index="/admin">
                            <span>用户管理</span>
                        </el-menu-item>
                    </template>
                </el-menu>
            </el-aside>
            <el-container>
                <el-header style="text-align: right; font-size: 12px; background-color: #fff; border-bottom: 1px solid #e6e6e6; line-height: 60px;">
                    <el-dropdown @command="handleCommand">
                        <span style="cursor: pointer;">
                            {{ username }}
                            <el-icon class="el-icon--right"><arrow-down /></el-icon>
                        </span>
                        <template #dropdown>
                            <el-dropdown-menu>
                                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
                            </el-dropdown-menu>
                        </template>
                    </el-dropdown>
                </el-header>
                <el-main style="background-color: #f0f2f5; padding: 20px;">
                    <router-view></router-view>
                </el-main>
            </el-container>
        </el-container>
    `,
    data() {
        return { username: '', role: '' };
    },
    created() {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            const user = JSON.parse(userStr);
            this.username = user.username || '用户';
            this.role = user.role;
        } else {
            this.$router.push('/login');
        }
    },
    methods: {
        handleCommand(command) {
            if (command === 'logout') {
                localStorage.removeItem('user');
                document.cookie = 'token=; Max-Age=0; path=/';
                this.$router.push('/login');
            }
        }
    }
};

// 简单占位符组件
const StudentInfo = { template: '<div><h2>学生个人信息</h2><p>开发中...</p></div>' };
const StudentCourses = { template: '<div><h2>我的课程</h2><p>开发中...</p></div>' };
const StudentScores = { template: '<div><h2>我的成绩</h2><p>开发中...</p></div>' };
const SelectCourse = { template: '<div><h2>选课中心</h2><p>开发中...</p></div>' };
const TeacherInfo = { template: '<div><h2>教师个人信息</h2><p>开发中...</p></div>' };
const CourseManage = { template: '<div><h2>课程管理</h2><p>开发中...</p></div>' };
const GradeManage = { template: '<div><h2>成绩录入</h2><p>开发中...</p></div>' };

// ============ 路由配置 ============
const routes = [
    { path: '/', redirect: '/login' },
    { path: '/login', component: Login },
    { path: '/register', component: Register },
    {
        path: '/student',
        component: Layout,
        children: [
            { path: '', component: StudentInfo },
            { path: 'courses', component: StudentCourses },
            { path: 'scores', component: StudentScores },
            { path: 'select-course', component: SelectCourse }
        ]
    },
    {
        path: '/teacher',
        component: Layout,
        children: [
            { path: '', component: TeacherInfo },
            { path: 'courses', component: CourseManage },
            { path: 'grades', component: GradeManage }
        ]
    },
    {
        path: '/admin',
        component: Layout,
        children: [
            { path: '', component: { template: '<div><h2>管理员功能开发中...</h2></div>' } }
        ]
    }
];

const router = VueRouter.createRouter({
    history: VueRouter.createWebHashHistory(),
    routes
});

router.beforeEach((to, from, next) => {
    const publicPages = ['/login', '/register'];
    const authRequired = !publicPages.includes(to.path);
    const userStr = localStorage.getItem('user');

    if (authRequired && !userStr) {
        return next('/login');
    }
    
    if (userStr) {
        const user = JSON.parse(userStr);
        if (to.path.startsWith('/student') && user.role !== 'student') {
            return next('/' + user.role);
        }
        if (to.path.startsWith('/teacher') && user.role !== 'teacher') {
            return next('/' + user.role);
        }
        if (to.path.startsWith('/admin') && user.role !== 'admin') {
            return next('/' + user.role);
        }
    }

    next();
});

// ============ 创建 Vue 应用 ============
const app = Vue.createApp({});

app.use(router);
app.use(ElementPlus);

// 注册 Element Plus 图标
if (typeof ElementPlusIconsVue !== 'undefined') {
    for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
        app.component(key, component);
    }
}

app.mount('#app');
