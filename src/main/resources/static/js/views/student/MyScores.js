import request from '../../api.js';

export default {
    template: `
        <div>
            <el-card class="box-card">
                <template #header>
                    <div class="card-header">
                        <span>我的成绩</span>
                    </div>
                </template>
                <el-table :data="tableData" style="width: 100%" v-loading="loading">
                    <el-table-column prop="courseName" label="课程名称"></el-table-column>
                    <el-table-column prop="teacherName" label="授课教师"></el-table-column>
                    <el-table-column prop="credits" label="学分" width="80"></el-table-column>
                    <el-table-column prop="semester" label="学期" width="120"></el-table-column>
                    <el-table-column prop="usualScore" label="平时成绩" width="100"></el-table-column>
                    <el-table-column prop="finalScore" label="期末成绩" width="100"></el-table-column>
                    <el-table-column prop="totalScore" label="总评" width="100">
                        <template #default="scope">
                            <span style="font-weight: bold; color: #409EFF">{{ scope.row.totalScore }}</span>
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
                        this.fetchScores();
                    } else {
                        this.$message.warning('请先完善个人信息');
                    }
                } catch (e) {
                    console.error(e);
                }
            }
        },
        async fetchScores() {
            if (!this.studentId) return;
            this.loading = true;
            try {
                const res = await request.get('/studentPortal/myScores', {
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
            this.fetchScores();
        }
    }
};
