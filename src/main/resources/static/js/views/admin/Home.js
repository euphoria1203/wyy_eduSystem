export default {
    template: `
    <div class="content-card">
        <h2>欢迎使用教务管理系统</h2>
        <p>当前角色：管理员</p>
        <el-row :gutter="20">
            <el-col :span="8">
                <el-card shadow="hover">
                    <template #header>用户统计</template>
                    <div>管理系统用户，包括学生、教师和管理员。</div>
                </el-card>
            </el-col>
            <el-col :span="8">
                <el-card shadow="hover">
                    <template #header>课程管理</template>
                    <div>管理全校课程库信息。</div>
                </el-card>
            </el-col>
            <el-col :span="8">
                <el-card shadow="hover">
                    <template #header>系统设置</template>
                    <div>系统参数配置与维护。</div>
                </el-card>
            </el-col>
        </el-row>
    </div>
    `
};
