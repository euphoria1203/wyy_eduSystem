import request from '../../api.js';

export default {
    template: `
        <div>
            <el-card class="box-card" v-if="!currentClassId">
                <template #header>
                    <div class="card-header">
                        <span>成绩录入 - 选择课程</span>
                    </div>
                </template>
                <el-table :data="courses" style="width: 100%" v-loading="loading">
                    <el-table-column prop="courseName" label="课程名称"></el-table-column>
                    <el-table-column prop="semester" label="学期"></el-table-column>
                    <el-table-column prop="enrolledCount" label="选课人数"></el-table-column>
                    <el-table-column label="操作">
                        <template #default="scope">
                            <el-button type="primary" size="small" @click="selectClass(scope.row)">录入成绩</el-button>
                        </template>
                    </el-table-column>
                </el-table>
            </el-card>

            <el-card class="box-card" v-else>
                <template #header>
                    <div class="card-header">
                        <el-page-header @back="goBack" :content="currentClassName + ' - 成绩录入'"></el-page-header>
                    </div>
                </template>
                
                <el-table :data="students" style="width: 100%" v-loading="studentsLoading">
                    <el-table-column prop="studentNo" label="学号"></el-table-column>
                    <el-table-column prop="studentName" label="姓名"></el-table-column>
                    <el-table-column label="平时成绩" width="150">
                        <template #default="scope">
                            <el-input-number v-model="scope.row.usualScore" :min="0" :max="100" size="small" @change="calculateTotal(scope.row)"></el-input-number>
                        </template>
                    </el-table-column>
                    <el-table-column label="期末成绩" width="150">
                        <template #default="scope">
                            <el-input-number v-model="scope.row.finalScore" :min="0" :max="100" size="small" @change="calculateTotal(scope.row)"></el-input-number>
                        </template>
                    </el-table-column>
                    <el-table-column label="总评" width="100">
                        <template #default="scope">
                            <span>{{ scope.row.totalScore }}</span>
                        </template>
                    </el-table-column>
                    <el-table-column label="操作" width="120">
                        <template #default="scope">
                            <el-button type="success" size="small" @click="saveScore(scope.row)">保存</el-button>
                        </template>
                    </el-table-column>
                </el-table>
            </el-card>
        </div>
    `,
    data() {
        return {
            loading: false,
            courses: [],
            
            currentClassId: null,
            currentClassName: '',
            students: [],
            studentsLoading: false
        };
    },
    created() {
        this.fetchCourses();
    },
    methods: {
        async fetchCourses() {
            this.loading = true;
            try {
                const res = await request.get('/teacherPortal/myCourses', {
                    params: { page: 1, pageSize: 100 } // Get all for simplicity
                });
                if (res.code === 1) {
                    this.courses = res.data.records;
                }
            } catch (e) {
                console.error(e);
            } finally {
                this.loading = false;
            }
        },
        async selectClass(row) {
            this.currentClassId = row.classId;
            this.currentClassName = row.courseName;
            this.fetchStudents();
        },
        goBack() {
            this.currentClassId = null;
            this.students = [];
        },
        async fetchStudents() {
            this.studentsLoading = true;
            try {
                const res = await request.get(\`/teacherPortal/classStudents/\${this.currentClassId}\`, {
                    params: { page: 1, pageSize: 100 }
                });
                if (res.code === 1) {
                    this.students = res.data.records.map(s => ({
                        ...s,
                        usualScore: s.usualScore || 0,
                        finalScore: s.finalScore || 0,
                        totalScore: s.totalScore || 0
                    }));
                }
            } catch (e) {
                console.error(e);
            } finally {
                this.studentsLoading = false;
            }
        },
        calculateTotal(row) {
            // 40% usual, 60% final
            const usual = row.usualScore || 0;
            const final = row.finalScore || 0;
            row.totalScore = (usual * 0.4 + final * 0.6).toFixed(1);
        },
        async saveScore(row) {
            try {
                const data = {
                    enrollmentId: row.enrollmentId,
                    usualScore: row.usualScore,
                    finalScore: row.finalScore
                };
                const res = await request.post('/teacherPortal/score', data);
                if (res.code === 1) {
                    this.$message.success('保存成功');
                } else {
                    this.$message.error(res.msg || '保存失败');
                }
            } catch (e) {
                console.error(e);
                this.$message.error('系统错误');
            }
        }
    }
};
