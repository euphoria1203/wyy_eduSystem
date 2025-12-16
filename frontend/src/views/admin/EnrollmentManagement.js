import { ElMessage } from 'element-plus';
import { getEnrollmentPage, deleteEnrollment } from '../../api.js';

export default {
    template: `
    <div class="content-card">
        <div style="margin-bottom: 20px; display: flex; gap: 10px; align-items: center;">
            <el-input v-model="searchStudentNo" placeholder="学生学号" style="width: 180px;"></el-input>
            <el-input v-model="searchCourseName" placeholder="课程名称" style="width: 200px;"></el-input>
            <el-button type="primary" @click="loadData">查询</el-button>
        </div>

        <el-table :data="tableData" border style="width: 100%" v-loading="loading">
            <el-table-column prop="enrollmentId" label="记录ID" width="140"></el-table-column>
            <el-table-column prop="studentNo" label="学号" width="140"></el-table-column>
            <el-table-column prop="studentName" label="学生姓名" width="120"></el-table-column>
            <el-table-column prop="classId" label="班级ID" width="140"></el-table-column>
            <el-table-column prop="courseName" label="课程名称" width="150"></el-table-column>
            <el-table-column prop="teacherName" label="授课教师" width="120"></el-table-column>
            <el-table-column prop="selectTime" label="选课时间" width="180"></el-table-column>
            <el-table-column label="操作" width="120">
                <template #default="scope">
                    <el-popconfirm title="确定删除吗？" @confirm="handleDelete(scope.row)">
                        <template #reference>
                            <el-button type="danger" size="small">删除</el-button>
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
            <div style="margin-top: 6px; font-size: 12px; color: #909399;">共 {{ total }} 条</div>
        </div>
    </div>
    `,
    data() {
        return {
            searchStudentNo: '',
            searchCourseName: '',
            tableData: [],
            loading: false,
            page: 1,
            pageSize: 10,
            total: 0
        };
    },
    created() {
        this.loadData();
    },
    methods: {
        async loadData() {
            this.loading = true;
            try {
                const res = await getEnrollmentPage({
                    page: this.page,
                    pageSize: this.pageSize,
                    studentNo: this.searchStudentNo,
                    courseName: this.searchCourseName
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
        async handleDelete(row) {
            try {
                await deleteEnrollment(row.enrollmentId);
                ElMessage.success('删除成功');
                this.loadData();
            } catch (e) {
                console.error(e);
            }
        }
    }
};
