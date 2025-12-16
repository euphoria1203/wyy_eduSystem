import { ElMessage } from 'element-plus';
import { getTeacherCourses, getClassScoreStats } from '../../api.js';

export default {
    template: `
    <div class="content-card">
        <div style="margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center;">
            <h3 style="margin: 0;">成绩管理</h3>
            <el-button type="primary" @click="loadData" :loading="loading">刷新</el-button>
        </div>

        <el-table :data="tableData" border style="width: 100%" v-loading="loading">
            <el-table-column prop="courseName" label="课程"></el-table-column>
            <el-table-column prop="semester" label="学期" width="120"></el-table-column>
            <el-table-column prop="scheduleTime" label="上课时间"></el-table-column>
            <el-table-column label="人数" width="120">
                <template #default="scope">
                    <span>{{ scope.row.stats?.studentCount || 0 }}</span>
                    <span v-if="scope.row.stats" style="color:#909399;"> / 已录 {{ scope.row.stats.gradedCount || 0 }}</span>
                </template>
            </el-table-column>
            <el-table-column label="平均分" width="120">
                <template #default="scope">
                    {{ formatScore(scope.row.stats?.averageScore) }}
                </template>
            </el-table-column>
            <el-table-column label="最高分" width="120">
                <template #default="scope">
                    {{ formatScore(scope.row.stats?.maxScore) }}
                </template>
            </el-table-column>
            <el-table-column label="最低分" width="120">
                <template #default="scope">
                    {{ formatScore(scope.row.stats?.minScore) }}
                </template>
            </el-table-column>
            <el-table-column label="操作" width="180">
                <template #default="scope">
                    <el-button type="primary" size="small" @click="goStudents(scope.row)">学生成绩</el-button>
                </template>
            </el-table-column>
        </el-table>
    </div>
    `,
    data() {
        return {
            tableData: [],
            loading: false
        };
    },
    created() {
        this.loadData();
    },
    methods: {
        async loadData() {
            this.loading = true;
            try {
                const res = await getTeacherCourses({ page: 1, pageSize: 200 });
                const records = res.records || [];
                const list = await Promise.all(records.map(async (item) => {
                    try {
                        const stats = await getClassScoreStats(item.classId);
                        return { ...item, stats };
                    } catch (e) {
                        console.error(e);
                        ElMessage.error('加载统计失败');
                        return { ...item, stats: {} };
                    }
                }));
                this.tableData = list;
            } catch (e) {
                console.error(e);
                ElMessage.error('加载课程失败');
            } finally {
                this.loading = false;
            }
        },
        formatScore(val) {
            if (val === null || val === undefined) return '—';
            return Number(val).toFixed(2);
        },
        goStudents(row) {
            this.$router.push(`/teacher/class/${row.classId}/students`);
        }
    }
};
