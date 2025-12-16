import { ElMessage } from 'element-plus';
import { getUserPage, addUser, updateUser, deleteUser } from '../../api.js';

export default {
    template: `
    <div class="content-card">
        <div style="margin-bottom: 20px;">
            <el-input v-model="searchUsername" placeholder="用户名" style="width: 200px; margin-right: 10px;"></el-input>
            <el-select v-model="searchRole" placeholder="角色" clearable style="width: 150px; margin-right: 10px;">
                <el-option label="学生" value="student"></el-option>
                <el-option label="教师" value="teacher"></el-option>
                <el-option label="管理员" value="admin"></el-option>
            </el-select>
            <el-button type="primary" @click="loadData">查询</el-button>
            <el-button type="success" @click="handleAdd">新增用户</el-button>
        </div>
        
        <el-table :data="tableData" border style="width: 100%" v-loading="loading">
            <el-table-column prop="username" label="用户名"></el-table-column>
            <el-table-column prop="role" label="角色">
                <template #default="scope">
                    <el-tag v-if="scope.row.role === 'student'">学生</el-tag>
                    <el-tag v-else-if="scope.row.role === 'teacher'" type="success">教师</el-tag>
                    <el-tag v-else type="danger">管理员</el-tag>
                </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间"></el-table-column>
            <el-table-column label="操作" width="200">
                <template #default="scope">
                    <el-button size="small" @click="handleEdit(scope.row)" :disabled="scope.row.userId === currentUser.userId">编辑</el-button>
                    <el-popconfirm title="确定删除吗？" @confirm="handleDelete(scope.row)">
                        <template #reference>
                            <el-button type="danger" size="small" :disabled="scope.row.userId === currentUser.userId">删除</el-button>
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
                <el-form-item label="用户名">
                    <el-input v-model="form.username" :disabled="!!form.userId"></el-input>
                </el-form-item>
                <el-form-item label="密码" v-if="!form.userId">
                    <el-input v-model="form.password" type="password" show-password></el-input>
                </el-form-item>
                <el-form-item label="角色">
                    <el-select v-model="form.role" style="width: 100%;">
                        <el-option label="学生" value="student"></el-option>
                        <el-option label="教师" value="teacher"></el-option>
                        <el-option label="管理员" value="admin"></el-option>
                    </el-select>
                </el-form-item>
            </el-form>
            <template #footer>
                <span class="dialog-footer">
                    <el-button @click="dialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="saveUser">确定</el-button>
                </span>
            </template>
        </el-dialog>
    </div>
    `,
    data() {
        return {
            searchUsername: '',
            searchRole: '',
            tableData: [],
            loading: false,
            page: 1,
            pageSize: 10,
            total: 0,
            dialogVisible: false,
            dialogTitle: '',
            form: {},
            currentUser: JSON.parse(localStorage.getItem('user') || '{}')
        };
    },
    created() {
        this.loadData();
    },
    methods: {
        async loadData() {
            this.loading = true;
            try {
                const res = await getUserPage({
                    page: this.page,
                    pageSize: this.pageSize,
                    username: this.searchUsername,
                    role: this.searchRole
                });
                const records = res.records || [];
                const filtered = records.filter(r => !(this.currentUser.role === 'admin' && r.userId === this.currentUser.userId));
                this.tableData = filtered;
                this.total = Math.max((res.total || 0) - (records.length - filtered.length), 0);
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
            this.dialogTitle = '新增用户';
            this.form = { role: 'student' };
            this.dialogVisible = true;
        },
        handleEdit(row) {
            if (row.userId === this.currentUser.userId) {
                ElMessage.warning('不能编辑当前登录账号');
                return;
            }
            this.dialogTitle = '编辑用户';
            this.form = { ...row };
            this.dialogVisible = true;
        },
        async saveUser() {
            try {
                if (this.form.userId) {
                    await updateUser(this.form);
                } else {
                    await addUser(this.form);
                }
                ElMessage.success('操作成功');
                this.dialogVisible = false;
                this.loadData();
            } catch (e) {
                console.error(e);
            }
        },
        async handleDelete(row) {
            if (row.userId === this.currentUser.userId) {
                ElMessage.warning('不能删除当前登录账号');
                return;
            }
            try {
                await deleteUser(row.userId);
                ElMessage.success('删除成功');
                this.loadData();
            } catch (e) {
                console.error(e);
            }
        }
    }
};

