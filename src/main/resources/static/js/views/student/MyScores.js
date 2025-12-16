import { getMyScores, getStudentInfo } from '../../api.js';

export default {
    template: `
    <div class="content-card">
        <h3>成绩查询</h3>
        <el-table :data="tableData" border style="width: 100%" v-loading="loading">
            <el-table-column prop="courseName" label="课程名称"></el-table-column>
            <el-table-column prop="teacherName" label="教师"></el-table-column>
            <el-table-column prop="credits" label="学分" width="80"></el-table-column>
            <el-table-column prop="semester" label="学期" width="150"></el-table-column>
            <el-table-column prop="usualScore" label="平时成绩"></el-table-column>
            <el-table-column prop="finalScore" label="期末成绩"></el-table-column>
            <el-table-column prop="totalScore" label="总评成绩" sortable></el-table-column>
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
                const res = await getMyScores({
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
        }
    }
};
