import { ElMessage } from 'element-plus';
import { getCoursePage, updateCourse, deleteCourse, getDepartments } from '../../api.js';

export default {
    template: `
    <div class="content-card">
        <div style="margin-bottom: 20px; display: flex; gap: 10px; align-items: center;">
            <el-input v-model="searchName" placeholder="课程名" style="width: 200px;"></el-input>
            <el-select v-model="searchDept" placeholder="所属院系" clearable style="width: 200px;">
                <el-option v-for="dept in departments" :key="dept.departmentId" :label="dept.name" :value="dept.departmentId"></el-option>
            </el-select>
            <el-button type="primary" @click="loadData">查询</el-button>
        </div>

        <el-table :data="tableData" border style="width: 100%" v-loading="loading">
            <el-table-column prop="courseName" label="课程名称"></el-table-column>
            <el-table-column prop="credits" label="学分" width="80"></el-table-column>
            <el-table-column prop="departmentName" label="院系" width="180"></el-table-column>
            <el-table-column prop="description" label="简介"></el-table-column>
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

        <el-dialog :title="dialogTitle" v-model="dialogVisible" width="500px">
            <el-form :model="form" label-width="100px">
                <el-form-item label="课程名称">
                    <el-input v-model="form.courseName"></el-input>
                </el-form-item>
                <el-form-item label="学分">
                    <el-input-number v-model="form.credits" :min="0" :max="20"></el-input-number>
                </el-form-item>
                <el-form-item label="院系">
                    <el-select v-model="form.departmentId" placeholder="选择院系" style="width: 100%;">
                        <el-option v-for="dept in departments" :key="dept.id" :label="dept.departmentName" :value="dept.id"></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="简介">
                    <el-input v-model="form.description" type="textarea"></el-input>
                </el-form-item>
            </el-form>
            <template #footer>
                <span class="dialog-footer">
                    <el-button @click="dialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="saveCourse">确定</el-button>
                </span>
            </template>
        </el-dialog>
    </div>
    `,
    data() {
        return {
            searchName: '',
            searchDept: '',
            departments: [],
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
        this.loadDepartments();
        this.loadData();
    },
    methods: {
        async loadDepartments() {
            try {
                this.departments = await getDepartments();
            } catch (e) {
                console.error(e);
            }
        },
        deptName(id) {
            const dept = this.departments.find(d => d.id === id);
            return dept ? dept.departmentName : id;
        },
        async loadData() {
            this.loading = true;
            try {
                const res = await getCoursePage({
                    page: this.page,
                    pageSize: this.pageSize,
                    courseName: this.searchName,
                    departmentId: this.searchDept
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
        handleEdit(row) {
            this.dialogTitle = '编辑课程';
            this.form = { ...row };
            this.dialogVisible = true;
        },
        async saveCourse() {
            try {
                if (!this.form.courseId) {
                    ElMessage.error('系统仅允许维护已有课程');
                    return;
                }
                await updateCourse(this.form);
                ElMessage.success('操作成功');
                this.dialogVisible = false;
                this.loadData();
            } catch (e) {
                console.error(e);
            }
        },
        async handleDelete(row) {
            try {
                await deleteCourse(row.courseId);
                ElMessage.success('删除成功');
                this.loadData();
            } catch (e) {
                console.error(e);
            }
        }
    }
};
