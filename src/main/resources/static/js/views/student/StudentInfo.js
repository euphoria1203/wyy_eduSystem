import request from '../../api.js';

export default {
    template: `
        <el-card>
            <template #header>
                <div class="card-header">
                    <span>个人信息</span>
                    <el-button type="primary" @click="saveInfo" :loading="loading">保存修改</el-button>
                </div>
            </template>
            <el-form :model="form" label-width="100px" v-loading="loading">
                <el-form-item label="学号">
                    <el-input v-model="form.studentNo" disabled></el-input>
                </el-form-item>
                <el-form-item label="姓名">
                    <el-input v-model="form.name"></el-input>
                </el-form-item>
                <el-form-item label="性别">
                    <el-select v-model="form.gender" placeholder="请选择性别">
                        <el-option label="男" value="male"></el-option>
                        <el-option label="女" value="female"></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="所属院系">
                    <el-select v-model="form.departmentId" placeholder="请选择院系">
                        <el-option
                            v-for="item in departments"
                            :key="item.departmentId"
                            :label="item.departmentName"
                            :value="item.departmentId">
                        </el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="入学年份">
                    <el-input v-model="form.enrollmentYear" type="number"></el-input>
                </el-form-item>
            </el-form>
        </el-card>
    `,
    data() {
        return {
            form: {
                studentId: '',
                userId: '',
                studentNo: '',
                name: '',
                gender: '',
                departmentId: '',
                enrollmentYear: ''
            },
            departments: [],
            loading: false,
            user: {}
        };
    },
    created() {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            this.user = JSON.parse(userStr);
            this.fetchDepartments();
            this.fetchInfo();
        }
    },
    methods: {
        async fetchDepartments() {
            try {
                const res = await request.get('/studentPortal/departments');
                if (res.code === 1) {
                    this.departments = res.data;
                }
            } catch (e) {
                console.error(e);
            }
        },
        async fetchInfo() {
            this.loading = true;
            try {
                const res = await request.get(\`/studentPortal/info/\${this.user.userId}\`);
                if (res.code === 1 && res.data) {
                    this.form = res.data;
                } else {
                    // If no info, maybe pre-fill userId
                    this.form.userId = this.user.userId;
                }
            } catch (e) {
                console.error(e);
            } finally {
                this.loading = false;
            }
        },
        async saveInfo() {
            this.loading = true;
            try {
                // Ensure userId is set
                this.form.userId = this.user.userId;
                const res = await request.put('/studentPortal/info', this.form);
                if (res.code === 1) {
                    this.$message.success('保存成功');
                    this.fetchInfo();
                } else {
                    this.$message.error(res.msg || '保存失败');
                }
            } catch (e) {
                console.error(e);
                this.$message.error('系统错误');
            } finally {
                this.loading = false;
            }
        }
    }
};
