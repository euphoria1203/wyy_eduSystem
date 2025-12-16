import { ElMessage } from 'element-plus';
import { login } from '../api.js';
import { User, Lock, School } from '@element-plus/icons-vue';

export default {
    components: { User, Lock, School },
    template: `
    <div class="login-wrapper">
        <div class="login-box">
            <div class="login-header">
                <div class="logo-circle">
                    <el-icon><School /></el-icon>
                </div>
                <h2>教务管理系统</h2>
                <p class="sub-title">欢迎回来，请登录您的账号</p>
            </div>
            
            <el-form :model="form" :rules="rules" ref="formRef" size="large" class="login-form">
                <el-form-item prop="username">
                    <el-input 
                        v-model="form.username" 
                        placeholder="请输入用户名" 
                        :prefix-icon="User"
                        clearable
                    ></el-input>
                </el-form-item>
                <el-form-item prop="password">
                    <el-input 
                        v-model="form.password" 
                        type="password" 
                        placeholder="请输入密码" 
                        :prefix-icon="Lock" 
                        show-password
                        @keyup.enter="handleLogin"
                    ></el-input>
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" class="login-btn" @click="handleLogin" :loading="loading" round>
                        立即登录
                    </el-button>
                </el-form-item>
                <div class="form-footer">
                    <span class="no-account">还没有账号？</span>
                    <el-link type="primary" :underline="false" @click="$router.push('/register')">立即注册</el-link>
                </div>
            </el-form>
        </div>

        <component is="style">
            .login-wrapper {
                display: flex;
                justify-content: center;
                align-items: center;
                height: 100vh;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                position: relative;
                overflow: hidden;
            }
            
            /* 装饰背景圆 */
            .login-wrapper::before {
                content: '';
                position: absolute;
                width: 400px;
                height: 400px;
                background: rgba(255, 255, 255, 0.1);
                border-radius: 50%;
                top: -100px;
                left: -100px;
            }
            
            .login-wrapper::after {
                content: '';
                position: absolute;
                width: 300px;
                height: 300px;
                background: rgba(255, 255, 255, 0.1);
                border-radius: 50%;
                bottom: -50px;
                right: -50px;
            }

            .login-box {
                width: 400px;
                padding: 40px;
                background: #ffffff;
                border-radius: 16px;
                box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
                z-index: 1;
                transition: transform 0.3s;
            }
            
            .login-box:hover {
                transform: translateY(-5px);
            }

            .login-header {
                text-align: center;
                margin-bottom: 30px;
            }

            .logo-circle {
                width: 64px;
                height: 64px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 16px;
                color: #fff;
                font-size: 32px;
                box-shadow: 0 4px 10px rgba(118, 75, 162, 0.3);
            }

            .login-header h2 {
                margin: 0 0 8px;
                color: #303133;
                font-size: 24px;
                font-weight: 600;
            }

            .sub-title {
                margin: 0;
                color: #909399;
                font-size: 14px;
            }

            .login-form .el-input__wrapper {
                border-radius: 20px;
                background-color: #f5f7fa;
                box-shadow: none !important;
                border: 1px solid transparent;
                transition: all 0.3s;
            }
            
            .login-form .el-input__wrapper:hover,
            .login-form .el-input__wrapper.is-focus {
                background-color: #fff;
                border-color: #764ba2;
                box-shadow: 0 0 0 1px #764ba2 !important;
            }

            .login-btn {
                width: 100%;
                height: 44px;
                font-size: 16px;
                background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
                border: none;
                margin-top: 10px;
                transition: all 0.3s;
            }
            
            .login-btn:hover {
                opacity: 0.9;
                transform: scale(1.02);
            }

            .form-footer {
                text-align: center;
                margin-top: 16px;
                font-size: 14px;
            }

            .no-account {
                color: #909399;
                margin-right: 4px;
            }
        </component>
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
            loading: false,
            User, Lock // Expose icons to template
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
                        
                        ElMessage.success('登录成功');
                        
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

