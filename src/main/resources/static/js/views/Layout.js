export default {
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
                            <el-icon><User /></el-icon>
                            <span>个人信息</span>
                        </el-menu-item>
                        <el-menu-item index="/student/courses">
                            <el-icon><Reading /></el-icon>
                            <span>我的课程</span>
                        </el-menu-item>
                        <el-menu-item index="/student/scores">
                            <el-icon><DataLine /></el-icon>
                            <span>我的成绩</span>
                        </el-menu-item>
                        <el-menu-item index="/student/select-course">
                            <el-icon><Plus /></el-icon>
                            <span>选课中心</span>
                        </el-menu-item>
                    </template>

                    <template v-if="role === 'teacher'">
                        <el-menu-item index="/teacher">
                            <el-icon><User /></el-icon>
                            <span>个人信息</span>
                        </el-menu-item>
                        <el-menu-item index="/teacher/courses">
                            <el-icon><Reading /></el-icon>
                            <span>课程管理</span>
                        </el-menu-item>
                        <el-menu-item index="/teacher/grades">
                            <el-icon><Edit /></el-icon>
                            <span>成绩录入</span>
                        </el-menu-item>
                    </template>

                    <template v-if="role === 'admin'">
                        <el-menu-item index="/admin">
                            <el-icon><UserFilled /></el-icon>
                            <span>用户管理</span>
                        </el-menu-item>
                        <el-menu-item index="/admin/departments">
                            <el-icon><OfficeBuilding /></el-icon>
                            <span>院系管理</span>
                        </el-menu-item>
                    </template>
                </el-menu>
            </el-aside>
            <el-container>
                <el-header style="text-align: right; font-size: 12px; background-color: #fff; border-bottom: 1px solid #e6e6e6; line-height: 60px;">
                    <el-dropdown @command="handleCommand">
                        <span class="el-dropdown-link" style="cursor: pointer; display: flex; align-items: center;">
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
        return {
            username: '',
            role: ''
        };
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
                // Also call backend logout if exists, or just clear cookie
                document.cookie = 'token=; Max-Age=0; path=/';
                this.$router.push('/login');
            }
        }
    }
};
