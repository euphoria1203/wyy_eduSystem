import { ElMessage } from 'element-plus';
import { getClassStudents, submitScore, removeStudentFromClass } from '../../api.js';

export default {
    template: `
    <div class="content-card">
        <div style="margin-bottom: 20px;">
            <el-button @click="$router.back()">返回</el-button>
            <span style="margin-left: 20px; font-weight: bold;">学生管理</span>
        </div>

        <el-alert
            title="设置平时/期末占比（默认 40% / 60%）"
            type="info"
            :closable="false"
            style="margin-bottom: 16px;"
        />
        <div style="margin-bottom: 16px; display: flex; gap: 16px; align-items: center; flex-wrap: wrap;">
            <div>
                平时占比：
                <el-input-number v-model="usualWeightPercent" :min="0" :max="100" :step="5" size="small" /> %
            </div>
            <div>
                期末占比：
                <el-input-number v-model="finalWeightPercent" :min="0" :max="100" :step="5" size="small" /> %
            </div>
            <div style="color: #909399;">占比总和会自动归一化</div>
        </div>
        
        <el-table :data="tableData" border style="width: 100%" v-loading="loading">
            <el-table-column prop="studentNo" label="学号"></el-table-column>
            <el-table-column prop="studentName" label="姓名"></el-table-column>
            <el-table-column prop="usualScore" label="平时成绩">
                <template #default="scope">
                    <el-input-number v-model="scope.row.usualScore" :min="0" :max="100" size="small" :controls="false"></el-input-number>
                </template>
            </el-table-column>
            <el-table-column prop="finalScore" label="期末成绩">
                <template #default="scope">
                    <el-input-number v-model="scope.row.finalScore" :min="0" :max="100" size="small" :controls="false"></el-input-number>
                </template>
            </el-table-column>
            <el-table-column prop="totalScore" label="总评成绩"></el-table-column>
            <el-table-column label="操作" width="200">
                <template #default="scope">
                    <el-button type="primary" size="small" @click="handleSaveScore(scope.row)">保存成绩</el-button>
                    <el-popconfirm title="确定移除该学生吗？" @confirm="handleRemove(scope.row)">
                        <template #reference>
                            <el-button type="danger" size="small">移除</el-button>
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
            classId: this.$route.params.classId,
            tableData: [],
            loading: false,
            page: 1,
            pageSize: 10,
            total: 0,
            usualWeightPercent: 40,
            finalWeightPercent: 60
        };
    },
    created() {
        this.loadData();
    },
    methods: {
        async loadData() {
            this.loading = true;
            try {
                const res = await getClassStudents(this.classId, {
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
        },
        async handleSaveScore(row) {
            try {
                await submitScore({
                    enrollmentId: row.enrollmentId,
                    usualScore: row.usualScore,
                    finalScore: row.finalScore,
                    usualWeight: this.usualWeight,
                    finalWeight: this.finalWeight
                });
                ElMessage.success('成绩保存成功');
                this.loadData(); // Reload to calculate total score
            } catch (e) {
                console.error(e);
            }
        },
        async handleRemove(row) {
            try {
                await removeStudentFromClass(row.enrollmentId);
                ElMessage.success('移除成功');
                this.loadData();
            } catch (e) {
                console.error(e);
            }
        }
    },
    computed: {
        usualWeight() {
            return this.usualWeightPercent / 100;
        },
        finalWeight() {
            return this.finalWeightPercent / 100;
        }
    }
};

