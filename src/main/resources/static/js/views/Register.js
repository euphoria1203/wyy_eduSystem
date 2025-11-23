import request from '../api.js';

export default {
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
            form: {
                username: '',
                password: '',
                confirmPassword: '',
                role: 'student'
            },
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
        // Reuse styles from Login
        const style = document.createElement('style');
        style.innerHTML = 
            '.login-container {' +
            '    display: flex;' +
            '    justify-content: center;' +
            '    align-items: center;' +
            '    height: 100vh;' +
            '    background-color: #2d3a4b;' +
            '}' +
            '.login-card {' +
            '    width: 400px;' +
            '}' +
            '.card-header {' +
            '    text-align: center;' +
            '    font-size: 20px;' +
            '    font-weight: bold;' +
            '}';
        document.head.appendChild(style);
    }
};
