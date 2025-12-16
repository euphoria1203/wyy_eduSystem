import { ElMessage } from 'element-plus';
import { getTeacherCourses, createTeacherCourse, createCourseClass, updateCourseClass, deleteCourseClass, getAvailableCourses } from '../../api.js';
import ScheduleTable from '../../components/ScheduleTable.vue';

export default {
    components: { ScheduleTable },
    template: `
    <div class="content-card">
        <div style="margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center;">
            <el-button type="primary" @click="handleAdd">发布新课程</el-button>
            <div style="display: flex; gap: 10px; align-items: center;">
                <el-select v-model="semester" placeholder="选择学期" @change="loadData" style="width: 160px;" clearable>
                    <el-option v-for="s in semesters" :key="s" :label="s" :value="s"></el-option>
                </el-select>
                <el-radio-group v-model="viewMode" size="small" @change="loadData">
                    <el-radio-button label="list">列表视图</el-radio-button>
                    <el-radio-button label="schedule">课表视图</el-radio-button>
                </el-radio-group>
            </div>
        </div>

        <!-- 课表视图 -->
        <div v-if="viewMode === 'schedule'">
            <ScheduleTable :courses="tableData" />
        </div>
        
        <!-- 列表视图 -->
        <el-table v-else :data="tableData" border style="width: 100%" v-loading="loading">
            <el-table-column prop="courseName" label="课程名称"></el-table-column>
            <el-table-column prop="semester" label="学期"></el-table-column>
            <el-table-column prop="scheduleTime" label="上课时间"></el-table-column>
            <el-table-column prop="location" label="上课地点"></el-table-column>
            <el-table-column prop="capacity" label="容量" width="80"></el-table-column>
            <el-table-column prop="enrolledCount" label="已选" width="80"></el-table-column>
            <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                    <el-tag v-if="scope.row.status === 'not_started'" type="info">未开始</el-tag>
                    <el-tag v-else-if="scope.row.status === 'selectable'">可选课</el-tag>
                    <el-tag v-else-if="scope.row.status === 'in_progress'" type="success">进行中</el-tag>
                    <el-tag v-else-if="scope.row.status === 'finished'" type="warning">已结课</el-tag>
                </template>
            </el-table-column>
            <el-table-column label="操作" width="250">
                <template #default="scope">
                    <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
                    <el-button type="success" size="small" @click="handleStudents(scope.row)">学生管理</el-button>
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
            <el-form :model="form" label-width="100px">
                    <el-form-item label="课程" v-if="!form.classId">
                        <div style="display: flex; width: 100%; gap: 8px; align-items: center;">
                            <el-select v-model="form.courseId" placeholder="请选择课程" filterable style="flex: 1;">
                                <el-option
                                    v-for="item in availableCourses"
                                    :key="item.courseId"
                                    :label="item.courseName"
                                    :value="item.courseId">
                                </el-option>
                            </el-select>
                            <el-button type="primary" link @click="openCourseDialog">新建课程</el-button>
                        </div>
                    </el-form-item>
                <el-form-item label="学期">
                    <el-select v-model="form.semester" placeholder="请选择学期" style="width: 100%;">
                        <el-option v-for="s in semesters" :key="s" :label="s" :value="s"></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="容量">
                    <el-input-number v-model="form.capacity" :min="1"></el-input-number>
                </el-form-item>
                <el-form-item label="上课时间">
                    <el-input v-model="form.scheduleTime" placeholder="如: 1-1,3-2 (周一第1节,周三第2节)"></el-input>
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
                    <el-button type="primary" @click="saveCourseClass">确定</el-button>
                </span>
            </template>
        </el-dialog>

            <el-dialog title="新建课程" v-model="courseDialogVisible" width="460px">
                <el-form :model="courseForm" label-width="100px">
                    <el-form-item label="课程名称">
                        <el-input v-model="courseForm.courseName" placeholder="请输入课程名称"></el-input>
                    </el-form-item>
                    <el-form-item label="学分">
                        <el-input-number v-model="courseForm.credits" :min="1" :max="10"></el-input-number>
                    </el-form-item>
                    <el-form-item label="简介">
                        <el-input v-model="courseForm.description" type="textarea" placeholder="课程简介（可选）"></el-input>
                    </el-form-item>
                </el-form>
                <template #footer>
                    <span class="dialog-footer">
                        <el-button @click="courseDialogVisible = false">取消</el-button>
                        <el-button type="primary" @click="saveNewCourse">保存</el-button>
                    </span>
                </template>
            </el-dialog>
    </div>
    `,
    data() {
        return {
            tableData: [],
            loading: false,
            page: 1,
            pageSize: 10,
            total: 0,
            dialogVisible: false,
            dialogTitle: '',
            form: {},
            availableCourses: [],
            viewMode: 'schedule',
            courseDialogVisible: false,
            courseForm: {
                courseName: '',
                credits: 2,
                description: ''
            },
            semester: '2025-2026-1',
            semesters: ['2023-2024-1', '2023-2024-2', '2024-2025-1', '2024-2025-2', '2025-2026-1', '2025-2026-2', '2026-2027-1']
        };
    },
    created() {
        this.loadData();
        this.loadAvailableCourses();
    },
    methods: {
        async loadData() {
            this.loading = true;
            try {
                const res = await getTeacherCourses({
                    page: this.page,
                    pageSize: this.pageSize,
                    semester: this.semester
                });
                // 在列表模式下按学期降序排序，最新学期在最上方
                if (this.viewMode === 'list' && res.records) {
                    res.records.sort((a, b) => {
                        const semesterA = a.semester || '';
                        const semesterB = b.semester || '';
                        return semesterB.localeCompare(semesterA);
                    });
                }
                this.tableData = res.records;
                this.total = res.total;
            } catch (e) {
                console.error(e);
            } finally {
                this.loading = false;
            }
        },
        async loadAvailableCourses() {
            try {
                this.availableCourses = await getAvailableCourses();
            } catch (e) {
                console.error(e);
            }
        },
        handlePageChange(val) {
            this.page = val;
            this.loadData();
        },
        handleAdd() {
            this.dialogTitle = '发布新课程';
            this.form = {
                status: 'not_started',
                capacity: 50
            };
            this.dialogVisible = true;
        },
        handleEdit(row) {
            this.dialogTitle = '编辑课程班级';
            this.form = { ...row };
            this.dialogVisible = true;
        },
        async saveCourseClass() {
            try {
                if (this.form.classId) {
                    await updateCourseClass(this.form);
                } else {
                    await createCourseClass(this.form);
                }
                ElMessage.success('操作成功');
                this.dialogVisible = false;
                this.loadData();
            } catch (e) {
                console.error(e);
            }
        },
            openCourseDialog() {
                this.courseForm = {
                    courseName: '',
                    credits: 2,
                    description: ''
                };
                this.courseDialogVisible = true;
            },
            async saveNewCourse() {
                if (!this.courseForm.courseName) {
                    ElMessage.warning('请填写课程名称');
                    return;
                }
                try {
                    const newCourse = await createTeacherCourse(this.courseForm);
                    this.availableCourses.push(newCourse);
                    this.form.courseId = newCourse.courseId;
                    this.courseDialogVisible = false;
                    ElMessage.success('新建课程成功');
                } catch (e) {
                    console.error(e);
                }
            },
        async handleDelete(row) {
            try {
                await deleteCourseClass(row.classId);
                ElMessage.success('删除成功');
                this.loadData();
            } catch (e) {
                console.error(e);
            }
        },
        handleStudents(row) {
            this.$router.push(`/teacher/class/${row.classId}/students`);
        }
    }
};

