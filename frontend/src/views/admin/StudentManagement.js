import { ElMessage } from 'element-plus';
import { getStudentPage, addStudent, updateStudent, deleteStudent, getDepartments } from '../../api.js';

export default {
    template: `
    <div class="content-card">
        <div style="margin-bottom: 20px;">
            <el-input v-model="searchName" placeholder="姓名" style="width: 200px; margin-right: 10px;"></el-input>
            <el-input v-model="searchStudentNo" placeholder="学号" style="width: 200px; margin-right: 10px;"></el-input>
            <el-select v-model="searchDepartmentId" placeholder="院系" clearable style="width: 200px; margin-right: 10px;">
                <el-option v-for="dept in departments" :key="dept.departmentId" :label="dept.name" :value="dept.departmentId"></el-option>
            </el-select>
            <el-button type="primary" @click="loadData">查询</el-button>
            <el-button type="success" @click="handleAdd">新增学生</el-button>
        </div>
        
        <el-table :data="tableData" border style="width: 100%" v-loading="loading">
            <el-table-column prop="username" label="用户名"></el-table-column>
            <el-table-column prop="name" label="姓名"></el-table-column>
            <el-table-column prop="studentNo" label="学号"></el-table-column>
            <el-table-column prop="gender" label="性别"></el-table-column>
            <el-table-column prop="departmentName" label="院系"></el-table-column>
            <el-table-column prop="major" label="专业"></el-table-column>
            <el-table-column prop="className" label="班级"></el-table-column>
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

        <!-- Dialog -->
        <el-dialog :title="dialogTitle" v-model="dialogVisible">
            <el-form :model="form" label-width="80px">
                <el-form-item label="用户名" v-if="!form.studentId">
                    <el-input v-model="form.username"></el-input>
                </el-form-item>
                <el-form-item label="密码" v-if="!form.studentId">
                    <el-input v-model="form.password" type="password" show-password></el-input>
                </el-form-item>
                <el-form-item label="姓名">
                    <el-input v-model="form.name"></el-input>
                </el-form-item>
                <el-form-item label="学号">
                    <el-input v-model="form.studentNo"></el-input>
                </el-form-item>
                <el-form-item label="性别">
                    <el-radio-group v-model="form.gender">
                        <el-radio label="男">男</el-radio>
                        <el-radio label="女">女</el-radio>
                    </el-radio-group>
                </el-form-item>
                <el-form-item label="院系">
                    <el-select v-model="form.departmentId" style="width: 100%;">
                        <el-option v-for="dept in departments" :key="dept.departmentId" :label="dept.name" :value="dept.departmentId"></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="入学年份">
                    <el-input v-model.number="form.enrollmentYear" type="number"></el-input>
                </el-form-item>
                <el-form-item label="专业">
                    <el-input v-model="form.major"></el-input>
                </el-form-item>
                <el-form-item label="班级">
                    <el-input v-model="form.className"></el-input>
                </el-form-item>
            </el-form>
            <template #footer>
                <span class="dialog-footer">
                    <el-button @click="dialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="saveData">确定</el-button>
                </span>
            </template>
        </el-dialog>
    </div>
    `,
    data() {
        return {
            searchName: '',
            searchStudentNo: '',
            searchDepartmentId: '',
            tableData: [],
            departments: [],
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
                const res = await getDepartments();
                this.departments = res;
            } catch (e) {
                console.error(e);
            }
        },
        async loadData() {
            this.loading = true;
            try {
                const res = await getStudentPage({
                    page: this.page,
                    pageSize: this.pageSize,
                    name: this.searchName,
                    studentNo: this.searchStudentNo,
                    departmentId: this.searchDepartmentId || undefined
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
            this.dialogTitle = '新增学生';
            this.form = { gender: '男' };
            this.dialogVisible = true;
        },
        handleEdit(row) {
            this.dialogTitle = '编辑学生';
            this.form = { ...row };
            this.dialogVisible = true;
        },
        async saveData() {
            try {
                if (this.form.studentId) {
                    await updateStudent(this.form);
                } else {
                    await addStudent(this.form);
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
                await deleteStudent(row.studentId);
                ElMessage.success('删除成功');
                this.loadData();
            } catch (e) {
                console.error(e);
            }
        }
    }
};
