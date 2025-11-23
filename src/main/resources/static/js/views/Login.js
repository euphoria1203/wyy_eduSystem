import request from '../api.js';

export default {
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
            loginForm: {
                username: '',
                password: ''
            },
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
                            const role = res.data.role;
                            localStorage.setItem('user', JSON.stringify(res.data));
                            
                            if (role === 'student') {
                                this.$router.push('/student');
                            } else if (role === 'teacher') {
                                this.$router.push('/teacher');
                            } else if (role === 'admin') {
                                this.$router.push('/admin');
                            } else {
                                this.$message.warning('未知角色');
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
        // Add styles dynamically
        const style = document.createElement('style');
        style.innerHTML = \`
            .login-container {
                display: flex;
                justify-content: center;
                align-items: center;
                height: 100vh;
                background-color: #2d3a4b;
            }
            .login-card {
                width: 400px;
            }
            .card-header {
                text-align: center;
                font-size: 20px;
                font-weight: bold;
            }
        \`;
        document.head.appendChild(style);
    }
};
