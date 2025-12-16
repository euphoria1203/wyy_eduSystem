import { login } from '../api.js';

export default {
    template: `
    <div class="login-container">
        <el-card class="login-card">
            <template #header>
                <div style="text-align: center; font-size: 20px; font-weight: bold;">
                    教务管理系统登录
                </div>
            </template>
            <el-form :model="form" :rules="rules" ref="formRef" label-width="0px">
                <el-form-item prop="username">
                    <el-input v-model="form.username" placeholder="用户名" prefix-icon="User"></el-input>
                </el-form-item>
                <el-form-item prop="password">
                    <el-input v-model="form.password" type="password" placeholder="密码" prefix-icon="Lock" show-password></el-input>
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" style="width: 100%;" @click="handleLogin" :loading="loading">登录</el-button>
                </el-form-item>
                <div style="text-align: right;">
                    <el-link type="primary" @click="$router.push('/register')">没有账号？去注册</el-link>
                </div>
            </el-form>
        </el-card>
    </div>
    `,
    data() {
        return {
            form: {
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
            this.$refs.formRef.validate(async (valid) => {
                if (valid) {
                    this.loading = true;
                    try {
                        const data = await login(this.form);
                        localStorage.setItem('token', data.token);
                        localStorage.setItem('user', JSON.stringify(data));
                        
                        ElementPlus.ElMessage.success('登录成功');
                        
                        if (data.role === 'student') {
                            this.$router.push('/student/home');
                        } else if (data.role === 'teacher') {
                            this.$router.push('/teacher/home');
                        } else if (data.role === 'admin') {
                            this.$router.push('/admin/home');
                        } else {
                            this.$router.push('/');
                        }
                    } catch (error) {
                        console.error(error);
                    } finally {
                        this.loading = false;
                    }
                }
            });
        }
    }
};
