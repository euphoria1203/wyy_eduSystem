import { ElMessage } from 'element-plus';
import { getTeacherInfo, updateTeacherInfo, getDepartments } from '../../api.js';

export default {
    template: `
    <div class="content-card">
        <el-card class="box-card">
            <template #header>
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                    <span>个人信息</span>
                    <div>
                        <el-button v-if="!isEditing" type="primary" link @click="enableEdit">编辑信息</el-button>
                    </div>
                </div>
            </template>
            
            <div v-if="!isEditing" class="info-view">
                <div style="text-align: center; margin-bottom: 30px;">
                    <el-avatar :size="100" icon="UserFilled" style="background-color: #67C23A; font-size: 50px;"></el-avatar>
                    <h2 style="margin-top: 15px; margin-bottom: 5px;">{{ form.name }}</h2>
                    <p style="color: #909399; margin: 0;">{{ form.teacherNo }}</p>
                </div>
                <el-descriptions :column="2" border size="large">
                    <el-descriptions-item label="职称">{{ form.title }}</el-descriptions-item>
                    <el-descriptions-item label="学院">{{ getDepartmentName(form.departmentId) }}</el-descriptions-item>
                    <el-descriptions-item label="联系电话">{{ form.phone }}</el-descriptions-item>
                    <el-descriptions-item label="邮箱">{{ form.email }}</el-descriptions-item>
                </el-descriptions>
            </div>

            <el-form v-else :model="form" label-width="100px" style="max-width: 600px; margin: 0 auto; padding: 20px 0;">
                <el-form-item label="工号">
                    <el-input v-model="form.teacherNo" :disabled="teacherNoLocked"></el-input>
                </el-form-item>
                <el-form-item label="姓名">
                    <el-input v-model="form.name"></el-input>
                </el-form-item>
                <el-form-item label="职称">
                    <el-select v-model="form.title" placeholder="请选择职称" style="width: 100%;">
                        <el-option label="助教" value="助教"></el-option>
                        <el-option label="讲师" value="讲师"></el-option>
                        <el-option label="副教授" value="副教授"></el-option>
                        <el-option label="教授" value="教授"></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="学院">
                    <el-select v-model="form.departmentId" placeholder="请选择学院" style="width: 100%;">
                        <el-option
                            v-for="item in departments"
                            :key="item.departmentId"
                            :label="item.name || item.departmentName"
                            :value="item.departmentId">
                        </el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="联系电话">
                    <el-input v-model="form.phone"></el-input>
                </el-form-item>
                <el-form-item label="邮箱">
                    <el-input v-model="form.email"></el-input>
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="save">保存修改</el-button>
                    <el-button @click="cancelEdit">取消</el-button>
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
            isEditing: false,
            originalForm: {},
            teacherNoLocked: false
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
                const data = await getTeacherInfo(this.user.userId);
                if (data) {
                    this.form = data;
                    this.isEditing = false;
                    this.teacherNoLocked = Boolean(data.teacherNo);
                } else {
                    this.form = { userId: this.user.userId };
                    this.isEditing = true;
                    this.teacherNoLocked = false;
                }
                this.originalForm = JSON.parse(JSON.stringify(this.form));
            } catch (e) {
                console.error(e);
            }
        },
        enableEdit() {
            this.isEditing = true;
            this.originalForm = JSON.parse(JSON.stringify(this.form));
        },
        cancelEdit() {
            this.form = JSON.parse(JSON.stringify(this.originalForm));
            this.isEditing = false;
            this.teacherNoLocked = Boolean(this.form.teacherNo);
        },
        getDepartmentName(id) {
            const dept = this.departments.find(d => d.departmentId === id);
            return dept ? (dept.name || dept.departmentName) : id;
        },
        async save() {
            try {
                this.form.userId = this.user.userId;
                await updateTeacherInfo(this.form);
                ElMessage.success('保存成功');
                this.isEditing = false;
                this.teacherNoLocked = Boolean(this.form.teacherNo);
                this.originalForm = JSON.parse(JSON.stringify(this.form));
            } catch (e) {
                console.error(e);
                ElMessage.error('保存失败');
            }
        }
    }
};

