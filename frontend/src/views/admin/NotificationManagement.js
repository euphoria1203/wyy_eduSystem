import { sendAdminNotification, getMyNotifications } from '../../api.js';
import { ElMessage } from 'element-plus';

export default {
    template: `
    <div class="notification-management">
        <div class="page-header">
            <h2>通知管理</h2>
            <p class="subtitle">发布系统通知并查看历史记录</p>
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
                        <el-form-item label="接收对象">
                            <el-select v-model="form.targetRole" style="width: 100%;">
                                <el-option label="全体用户" value="all"></el-option>
                                <el-option label="所有学生" value="student"></el-option>
                                <el-option label="所有教师" value="teacher"></el-option>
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
                            <el-button type="primary" @click="send" style="width: 100%;">发送通知</el-button>
                        </el-form-item>
                    </el-form>
                </el-card>
            </el-col>
            
            <el-col :span="14">
                <el-card shadow="hover" class="history-card">
                    <template #header>
                        <div class="card-header">
                            <span>已发通知</span>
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
                                :type="item.targetRole === 'all' ? 'danger' : 'primary'"
                            >
                                <el-card class="timeline-card" shadow="never">
                                    <h4 style="margin: 0 0 10px 0;">{{ item.title }}</h4>
                                    <p style="margin: 0; color: #666; white-space: pre-wrap;">{{ item.content }}</p>
                                    <div style="margin-top: 10px; font-size: 12px; color: #999;">
                                        接收对象: {{ getRoleLabel(item.targetRole) }}
                                    </div>
                                </el-card>
                            </el-timeline-item>
                        </el-timeline>
                        <el-empty v-if="notifications.length === 0" description="暂无历史通知"></el-empty>
                    </el-scrollbar>
                </el-card>
            </el-col>
        </el-row>
    </div>
    `,
    data() {
        return {
            form: {
                targetRole: 'all',
                title: '',
                content: ''
            },
            notifications: [],
            user: JSON.parse(localStorage.getItem('user') || '{}')
        };
    },
    created() {
        this.loadNotifications();
    },
    methods: {
        async send() {
            if (!this.form.title || !this.form.content) {
                ElMessage.warning('请填写完整通知信息');
                return;
            }
            try {
                await sendAdminNotification({
                    ...this.form,
                    senderId: this.user.userId
                });
                ElMessage.success('发送成功');
                this.form.title = '';
                this.form.content = '';
                this.loadNotifications();
            } catch (e) {
                console.error(e);
                ElMessage.error('发送失败');
            }
        },
        async loadNotifications() {
            try {
                const res = await getMyNotifications({ userId: this.user.userId, role: 'admin', page: 1, pageSize: 20 });
                this.notifications = res.records || [];
            } catch (e) {
                console.error(e);
            }
        },
        getRoleLabel(role) {
            const map = {
                'all': '全体用户',
                'student': '学生',
                'teacher': '教师'
            };
            return map[role] || role;
        }
    }
};
