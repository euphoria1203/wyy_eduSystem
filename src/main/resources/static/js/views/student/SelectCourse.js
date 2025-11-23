import request from '../../api.js';

export default {
    template: `
        <div>
            <el-card class="box-card">
                <template #header>
                    <div class="card-header">
                        <span>选课中心</span>
                    </div>
                </template>
                
                <el-form :inline="true" :model="queryForm" class="demo-form-inline">
                    <el-form-item label="学期">
                        <el-input v-model="queryForm.semester" placeholder="例如：2023-2024-1"></el-input>
                    </el-form-item>
                    <el-form-item>
                        <el-button type="primary" @click="fetchCourses">查询</el-button>
                    </el-form-item>
                </el-form>

                <el-table :data="tableData" style="width: 100%" v-loading="loading">
                    <el-table-column prop="courseName" label="课程名称"></el-table-column>
                    <el-table-column prop="teacherName" label="授课教师"></el-table-column>
                    <el-table-column prop="credits" label="学分" width="80"></el-table-column>
                    <el-table-column prop="semester" label="学期" width="120"></el-table-column>
                    <el-table-column prop="capacity" label="容量" width="80"></el-table-column>
                    <el-table-column label="操作" width="120">
                        <template #default="scope">
                            <el-button type="primary" size="small" @click="enroll(scope.row.classId)">选课</el-button>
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
            queryForm: {
                semester: ''
            },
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
            this.loading = true;
            try {
                const res = await request.get('/studentPortal/courses/selectable', {
                    params: {
                        page: this.currentPage,
                        pageSize: this.pageSize,
                        semester: this.queryForm.semester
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
        async enroll(classId) {
            if (!this.studentId) {
                this.$message.warning('请先完善个人信息');
                return;
            }
            try {
                const res = await request.post('/studentPortal/enroll', {
                    studentId: this.studentId,
                    classId: classId
                });
                if (res.code === 1) {
                    this.$message.success('选课成功');
                } else {
                    this.$message.error(res.msg || '选课失败');
                }
            } catch (e) {
                console.error(e);
                this.$message.error('系统错误');
            }
        }
    }
};
