import { ElMessage } from 'element-plus';
import { getMyScores, getStudentInfo } from '../../api.js';

export default {
    template: `
    <div class="content-card">
        <div style="margin-bottom: 16px; display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
            <div style="display: flex; align-items: center; gap: 8px;">
                <span>学期筛选：</span>
                <el-select v-model="selectedSemester" placeholder="全部学期" clearable style="width: 180px;" @change="applyFilters">
                    <el-option
                        v-for="item in semesters"
                        :key="item"
                        :label="item"
                        :value="item">
                    </el-option>
                </el-select>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
                <span>成绩状态：</span>
                <el-select v-model="scoreFilter" placeholder="全部" style="width: 140px;" @change="applyFilters">
                    <el-option label="全部" value="all"></el-option>
                    <el-option label="已通过" value="passed"></el-option>
                    <el-option label="未通过" value="failed"></el-option>
                </el-select>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
                <span>及格线：</span>
                <el-input-number v-model="passLine" :min="0" :max="100" @change="applyFilters" size="small" style="width: 120px;"></el-input-number>
            </div>
            <div v-if="weightedGPA !== null" style="margin-left: auto; font-size: 16px; font-weight: bold; color: #409EFF;">
                加权平均分：{{ weightedGPA }}
            </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; margin-bottom: 12px;">
            <el-card shadow="never" body-style="padding: 12px 16px;">
                <div style="font-size: 12px; color: #909399;">课程数</div>
                <div style="font-size: 20px; font-weight: 700;">{{ stats.courseCount }}</div>
            </el-card>
            <el-card shadow="never" body-style="padding: 12px 16px;">
                <div style="font-size: 12px; color: #909399;">已修学分</div>
                <div style="font-size: 20px; font-weight: 700;">{{ stats.earnedCredits }}</div>
            </el-card>
            <el-card shadow="never" body-style="padding: 12px 16px;">
                <div style="font-size: 12px; color: #909399;">平均分</div>
                <div style="font-size: 20px; font-weight: 700;">{{ stats.avgScore }}</div>
            </el-card>
            <el-card shadow="never" body-style="padding: 12px 16px;">
                <div style="font-size: 12px; color: #909399;">最高分</div>
                <div style="font-size: 20px; font-weight: 700;">{{ stats.maxScore }}</div>
            </el-card>
            <el-card shadow="never" body-style="padding: 12px 16px;">
                <div style="font-size: 12px; color: #909399;">最低分</div>
                <div style="font-size: 20px; font-weight: 700;">{{ stats.minScore }}</div>
            </el-card>
        </div>
        <el-table :data="pagedData" border style="width: 100%" v-loading="loading">
            <el-table-column prop="courseName" label="课程名称"></el-table-column>
            <el-table-column prop="teacherName" label="教师"></el-table-column>
            <el-table-column prop="credits" label="学分" width="80"></el-table-column>
            <el-table-column prop="semester" label="学期" width="150"></el-table-column>
            <el-table-column prop="usualScore" label="平时成绩"></el-table-column>
            <el-table-column prop="finalScore" label="期末成绩"></el-table-column>
            <el-table-column prop="totalScore" label="总评成绩" sortable></el-table-column>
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
            selectedSemester: '',
            semesters: [],
            scoreFilter: 'all',
            passLine: 60,
            weightedGPA: null,
            allScores: [],
            filteredScores: [],
            pagedData: [],
            stats: {
                courseCount: 0,
                earnedCredits: 0,
                avgScore: 'N/A',
                maxScore: 'N/A',
                minScore: 'N/A'
            }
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
                const res = await getMyScores({
                    studentId: this.studentId,
                    page: 1,
                    pageSize: 500
                });
                this.allScores = res.records || [];
                const semesterSet = new Set(this.allScores.map(item => item.semester).filter(s => s));
                this.semesters = Array.from(semesterSet).sort();

                this.applyFilters();
            } catch (e) {
                console.error(e);
            } finally {
                this.loading = false;
            }
        },
        handlePageChange(val) {
            this.page = val;
            this.slicePage();
        },
        applyFilters() {
            this.page = 1;
            const filtered = this.allScores.filter(item => {
                const matchSemester = this.selectedSemester ? item.semester === this.selectedSemester : true;
                const val = item.totalScore;
                const credits = item.credits;
                const numeric = val !== null && val !== undefined ? Number(val) : null;
                const pass = numeric !== null && numeric >= this.passLine;
                const fail = numeric !== null && numeric < this.passLine;

                let matchFilter = true;
                if (this.scoreFilter === 'passed') matchFilter = pass;
                if (this.scoreFilter === 'failed') matchFilter = fail;
                return matchSemester && matchFilter;
            });
            this.filteredScores = filtered;
            this.total = filtered.length;
            this.computeStats(filtered);
            this.computeWeightedGPA(filtered);
            this.slicePage();
        },
        slicePage() {
            const start = (this.page - 1) * this.pageSize;
            const end = start + this.pageSize;
            this.pagedData = this.filteredScores.slice(start, end);
        },
        computeWeightedGPA(list) {
            if (!list || list.length === 0) {
                this.weightedGPA = null;
                return;
            }

            let totalWeightedScore = 0;
            let totalCredits = 0;

            list.forEach(item => {
                if (item.totalScore !== null && item.totalScore !== undefined && item.credits) {
                    totalWeightedScore += item.totalScore * item.credits;
                    totalCredits += item.credits;
                }
            });

            if (totalCredits > 0) {
                this.weightedGPA = (totalWeightedScore / totalCredits).toFixed(2);
            } else {
                this.weightedGPA = null;
            }
        },
        computeStats(list) {
            if (!list || list.length === 0) {
                this.stats = {
                    courseCount: 0,
                    earnedCredits: 0,
                    avgScore: 'N/A',
                    maxScore: 'N/A',
                    minScore: 'N/A'
                };
                return;
            }

            const scores = list
                .map(i => (i.totalScore !== null && i.totalScore !== undefined ? Number(i.totalScore) : null))
                .filter(v => v !== null && !Number.isNaN(v));
            const creditsEarned = list
                .filter(i => i.totalScore !== null && i.totalScore !== undefined && Number(i.totalScore) >= this.passLine)
                .reduce((sum, cur) => sum + (cur.credits || 0), 0);

            const avg = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2) : 'N/A';
            const max = scores.length ? Math.max(...scores).toFixed(1) : 'N/A';
            const min = scores.length ? Math.min(...scores).toFixed(1) : 'N/A';

            this.stats = {
                courseCount: list.length,
                earnedCredits: creditsEarned,
                avgScore: avg,
                maxScore: max,
                minScore: min
            };
        }
    }
};

