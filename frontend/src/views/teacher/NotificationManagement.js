import { sendTeacherNotification, getTeacherCourses, getMyNotifications } from '../../api.js';
import { ElMessage } from 'element-plus';

export default {
    template: `
    <div class="notification-management">
        <div class="page-header">
            <h2>通知管理</h2>
            <p class="subtitle">向您的班级学生发送通知</p>
        </div>

        <el-row :gutter="20">
            <el-col :span="10">
                <el-card shadow="hover" class="send-card">
                    <template #header>
                        <div class="card-header">
                            <span>发布新通知</span>
                        </div>
                    </template>
                    <el-form :model="form" label-position="top">
                        <el-form-item label="接收班级">
                            <el-select v-model="form.targetClassId" placeholder="选择班级" style="width: 100%;">
                                <el-option
                                    v-for="c in classes"
                                    :key="c.classId"
                                    :label="c.courseName + ' (' + (c.scheduleTime || '时间未定') + ')'"
                                    :value="c.classId">
                                </el-option>
                            </el-select>
                        </el-form-item>
                        <el-form-item label="通知标题">
                            <el-input v-model="form.title" placeholder="请输入标题"></el-input>
                        </el-form-item>
                        <el-form-item label="通知内容">
                            <el-input 
                                v-model="form.content" 
                                type="textarea" 
                                :rows="6"
                                placeholder="请输入通知详情..."
                            ></el-input>
                        </el-form-item>
                        <el-form-item>
                            <el-button type="primary" @click="send" style="width: 100%;" :disabled="!form.targetClassId">发送通知</el-button>
                        </el-form-item>
                    </el-form>
                </el-card>
            </el-col>
            
            <el-col :span="14">
                <el-card shadow="hover" class="history-card">
                    <template #header>
                        <div class="card-header">
                            <span>我收到的通知</span>
                            <el-button type="primary" link @click="loadNotifications">刷新</el-button>
                        </div>
                    </template>
                    
                    <el-scrollbar height="500px">
                        <el-timeline style="padding-left: 10px;">
                            <el-timeline-item 
                                v-for="item in notifications" 
                                :key="item.id" 
                                :timestamp="item.createTime" 
                                placement="top"
                                type="primary"
                            >
                                <el-card class="timeline-card" shadow="never">
                                    <h4 style="margin: 0 0 10px 0;">{{ item.title }}</h4>
                                    <p style="margin: 0; color: #666; white-space: pre-wrap;">{{ item.content }}</p>
                                </el-card>
                            </el-timeline-item>
                        </el-timeline>
                        <el-empty v-if="notifications.length === 0" description="暂无通知"></el-empty>
                    </el-scrollbar>
                </el-card>
            </el-col>
        </el-row>
    </div>
    `,
    data() {
        return {
            form: {
                targetClassId: '',
                title: '',
                content: ''
            },
            classes: [],
            notifications: [],
            user: JSON.parse(localStorage.getItem('user') || '{}')
        };
    },
    created() {
        this.loadClasses();
        this.loadNotifications();
    },
    methods: {
        async loadClasses() {
            try {
                // Load all courses (large page size)
                const res = await getTeacherCourses({ page: 1, pageSize: 100 });
                this.classes = res.records || [];
            } catch (e) {
                console.error(e);
            }
        },
        async send() {
            if (!this.form.title || !this.form.content || !this.form.targetClassId) {
                ElMessage.warning('请填写完整通知信息');
                return;
            }
            try {
                await sendTeacherNotification({
                    ...this.form,
                    senderId: this.user.userId
                });
                ElMessage.success('发送成功');
                this.form.title = '';
                this.form.content = '';
                // Note: We can't easily see sent notifications unless we have an API for it.
                // We just refresh received notifications just in case.
                this.loadNotifications();
            } catch (e) {
                console.error(e);
                ElMessage.error('发送失败');
            }
        },
        async loadNotifications() {
            try {
                const res = await getMyNotifications({ userId: this.user.userId, role: 'teacher', page: 1, pageSize: 20 });
                this.notifications = res.records || [];
            } catch (e) {
                console.error(e);
            }
        }
    }
};
