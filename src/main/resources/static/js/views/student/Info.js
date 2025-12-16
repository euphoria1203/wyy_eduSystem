import { getStudentInfo, updateStudentInfo, getDepartments } from '../../api.js';

export default {
    template: `
    <div class="content-card">
        <el-tabs v-model="activeTab">
            <el-tab-pane label="基本信息" name="info">
                <el-form :model="form" label-width="100px" style="max-width: 500px;">
                    <el-form-item label="学号">
                        <el-input v-model="form.studentNo" :disabled="isSubmitted"></el-input>
                    </el-form-item>
                    <el-form-item label="姓名">
                        <el-input v-model="form.name" :disabled="isSubmitted"></el-input>
                    </el-form-item>
                    <el-form-item label="性别">
                        <el-radio-group v-model="form.gender" :disabled="isSubmitted">
                            <el-radio label="男">男</el-radio>
                            <el-radio label="女">女</el-radio>
                        </el-radio-group>
                    </el-form-item>
                    <el-form-item label="学院">
                        <el-select v-model="form.departmentId" placeholder="请选择学院" style="width: 100%;" :disabled="isSubmitted">
                            <el-option
                                v-for="item in departments"
                                :key="item.departmentId"
                                :label="item.departmentName"
                                :value="item.departmentId">
                            </el-option>
                        </el-select>
                    </el-form-item>
                    <el-form-item label="专业">
                        <el-input v-model="form.major" :disabled="isSubmitted"></el-input>
                    </el-form-item>
                    <el-form-item label="班级">
                        <el-input v-model="form.className" :disabled="isSubmitted"></el-input>
                    </el-form-item>
                    <el-form-item label="入学年份">
                        <el-input v-model="form.enrollmentYear" :disabled="isSubmitted"></el-input>
                    </el-form-item>
                    <el-form-item>
                        <el-button v-if="!isSubmitted" type="primary" @click="save">保存修改</el-button>
                        <el-button v-else type="warning" @click="enableEdit">编辑</el-button>
                    </el-form-item>
                </el-form>
            </el-tab-pane>
        </el-tabs>
    </div>
    `,
    data() {
        return {
            activeTab: 'info',
            form: {},
            departments: [],
            user: JSON.parse(localStorage.getItem('user') || '{}'),
            isSubmitted: false
        };
    },
    async created() {
        await this.loadDepartments();
        await this.loadInfo();
    },
    methods: {
        async loadDepartments() {
            try {
                this.departments = await getDepartments();
            } catch (e) {
                console.error(e);
            }
        },
        async loadInfo() {
            try {
                const data = await getStudentInfo(this.user.userId);
                if (data && this.isStudentInfoComplete(data)) {
                    this.form = data;
                    this.isSubmitted = true;
                } else if (data) {
                    // 有数据但不完整，允许编辑
                    this.form = data;
                    this.isSubmitted = false;
                } else {
                    // Initialize if empty
                    this.form = { userId: this.user.userId };
                    this.isSubmitted = false;
                }
            } catch (e) {
                console.error(e);
            }
        },
        isStudentInfoComplete(data) {
            // 检查关键字段是否都已填写
            return data.studentNo && data.name && data.gender && 
                   data.departmentId && data.major && data.className && 
                   data.enrollmentYear;
        },
        async save() {
            try {
                this.form.userId = this.user.userId;
                await updateStudentInfo(this.form);
                ElementPlus.ElMessage.success('保存成功');
                this.isSubmitted = true;
            } catch (error) {
                console.error('保存失败:', error);
                // 错误消息应该已经由拦截器显示，但为了保险起见再显示一次
                ElementPlus.ElMessage.error('保存失败，请查看控制台错误信息');
            }
        },
        enableEdit() {
            this.$confirm('确定要编辑学生信息吗？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                this.isSubmitted = false;
            }).catch(() => {
                ElementPlus.ElMessage.info('已取消编辑');
            });
        }
    }
};
