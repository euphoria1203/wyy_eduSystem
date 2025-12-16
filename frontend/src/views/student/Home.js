import { ref, onMounted } from 'vue';
import { getMyNotifications, getMyCourses, getMyScores, getStudentInfo } from '../../api.js';
import { useRouter } from 'vue-router';
import { User, Reading, Trophy, Bell, DataLine, Calendar, List } from '@element-plus/icons-vue';

export default {
    components: { User, Reading, Trophy, Bell, DataLine, Calendar, List },
    template: `
    <div class="student-dashboard">
        <!-- Welcome Section -->
        <div class="welcome-section">
            <div class="welcome-text">
                <h2>工作台</h2>
                <p>欢迎回来，{{ user.username }} 同学。祝你学习进步！</p>
            </div>
            <div class="date-display">
                {{ currentDate }}
            </div>
        </div>

        <el-row :gutter="20">
            <!-- Left Column: Stats & Quick Actions -->
            <el-col :xs="24" :md="16">
                <!-- Stats Cards -->
                <el-row :gutter="20" class="stats-row">
                    <el-col :span="12">
                        <el-card shadow="hover" class="stat-card" :body-style="{ padding: '20px' }">
                            <div class="stat-icon bg-blue">
                                <el-icon><Reading /></el-icon>
                            </div>
                            <div class="stat-info">
                                <div class="stat-value">{{ stats.courseCount }}</div>
                                <div class="stat-label">本学期课程</div>
                            </div>
                        </el-card>
                    </el-col>
                    <el-col :span="12">
                        <el-card shadow="hover" class="stat-card" :body-style="{ padding: '20px' }">
                            <div class="stat-icon bg-green">
                                <el-icon><Trophy /></el-icon>
                            </div>
                            <div class="stat-info">
                                <div class="stat-value">{{ stats.averageScore }}</div>
                                <div class="stat-label">平均成绩</div>
                            </div>
                        </el-card>
                    </el-col>
                </el-row>

                <!-- Quick Actions -->
                <el-card shadow="hover" class="action-card" style="margin-top: 20px;">
                    <template #header>
                        <div class="card-header">
                            <span><el-icon><DataLine /></el-icon> 快捷操作</span>
                        </div>
                    </template>
                    <div class="quick-actions-grid">
                        <div class="action-item" @click="router.push('/student/select-course')">
                            <div class="action-icon bg-blue"><el-icon><List /></el-icon></div>
                            <span>选课中心</span>
                        </div>
                        <div class="action-item" @click="router.push('/student/my-courses')">
                            <div class="action-icon bg-orange"><el-icon><Calendar /></el-icon></div>
                            <span>我的课表</span>
                        </div>
                        <div class="action-item" @click="router.push('/student/my-scores')">
                            <div class="action-icon bg-purple"><el-icon><Trophy /></el-icon></div>
                            <span>成绩查询</span>
                        </div>
                        <div class="action-item" @click="router.push('/student/info')">
                            <div class="action-icon bg-cyan"><el-icon><User /></el-icon></div>
                            <span>个人信息</span>
                        </div>
                    </div>
                </el-card>
            </el-col>

            <!-- Right Column: Notifications -->
            <el-col :xs="24" :md="8">
                <el-card shadow="hover" class="notification-card">
                    <template #header>
                        <div class="card-header">
                            <span><el-icon><Bell /></el-icon> 最新消息</span>
                            <el-button type="primary" link @click="loadNotifications">刷新</el-button>
                        </div>
                    </template>
                    <div class="notification-list">
                        <div v-if="notifications.length === 0" class="empty-note">
                            暂无新消息
                        </div>
                        <div v-else v-for="item in notifications" :key="item.id" class="note-item">
                            <div class="note-title">{{ item.title }}</div>
                            <div class="note-content">{{ item.content }}</div>
                            <div class="note-time">{{ item.createTime }}</div>
                        </div>
                    </div>
                </el-card>
            </el-col>
        </el-row>

        <component is="style">
            .student-dashboard {
                padding: 10px;
            }
            
            .welcome-section {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 24px;
                background: #fff;
                padding: 24px;
                border-radius: 8px;
                box-shadow: 0 2px 12px 0 rgba(0,0,0,0.05);
            }

            .welcome-text h2 {
                margin: 0 0 8px 0;
                font-size: 24px;
                color: #303133;
            }

            .welcome-text p {
                margin: 0;
                color: #909399;
                font-size: 14px;
            }

            .date-display {
                font-size: 16px;
                color: #606266;
                font-weight: 500;
            }

            .stat-card {
                border: none;
                transition: all 0.3s;
            }

            .stat-card:hover {
                transform: translateY(-5px);
                box-shadow: 0 8px 16px rgba(0,0,0,0.1);
            }

            .stat-icon {
                width: 48px;
                height: 48px;
                border-radius: 12px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 24px;
                float: left;
                margin-right: 16px;
                color: #fff;
            }

            .bg-blue { background: linear-gradient(135deg, #409eff, #3a8ee6); }
            .bg-green { background: linear-gradient(135deg, #67c23a, #5daf34); }
            .bg-orange { background: linear-gradient(135deg, #e6a23c, #cf9236); }
            .bg-purple { background: linear-gradient(135deg, #a0cfff, #8cc5ff); }
            .bg-cyan { background: linear-gradient(135deg, #00ced1, #00b7ba); }

            .stat-value {
                font-size: 24px;
                font-weight: bold;
                color: #303133;
                line-height: 1.2;
                margin-bottom: 4px;
            }

            .stat-label {
                font-size: 13px;
                color: #909399;
            }

            .card-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                font-weight: 600;
            }

            .card-header .el-icon {
                margin-right: 6px;
                vertical-align: middle;
            }

            .quick-actions-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
                gap: 20px;
                padding: 10px 0;
            }

            .action-item {
                display: flex;
                flex-direction: column;
                align-items: center;
                cursor: pointer;
                transition: transform 0.2s;
            }

            .action-item:hover {
                transform: translateY(-3px);
            }

            .action-item:hover span {
                color: #409eff;
            }

            .action-icon {
                width: 50px;
                height: 50px;
                border-radius: 16px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 24px;
                color: #fff;
                margin-bottom: 8px;
                box-shadow: 0 4px 10px rgba(0,0,0,0.1);
            }

            .notification-list {
                max-height: 400px;
                overflow-y: auto;
            }

            .note-item {
                padding: 12px 0;
                border-bottom: 1px solid #f0f2f5;
            }

            .note-item:last-child {
                border-bottom: none;
            }

            .note-title {
                font-weight: 600;
                color: #303133;
                margin-bottom: 4px;
                font-size: 14px;
            }

            .note-content {
                color: #606266;
                font-size: 13px;
                line-height: 1.5;
                margin-bottom: 4px;
                display: -webkit-box;
                -webkit-line-clamp: 2;
                -webkit-box-orient: vertical;
                overflow: hidden;
            }

            .note-time {
                font-size: 12px;
                color: #909399;
            }

            .empty-note {
                text-align: center;
                color: #909399;
                padding: 20px;
            }
        </component>
    </div>
    `,
    setup() {
        const router = useRouter();
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const currentDate = ref(new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }));
        
        const stats = ref({
            courseCount: 0,
            averageScore: 'N/A'
        });
        
        const notifications = ref([]);

        const loadStats = async () => {
            try {
                // Get studentId first
                const info = await getStudentInfo(user.userId);
                if (!info || !info.studentId) {
                    return;
                }
                const studentId = info.studentId;

                // Load courses count
                const coursesRes = await getMyCourses({ studentId: studentId, page: 1, pageSize: 100 });
                if (coursesRes && coursesRes.records) {
                    stats.value.courseCount = coursesRes.total || coursesRes.records.length;
                }

                // Load average score
                const scoresRes = await getMyScores({ studentId: studentId, page: 1, pageSize: 500 });
                if (scoresRes && scoresRes.records && scoresRes.records.length > 0) {
                    let totalWeighted = 0;
                    let totalCredits = 0;
                    scoresRes.records.forEach(s => {
                        const val = s.totalScore;
                        const credits = s.credits;
                        if (val !== null && val !== undefined && credits) {
                            totalWeighted += parseFloat(val) * credits;
                            totalCredits += credits;
                        }
                    });
                    if (totalCredits > 0) {
                        stats.value.averageScore = (totalWeighted / totalCredits).toFixed(2);
                    }
                }
            } catch (e) {
                console.error(e);
            }
        };

        const loadNotifications = async () => {
            try {
                const res = await getMyNotifications({ userId: user.userId, role: 'student', page: 1, pageSize: 5 });
                notifications.value = res.records || [];
            } catch (e) {
                console.error(e);
            }
        };

        onMounted(() => {
            loadStats();
            loadNotifications();
        });

        return {
            router,
            user,
            currentDate,
            stats,
            notifications,
            loadNotifications
        };
    }
};
