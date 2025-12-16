import { getMyCourses, cancelEnrollment, getStudentInfo } from '../../api.js';

export default {
    template: `
    <div class="content-card">
        <h3>我的课表</h3>
        <el-table :data="tableData" border style="width: 100%" v-loading="loading">
            <el-table-column prop="courseName" label="课程名称"></el-table-column>
            <el-table-column prop="teacherName" label="教师"></el-table-column>
            <el-table-column prop="credits" label="学分" width="80"></el-table-column>
            <el-table-column prop="semester" label="学期" width="150"></el-table-column>
            <el-table-column prop="scheduleTime" label="上课时间"></el-table-column>
            <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                    <el-tag v-if="scope.row.status === 'selectable'">可选</el-tag>
                    <el-tag v-else-if="scope.row.status === 'in_progress'" type="success">进行中</el-tag>
                    <el-tag v-else-if="scope.row.status === 'finished'" type="info">已结课</el-tag>
                </template>
            </el-table-column>
            <el-table-column label="操作" width="100">
                <template #default="scope">
                    <el-popconfirm title="确定退选吗？" @confirm="handleCancel(scope.row)">
                        <template #reference>
                            <el-button type="danger" size="small" :disabled="scope.row.status !== 'selectable'">退选</el-button>
                        </template>
                    </el-popconfirm>
                </template>
            </el-table-column>
        </el-table>
        
        <div style="margin-top: 20px; text-align: right;">
            <el-pagination
                background
                layout="prev, pager, next"
                :total="total"
                :page-size="pageSize"
                @current-change="handlePageChange">
            </el-pagination>
        </div>
    </div>
    `,
    data() {
        return {
            tableData: [],
            loading: false,
            page: 1,
            pageSize: 10,
            total: 0,
            user: JSON.parse(localStorage.getItem('user') || '{}'),
            studentId: null
        };
    },
    async created() {
        try {
            const info = await getStudentInfo(this.user.userId);
            if (info) {
                this.studentId = info.studentId;
                this.loadData();
            } else {
                ElementPlus.ElMessage.warning('请先完善个人信息');
            }
        } catch (e) {}
    },
    methods: {
        async loadData() {
            if (!this.studentId) return;
            this.loading = true;
            try {
                const res = await getMyCourses({
                    studentId: this.studentId,
                    page: this.page,
                    pageSize: this.pageSize
                });
                this.tableData = res.records;
                this.total = res.total;
            } catch (e) {
                console.error(e);
            } finally {
                this.loading = false;
            }
        },
        handlePageChange(val) {
            this.page = val;
            this.loadData();
        },
        async handleCancel(row) {
            try {
                await cancelEnrollment(row.enrollmentId);
                ElementPlus.ElMessage.success('退选成功');
                this.loadData();
            } catch (e) {
                console.error(e);
            }
        }
    }
};
