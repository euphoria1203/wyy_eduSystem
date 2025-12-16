import { getSelectableCourses, enrollCourse } from '../../api.js';

export default {
    template: `
    <div class="content-card">
        <div style="margin-bottom: 20px;">
            <el-input v-model="semester" placeholder="学期 (如: 2023-2024-1)" style="width: 200px; margin-right: 10px;"></el-input>
            <el-button type="primary" @click="loadCourses">查询</el-button>
        </div>
        
        <el-table :data="tableData" border style="width: 100%" v-loading="loading">
            <el-table-column prop="courseName" label="课程名称"></el-table-column>
            <el-table-column prop="teacherName" label="教师"></el-table-column>
            <el-table-column prop="credits" label="学分" width="80"></el-table-column>
            <el-table-column prop="semester" label="学期" width="150"></el-table-column>
            <el-table-column prop="scheduleTime" label="上课时间"></el-table-column>
            <el-table-column prop="capacity" label="容量" width="80"></el-table-column>
            <el-table-column label="操作" width="100">
                <template #default="scope">
                    <el-button type="primary" size="small" @click="handleEnroll(scope.row)">选课</el-button>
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
            semester: '',
            tableData: [],
            loading: false,
            page: 1,
            pageSize: 10,
            total: 0,
            user: JSON.parse(localStorage.getItem('user') || '{}')
        };
    },
    created() {
        this.loadCourses();
    },
    methods: {
        async loadCourses() {
            this.loading = true;
            try {
                const res = await getSelectableCourses({
                    page: this.page,
                    pageSize: this.pageSize,
                    semester: this.semester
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
            this.loadCourses();
        },
        async handleEnroll(row) {
            try {
                await enrollCourse({
                    studentId: this.user.userId, // Note: Backend expects studentId, but we might need to fetch studentId from student_info first if userId != studentId. 
                    // Wait, StudentPortalController.enroll uses studentId. 
                    // But in LoginResponse we usually return userId. 
                    // Let's check if we need to map userId to studentId.
                    // In StudentPortalController.enroll: String studentId = params.get("studentId");
                    // In StudentInfo table, there is studentId and userId.
                    // Ideally, we should pass studentId.
                    // Let's assume for now we need to fetch student info to get studentId.
                    // Or maybe the backend can handle userId?
                    // The backend code: enrollment.setStudentId(studentId);
                    // So it expects the primary key of student_info table.
                    // I should probably fetch student info first in created hook and store studentId.
                    classId: row.classId
                });
                ElementPlus.ElMessage.success('选课成功');
                this.loadCourses();
            } catch (e) {
                console.error(e);
            }
        }
    },
    async mounted() {
        // Fetch studentId
        try {
            const info = await import('../../api.js').then(m => m.getStudentInfo(this.user.userId));
            if (info) {
                this.studentId = info.studentId;
            } else {
                ElementPlus.ElMessage.warning('请先完善个人信息');
            }
        } catch (e) {}
    },
    methods: {
        // Override handleEnroll to use this.studentId
        async handleEnroll(row) {
            if (!this.studentId) {
                ElementPlus.ElMessage.warning('请先完善个人信息');
                return;
            }
            try {
                await enrollCourse({
                    studentId: this.studentId,
                    classId: row.classId
                });
                ElementPlus.ElMessage.success('选课成功');
                this.loadCourses();
            } catch (e) {
                console.error(e);
            }
        },
        async loadCourses() {
            this.loading = true;
            try {
                const res = await getSelectableCourses({
                    page: this.page,
                    pageSize: this.pageSize,
                    semester: this.semester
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
            this.loadCourses();
        }
    }
};
