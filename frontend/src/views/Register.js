import { ElMessage } from 'element-plus';
import { register } from '../api.js';
import { User, Lock, School } from '@element-plus/icons-vue';

export default {
    components: { User, Lock, School },
    template: `
    <div class="login-wrapper">
        <div class="login-box register-box">
            <div class="login-header">
                <div class="logo-circle">
                    <el-icon><School /></el-icon>
                </div>
                <h2>创建账号</h2>
                <p class="sub-title">请填写以下信息完成注册</p>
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
                    ></el-input>
                </el-form-item>
                <el-form-item prop="confirmPassword">
                    <el-input 
                        v-model="form.confirmPassword" 
                        type="password" 
                        placeholder="请再次输入密码" 
                        :prefix-icon="Lock" 
                        show-password
                    ></el-input>
                </el-form-item>
                <el-form-item prop="role">
                    <div class="role-select">
                        <el-radio-group v-model="form.role" fill="#764ba2">
                            <el-radio-button label="student">我是学生</el-radio-button>
                            <el-radio-button label="teacher">我是教师</el-radio-button>
                        </el-radio-group>
                    </div>
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" class="login-btn" @click="handleRegister" :loading="loading" round>
                        立即注册
                    </el-button>
                </el-form-item>
                <div class="form-footer">
                    <span class="no-account">已有账号？</span>
                    <el-link type="primary" :underline="false" @click="$router.push('/login')">去登录</el-link>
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

            .role-select {
                display: flex;
                justify-content: center;
                width: 100%;
            }
            
            .role-select .el-radio-group {
                width: 100%;
                display: flex;
            }
            
            .role-select .el-radio-button {
                flex: 1;
            }
            
            .role-select .el-radio-button__inner {
                width: 100%;
                border-radius: 20px;
                border: 1px solid #dcdfe6;
                box-shadow: none !important;
            }
            
            .role-select .el-radio-button:first-child .el-radio-button__inner {
                border-radius: 20px 0 0 20px;
            }
            
            .role-select .el-radio-button:last-child .el-radio-button__inner {
                border-radius: 0 20px 20px 0;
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
            loading: false,
            User, Lock // Expose icons
        };
    },
    methods: {
        handleRegister() {
            this.$refs.formRef.validate(async (valid) => {
                if (valid) {
                    this.loading = true;
                    try {
                        await register({
                            username: this.form.username,
                            password: this.form.password,
                            role: this.form.role
                        });
                        ElMessage.success('注册成功，请登录');
                        this.$router.push('/login');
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

