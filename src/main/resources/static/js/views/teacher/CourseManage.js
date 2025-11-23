import request from '../../api.js';

export default {
    template: `
        <div>
            <el-card class="box-card">
                <template #header>
                    <div class="card-header">
                        <span>课程管理</span>
                        <el-button type="primary" @click="showCreateDialog">发布新课程</el-button>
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
                    <el-table-column prop="semester" label="学期" width="150"></el-table-column>
                    <el-table-column prop="credits" label="学分" width="80"></el-table-column>
                    <el-table-column prop="capacity" label="容量" width="80"></el-table-column>
                    <el-table-column prop="enrolledCount" label="已选" width="80"></el-table-column>
                    <el-table-column prop="status" label="状态" width="100">
                        <template #default="scope">
                            <el-tag :type="getStatusType(scope.row.status)">{{ getStatusText(scope.row.status) }}</el-tag>
                        </template>
                    </el-table-column>
                    <el-table-column label="操作" width="200">
                        <template #default="scope">
                            <el-button size="small" @click="editCourse(scope.row)">编辑</el-button>
                            <el-popconfirm title="确定删除该课程班级吗？" @confirm="deleteCourse(scope.row.classId)">
                                <template #reference>
                                    <el-button size="small" type="danger">删除</el-button>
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

            <!-- Create/Edit Dialog -->
            <el-dialog :title="dialogTitle" v-model="dialogVisible" width="500px">
                <el-form :model="form" label-width="100px">
                    <el-form-item label="课程" prop="courseId">
                        <el-select v-model="form.courseId" placeholder="请选择课程" :disabled="!!form.classId">
                            <el-option
                                v-for="item in availableCourses"
                                :key="item.courseId"
                                :label="item.courseName"
                                :value="item.courseId">
                            </el-option>
                        </el-select>
                    </el-form-item>
                    <el-form-item label="学期">
                        <el-input v-model="form.semester" placeholder="例如：2023-2024-1"></el-input>
                    </el-form-item>
                    <el-form-item label="容量">
                        <el-input-number v-model="form.capacity" :min="1"></el-input-number>
                    </el-form-item>
                    <el-form-item label="状态">
                        <el-select v-model="form.status">
                            <el-option label="未开始" value="not_started"></el-option>
                            <el-option label="可选" value="selectable"></el-option>
                            <el-option label="已结束" value="ended"></el-option>
                        </el-select>
                    </el-form-item>
                </el-form>
                <template #footer>
                    <span class="dialog-footer">
                        <el-button @click="dialogVisible = false">取消</el-button>
                        <el-button type="primary" @click="submitForm" :loading="submitting">确定</el-button>
                    </span>
                </template>
            </el-dialog>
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
            
            dialogVisible: false,
            dialogTitle: '发布新课程',
            form: {
                classId: '',
                courseId: '',
                semester: '',
                capacity: 50,
                status: 'not_started'
            },
            availableCourses: [],
            submitting: false
        };
    },
    created() {
        this.fetchCourses();
        this.fetchAvailableCourses();
    },
    methods: {
        async fetchCourses() {
            this.loading = true;
            try {
                const res = await request.get('/teacherPortal/myCourses', {
                    params: {
                        page: this.currentPage,
                        pageSize: this.pageSize,
                        semester: this.queryForm.semester
                    }
                });
                if (res.code === 1) {
                    this.tableData = res.data.records;
                    this.total = res.data.total;
                } else {
                    this.$message.warning(res.msg);
                }
            } catch (e) {
                console.error(e);
            } finally {
                this.loading = false;
            }
        },
        async fetchAvailableCourses() {
            try {
                const res = await request.get('/teacherPortal/availableCourses');
                if (res.code === 1) {
                    this.availableCourses = res.data;
                }
            } catch (e) {
                console.error(e);
            }
        },
        handleCurrentChange(val) {
            this.currentPage = val;
            this.fetchCourses();
        },
        getStatusType(status) {
            const map = {
                'not_started': 'info',
                'selectable': 'success',
                'ended': 'danger'
            };
            return map[status] || '';
        },
        getStatusText(status) {
            const map = {
                'not_started': '未开始',
                'selectable': '可选',
                'ended': '已结束'
            };
            return map[status] || status;
        },
        showCreateDialog() {
            this.dialogTitle = '发布新课程';
            this.form = {
                classId: '',
                courseId: '',
                semester: '',
                capacity: 50,
                status: 'not_started'
            };
            this.dialogVisible = true;
        },
        editCourse(row) {
            this.dialogTitle = '编辑课程';
            this.form = {
                classId: row.classId,
                courseId: row.courseId,
                semester: row.semester,
                capacity: row.capacity,
                status: row.status
            };
            this.dialogVisible = true;
        },
        async submitForm() {
            this.submitting = true;
            try {
                const isEdit = !!this.form.classId;
                const url = isEdit ? '/teacherPortal/courseClass' : '/teacherPortal/courseClass';
                const method = isEdit ? 'put' : 'post';
                
                const res = await request[method](url, this.form);
                if (res.code === 1) {
                    this.$message.success(isEdit ? '更新成功' : '发布成功');
                    this.dialogVisible = false;
                    this.fetchCourses();
                } else {
                    this.$message.error(res.msg || '操作失败');
                }
            } catch (e) {
                console.error(e);
                this.$message.error('系统错误');
            } finally {
                this.submitting = false;
            }
        },
        async deleteCourse(classId) {
            try {
                const res = await request.delete(\`/teacherPortal/courseClass/\${classId}\`);
                if (res.code === 1) {
                    this.$message.success('删除成功');
                    this.fetchCourses();
                } else {
                    this.$message.error(res.msg || '删除失败');
                }
            } catch (e) {
                console.error(e);
                this.$message.error('系统错误');
            }
        }
    }
};
