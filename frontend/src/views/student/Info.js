import { ElMessage } from 'element-plus';
import { getStudentInfo, updateStudentInfo, getDepartments } from '../../api.js';

export default {
    template: `
    <div class="content-card">
        <el-card class="box-card">
            <template #header>
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                    <span>个人信息</span>
                    <div>
                        <el-button v-if="isSubmitted && !isEditing" type="primary" link @click="enableEdit">编辑信息</el-button>
                    </div>
                </div>
            </template>
            
            <div v-if="!isEditing && isSubmitted" class="info-view">
                <div style="text-align: center; margin-bottom: 30px;">
                    <el-avatar :size="100" icon="UserFilled" style="background-color: #409EFF; font-size: 50px;"></el-avatar>
                    <h2 style="margin-top: 15px; margin-bottom: 5px;">{{ form.name }}</h2>
                    <p style="color: #909399; margin: 0;">{{ form.studentNo }}</p>
                </div>
                <el-descriptions :column="2" border size="large">
                    <el-descriptions-item label="性别">{{ form.gender }}</el-descriptions-item>
                    <el-descriptions-item label="入学年份">{{ form.enrollmentYear }}</el-descriptions-item>
                    <el-descriptions-item label="学院">{{ getDepartmentName(form.departmentId) }}</el-descriptions-item>
                    <el-descriptions-item label="专业">{{ form.major }}</el-descriptions-item>
                    <el-descriptions-item label="班级">{{ form.className }}</el-descriptions-item>
                </el-descriptions>
            </div>

            <el-form v-else :model="form" label-width="100px" style="max-width: 600px; margin: 0 auto; padding: 20px 0;">
                <el-form-item label="学号">
                    <el-input v-model="form.studentNo" :disabled="isSubmitted"></el-input>
                </el-form-item>
                <el-form-item label="姓名">
                    <el-input v-model="form.name"></el-input>
                </el-form-item>
                <el-form-item label="性别">
                    <el-radio-group v-model="form.gender">
                        <el-radio label="男">男</el-radio>
                        <el-radio label="女">女</el-radio>
                    </el-radio-group>
                </el-form-item>
                <el-form-item label="学院">
                    <el-select v-model="form.departmentId" placeholder="请选择学院" style="width: 100%;">
                        <el-option
                            v-for="item in departments"
                            :key="item.departmentId"
                            :label="item.departmentName"
                            :value="item.departmentId">
                        </el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="专业">
                    <el-input v-model="form.major"></el-input>
                </el-form-item>
                <el-form-item label="班级">
                    <el-input v-model="form.className"></el-input>
                </el-form-item>
                <el-form-item label="入学年份">
                    <el-input v-model="form.enrollmentYear"></el-input>
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="save">保存修改</el-button>
                    <el-button v-if="isSubmitted" @click="cancelEdit">取消</el-button>
                </el-form-item>
            </el-form>
        </el-card>
    </div>
    `,
    data() {
        return {
            form: {},
            departments: [],
            user: JSON.parse(localStorage.getItem('user') || '{}'),
            isSubmitted: false,
            isEditing: false,
            originalForm: {}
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
                    this.isEditing = false;
                } else if (data) {
                    this.form = data;
                    this.isSubmitted = false;
                    this.isEditing = true;
                } else {
                    this.form = { userId: this.user.userId };
                    this.isSubmitted = false;
                    this.isEditing = true;
                }
                this.originalForm = JSON.parse(JSON.stringify(this.form));
            } catch (e) {
                console.error(e);
            }
        },
        isStudentInfoComplete(data) {
            return data.studentNo && data.name && data.gender && 
                   data.departmentId && data.major && data.className && 
                   data.enrollmentYear;
        },
        enableEdit() {
            this.isEditing = true;
            this.originalForm = JSON.parse(JSON.stringify(this.form));
        },
        cancelEdit() {
            this.form = JSON.parse(JSON.stringify(this.originalForm));
            this.isEditing = false;
        },
        getDepartmentName(id) {
            const dept = this.departments.find(d => d.departmentId === id);
            return dept ? dept.departmentName : id;
        },
        async save() {
            try {
                this.form.userId = this.user.userId;
                await updateStudentInfo(this.form);
                ElMessage.success('保存成功');
                this.isSubmitted = true;
                this.isEditing = false;
                this.originalForm = JSON.parse(JSON.stringify(this.form));
            } catch (error) {
                console.error('保存失败:', error);
                ElMessage.error('保存失败，请查看控制台错误信息');
            }
        }
    }
};

