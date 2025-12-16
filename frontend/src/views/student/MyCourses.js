import { ElMessage } from 'element-plus';
import { getMyCourses, cancelEnrollment, getStudentInfo } from '../../api.js';
import ScheduleTable from '../../components/ScheduleTable.vue';

export default {
    components: { ScheduleTable },
    template: `
    <div class="content-card">
        <div style="margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center;">
            <h3 style="margin: 0;">我的课表</h3>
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
            <el-table-column prop="teacherName" label="教师"></el-table-column>
            <el-table-column prop="credits" label="学分" width="80"></el-table-column>
            <el-table-column prop="semester" label="学期" width="150"></el-table-column>
            <el-table-column prop="scheduleTime" label="上课时间"></el-table-column>
            <el-table-column prop="location" label="上课地点"></el-table-column>
            <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                    <el-tag v-if="scope.row.status === 'selectable'">可选</el-tag>
                    <el-tag v-else-if="scope.row.status === 'in_progress'" type="success">进行中</el-tag>
                    <el-tag v-else-if="scope.row.status === 'finished'" type="info">已结课</el-tag>
                </template>
            </el-table-column>
            <el-table-column label="操作" width="100">
                <template #default="scope">
                    <el-popconfirm title="确定退选吗？" @confirm="handleCancel(scope.row)">
                        <template #reference>
                            <el-button type="danger" size="small" :disabled="scope.row.status !== 'selectable'">退选</el-button>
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
            tableData: [],
            loading: false,
            page: 1,
            pageSize: 10,
            total: 0,
            user: JSON.parse(localStorage.getItem('user') || '{}'),
            studentId: null,
            viewMode: 'schedule',
            semester: '2025-2026-1', // Default semester
            semesters: ['2023-2024-1', '2023-2024-2', '2024-2025-1', '2024-2025-2', '2025-2026-1', '2025-2026-2', '2026-2027-1']
        };
    },
    async created() {
        try {
            const info = await getStudentInfo(this.user.userId);
            if (info) {
                this.studentId = info.studentId;
                this.loadData();
            } else {
                ElMessage.warning('请先完善个人信息');
            }
        } catch (e) {}
    },
    methods: {
        async loadData() {
            if (!this.studentId) return;
            this.loading = true;
            try {
                const res = await getMyCourses({
                    studentId: this.studentId,
                    page: this.page,
                    pageSize: this.viewMode === 'schedule' ? 100 : this.pageSize,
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
        handlePageChange(val) {
            this.page = val;
            this.loadData();
        },
        async handleCancel(row) {
            try {
                await cancelEnrollment(row.enrollmentId);
                ElMessage.success('退选成功');
                this.loadData();
            } catch (e) {
                console.error(e);
            }
        }
    }
};

