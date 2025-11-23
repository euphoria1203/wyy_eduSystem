import request from '../../api.js';

export default {
    template: `
        <div>
            <el-card class="box-card">
                <template #header>
                    <div class="card-header">
                        <span>我的课程</span>
                    </div>
                </template>
                <el-table :data="tableData" style="width: 100%" v-loading="loading">
                    <el-table-column prop="courseName" label="课程名称"></el-table-column>
                    <el-table-column prop="teacherName" label="授课教师"></el-table-column>
                    <el-table-column prop="credits" label="学分" width="80"></el-table-column>
                    <el-table-column prop="semester" label="学期" width="120"></el-table-column>
                    <el-table-column prop="selectTime" label="选课时间" width="180"></el-table-column>
                    <el-table-column label="操作" width="120">
                        <template #default="scope">
                            <el-popconfirm title="确定退选该课程吗？" @confirm="dropCourse(scope.row.enrollmentId)">
                                <template #reference>
                                    <el-button size="small" type="danger">退选</el-button>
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
                        @current-change="handleCurrentChange">
                    </el-pagination>
                </div>
            </el-card>
        </div>
    `,
    data() {
        return {
            tableData: [],
            loading: false,
            currentPage: 1,
            pageSize: 10,
            total: 0,
            studentId: ''
        };
    },
    created() {
        this.fetchStudentId();
    },
    methods: {
        async fetchStudentId() {
            const userStr = localStorage.getItem('user');
            if (userStr) {
                const user = JSON.parse(userStr);
                try {
                    const res = await request.get(\`/studentPortal/info/\${user.userId}\`);
                    if (res.code === 1 && res.data) {
                        this.studentId = res.data.studentId;
                        this.fetchCourses();
                    } else {
                        this.$message.warning('请先完善个人信息');
                    }
                } catch (e) {
                    console.error(e);
                }
            }
        },
        async fetchCourses() {
            if (!this.studentId) return;
            this.loading = true;
            try {
                const res = await request.get('/studentPortal/myCourses', {
                    params: {
                        studentId: this.studentId,
                        page: this.currentPage,
                        pageSize: this.pageSize
                    }
                });
                if (res.code === 1) {
                    this.tableData = res.data.records;
                    this.total = res.data.total;
                }
            } catch (e) {
                console.error(e);
            } finally {
                this.loading = false;
            }
        },
        handleCurrentChange(val) {
            this.currentPage = val;
            this.fetchCourses();
        },
        async dropCourse(enrollmentId) {
            try {
                const res = await request.delete(\`/studentPortal/enroll/\${enrollmentId}\`);
                if (res.code === 1) {
                    this.$message.success('退选成功');
                    this.fetchCourses();
                } else {
                    this.$message.error(res.msg || '退选失败');
                }
            } catch (e) {
                console.error(e);
                this.$message.error('系统错误');
            }
        }
    }
};
