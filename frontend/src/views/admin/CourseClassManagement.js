import { ElMessage } from 'element-plus';
import { getCourseClassPage, addCourseClass, updateCourseClassAdmin, deleteCourseClassAdmin } from '../../api.js';

export default {
    template: `
    <div class="content-card">
        <div style="margin-bottom: 20px; display: flex; gap: 10px; align-items: center;">
            <el-input v-model="searchCourseName" placeholder="课程名称" style="width: 180px;"></el-input>
            <el-input v-model="searchTeacherName" placeholder="教师姓名" style="width: 150px;"></el-input>
            <el-select v-model="searchSemester" placeholder="学期" clearable style="width: 150px;">
                <el-option label="2023-2024-1" value="2023-2024-1"></el-option>
                <el-option label="2023-2024-2" value="2023-2024-2"></el-option>
                <el-option label="2024-2025-1" value="2024-2025-1"></el-option>
                <el-option label="2024-2025-2" value="2024-2025-2"></el-option>
                <el-option label="2025-2026-1" value="2025-2026-1"></el-option>
                <el-option label="2025-2026-2" value="2025-2026-2"></el-option>
                <el-option label="2026-2027-1" value="2026-2027-1"></el-option>
            </el-select>
            <el-select v-model="searchStatus" placeholder="状态" clearable style="width: 150px;">
                <el-option label="未开始" value="not_started"></el-option>
                <el-option label="可选课" value="selectable"></el-option>
                <el-option label="进行中" value="in_progress"></el-option>
                <el-option label="已结课" value="finished"></el-option>
            </el-select>
            <el-button type="primary" @click="loadData">查询</el-button>
        </div>

        <el-table :data="tableData" border style="width: 100%" v-loading="loading">
            <el-table-column prop="classId" label="班级ID" width="140"></el-table-column>
            <el-table-column prop="courseId" label="课程ID" width="120"></el-table-column>
            <el-table-column prop="courseName" label="课程名称" width="150"></el-table-column>
            <el-table-column prop="teacherNo" label="教师编号" width="120"></el-table-column>
            <el-table-column prop="teacherName" label="教师姓名" width="120"></el-table-column>
            <el-table-column prop="semester" label="学期" width="120"></el-table-column>
            <el-table-column prop="scheduleTime" label="上课时间" width="120"></el-table-column>
            <el-table-column prop="location" label="地点" width="120"></el-table-column>
            <el-table-column prop="capacity" label="容量" width="80"></el-table-column>
            <el-table-column prop="status" label="状态" width="100"></el-table-column>
            <el-table-column label="操作" width="200">
                <template #default="scope">
                    <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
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

        <el-dialog :title="dialogTitle" v-model="dialogVisible" width="520px">
            <el-form :model="form" label-width="100px">
                <el-form-item label="课程ID">
                    <el-input v-model="form.courseId"></el-input>
                </el-form-item>
                <el-form-item label="教师ID">
                    <el-input v-model="form.teacherId"></el-input>
                </el-form-item>
                <el-form-item label="学期">
                    <el-select v-model="form.semester" placeholder="请选择学期" style="width: 100%;">
                        <el-option label="2023-2024-1" value="2023-2024-1"></el-option>
                        <el-option label="2023-2024-2" value="2023-2024-2"></el-option>
                        <el-option label="2024-2025-1" value="2024-2025-1"></el-option>
                        <el-option label="2024-2025-2" value="2024-2025-2"></el-option>
                        <el-option label="2025-2026-1" value="2025-2026-1"></el-option>
                        <el-option label="2025-2026-2" value="2025-2026-2"></el-option>
                        <el-option label="2026-2027-1" value="2026-2027-1"></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="容量">
                    <el-input-number v-model="form.capacity" :min="1"></el-input-number>
                </el-form-item>
                <el-form-item label="上课时间">
                    <el-input v-model="form.scheduleTime" placeholder="如: 1-1,3-2"></el-input>
                </el-form-item>
                <el-form-item label="上课地点">
                    <el-input v-model="form.location" placeholder="如: 教学楼A101"></el-input>
                </el-form-item>
                <el-form-item label="状态">
                    <el-select v-model="form.status" style="width: 100%;">
                        <el-option label="未开始" value="not_started"></el-option>
                        <el-option label="可选课" value="selectable"></el-option>
                        <el-option label="进行中" value="in_progress"></el-option>
                        <el-option label="已结课" value="finished"></el-option>
                    </el-select>
                </el-form-item>
            </el-form>
            <template #footer>
                <span class="dialog-footer">
                    <el-button @click="dialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="saveClass">确定</el-button>
                </span>
            </template>
        </el-dialog>
    </div>
    `,
    data() {
        return {
            searchCourseName: '',
            searchTeacherName: '',
            searchSemester: '',
            searchStatus: '',
            tableData: [],
            loading: false,
            page: 1,
            pageSize: 10,
            total: 0,
            dialogVisible: false,
            dialogTitle: '',
            form: {}
        };
    },
    created() {
        this.loadData();
    },
    methods: {
        async loadData() {
            this.loading = true;
            try {
                const res = await getCourseClassPage({
                    page: this.page,
                    pageSize: this.pageSize,
                    courseName: this.searchCourseName,
                    teacherName: this.searchTeacherName,
                    semester: this.searchSemester,
                    status: this.searchStatus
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
        handleAdd() {
            this.dialogTitle = '新增班级';
            this.form = { status: 'not_started', capacity: 50 };
            this.dialogVisible = true;
        },
        handleEdit(row) {
            this.dialogTitle = '编辑班级';
            this.form = { ...row };
            this.dialogVisible = true;
        },
        async saveClass() {
            try {
                if (this.form.classId) {
                    await updateCourseClassAdmin(this.form);
                } else {
                    await addCourseClass(this.form);
                }
                ElMessage.success('操作成功');
                this.dialogVisible = false;
                this.loadData();
            } catch (e) {
                console.error(e);
            }
        },
        async handleDelete(row) {
            try {
                await deleteCourseClassAdmin(row.classId);
                ElMessage.success('删除成功');
                this.loadData();
            } catch (e) {
                console.error(e);
            }
        }
    }
};
