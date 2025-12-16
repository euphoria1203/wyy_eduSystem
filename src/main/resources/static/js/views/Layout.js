export default {
    template: `
    <el-container class="layout-container">
        <el-aside :width="isCollapse ? '64px' : '200px'">
            <div style="height: 60px; line-height: 60px; text-align: center; font-size: 18px; font-weight: bold; overflow: hidden; white-space: nowrap;">
                <span v-if="!isCollapse">教务管理系统</span>
                <span v-else>教务</span>
            </div>
            <el-menu
                :default-active="$route.path"
                background-color="#304156"
                text-color="#bfcbd9"
                active-text-color="#409EFF"
                :collapse="isCollapse"
                router
                style="border: none;"
            >
                <!-- Student Menu -->
                <template v-if="user.role === 'student'">
                    <el-menu-item index="/student/home">
                        <el-icon><HomeFilled /></el-icon>
                        <template #title>首页</template>
                    </el-menu-item>
                    <el-menu-item index="/student/info">
                        <el-icon><User /></el-icon>
                        <template #title>个人信息</template>
                    </el-menu-item>
                    <el-menu-item index="/student/select-course">
                        <el-icon><List /></el-icon>
                        <template #title>选课中心</template>
                    </el-menu-item>
                    <el-menu-item index="/student/my-courses">
                        <el-icon><Calendar /></el-icon>
                        <template #title>我的课表</template>
                    </el-menu-item>
                    <el-menu-item index="/student/my-scores">
                        <el-icon><Trophy /></el-icon>
                        <template #title>成绩查询</template>
                    </el-menu-item>
                </template>

                <!-- Teacher Menu -->
                <template v-if="user.role === 'teacher'">
                    <el-menu-item index="/teacher/home">
                        <el-icon><HomeFilled /></el-icon>
                        <template #title>首页</template>
                    </el-menu-item>
                    <el-menu-item index="/teacher/info">
                        <el-icon><User /></el-icon>
                        <template #title>个人信息</template>
                    </el-menu-item>
                    <el-menu-item index="/teacher/my-courses">
                        <el-icon><Reading /></el-icon>
                        <template #title>课程管理</template>
                    </el-menu-item> 
                </template>

                <!-- Admin Menu -->
                <template v-if="user.role === 'admin'">
                    <el-menu-item index="/admin/home">
                        <el-icon><HomeFilled /></el-icon>
                        <template #title>首页</template>
                    </el-menu-item>
                    <el-menu-item index="/admin/users">
                        <el-icon><UserFilled /></el-icon>
                        <template #title>用户管理</template>
                    </el-menu-item>
                </template>
            </el-menu>
        </el-aside>
        <el-container>
            <el-header>
                <div style="display: flex; align-items: center;">
                    <el-icon 
                        style="font-size: 20px; cursor: pointer; margin-right: 15px;" 
                        @click="isCollapse = !isCollapse"
                    >
                        <Fold v-if="!isCollapse" />
                        <Expand v-else />
                    </el-icon>
                    <el-breadcrumb separator="/">
                        <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
                        <el-breadcrumb-item>{{ $route.meta.title }}</el-breadcrumb-item>
                    </el-breadcrumb>
                </div>
                <div style="display: flex; align-items: center;">
                    <span style="margin-right: 15px;">欢迎，{{ user.username }}</span>
                    <el-button type="danger" size="small" @click="logout">退出登录</el-button>
                </div>
            </el-header>
            <el-main>
                <router-view></router-view>
            </el-main>
        </el-container>
    </el-container>
    `,
    data() {
        return {
            isCollapse: false,
            user: JSON.parse(localStorage.getItem('user') || '{}')
        };
    },
    methods: {
        logout() {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            this.$router.push('/login');
            ElementPlus.ElMessage.success('已退出登录');
        }
    }
};
