import { getTeacherInfo, updateTeacherInfo, getDepartments } from '../../api.js';

export default {
    template: `
    <div class="content-card">
        <el-tabs v-model="activeTab">
            <el-tab-pane label="基本信息" name="info">
                <el-form :model="form" label-width="100px" style="max-width: 500px;">
                    <el-form-item label="工号">
                        <el-input v-model="form.teacherNo"></el-input>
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
                                :label="item.departmentName"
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
            user: JSON.parse(localStorage.getItem('user') || '{}')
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
                } else {
                    this.form = { userId: this.user.userId };
                }
            } catch (e) {
                console.error(e);
            }
        },
        async save() {
            try {
                this.form.userId = this.user.userId;
                await updateTeacherInfo(this.form);
                ElementPlus.ElMessage.success('保存成功');
            } catch (e) {
                console.error(e);
            }
        }
    }
};
