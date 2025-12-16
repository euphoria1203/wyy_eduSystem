import { ref, onMounted } from 'vue';
import { getUserPage, getCoursePage, getCourseClassPage, getEnrollmentPage } from '../../api.js';
import { User, Reading, List, Tickets, DataLine, Monitor, Setting, Bell, ArrowRight } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';

export default {
    components: { User, Reading, List, Tickets, DataLine, Monitor, Setting, Bell, ArrowRight },
    template: `
    <div class="admin-dashboard">
        <!-- Welcome Section -->
        <div class="welcome-section">
            <div class="welcome-text">
                <h2>工作台</h2>
                <p>欢迎回来，管理员。这里是系统概览。</p>
            </div>
            <div class="date-display">
                {{ currentDate }}
            </div>
        </div>

        <!-- Stats Cards -->
        <el-row :gutter="20" class="stats-row">
            <el-col :xs="24" :sm="12" :md="6" v-for="(stat, index) in stats" :key="index">
                <el-card shadow="hover" class="stat-card" :body-style="{ padding: '20px' }">
                    <div class="stat-icon" :class="stat.colorClass">
                        <el-icon><component :is="stat.icon" /></el-icon>
                    </div>
                    <div class="stat-info">
                        <div class="stat-value">{{ stat.value }}</div>
                        <div class="stat-label">{{ stat.label }}</div>
                    </div>
                </el-card>
            </el-col>
        </el-row>

        <el-row :gutter="20" class="main-content">
            <!-- Quick Actions -->
            <el-col :xs="24" :md="16">
                <el-card shadow="hover" class="action-card">
                    <template #header>
                        <div class="card-header">
                            <span><el-icon><Monitor /></el-icon> 快捷入口</span>
                        </div>
                    </template>
                    <div class="quick-actions-grid">
                        <div class="action-item" @click="router.push('/admin/users')">
                            <div class="action-icon bg-blue"><el-icon><User /></el-icon></div>
                            <span>用户管理</span>
                        </div>
                        <div class="action-item" @click="router.push('/admin/courses')">
                            <div class="action-icon bg-green"><el-icon><Reading /></el-icon></div>
                            <span>课程管理</span>
                        </div>
                        <div class="action-item" @click="router.push('/admin/course-classes')">
                            <div class="action-icon bg-orange"><el-icon><List /></el-icon></div>
                            <span>班级排课</span>
                        </div>
                        <div class="action-item" @click="router.push('/admin/enrollments')">
                            <div class="action-icon bg-purple"><el-icon><Tickets /></el-icon></div>
                            <span>选课监控</span>
                        </div>
                        <div class="action-item" @click="router.push('/admin/notifications')">
                            <div class="action-icon bg-red"><el-icon><Bell /></el-icon></div>
                            <span>发布通知</span>
                        </div>
                        <div class="action-item" @click="router.push('/admin/logs')">
                            <div class="action-icon bg-cyan"><el-icon><DataLine /></el-icon></div>
                            <span>系统日志</span>
                        </div>
                    </div>
                </el-card>

                <!-- System Info / Chart Placeholder -->
                <el-card shadow="hover" class="chart-card" style="margin-top: 20px;">
                    <template #header>
                        <div class="card-header">
                            <span><el-icon><DataLine /></el-icon> 系统状态</span>
                        </div>
                    </template>
                    <div class="system-status">
                        <div class="status-item">
                            <span class="label">系统运行时间</span>
                            <span class="value">正常运行中</span>
                            <el-tag type="success" size="small">Online</el-tag>
                        </div>
                        <el-divider direction="vertical"></el-divider>
                        <div class="status-item">
                            <span class="label">数据库连接</span>
                            <span class="value">已连接</span>
                            <el-tag type="success" size="small">Connected</el-tag>
                        </div>
                        <el-divider direction="vertical"></el-divider>
                        <div class="status-item">
                            <span class="label">当前学期</span>
                            <span class="value">2025-2026-1</span>
                        </div>
                    </div>
                </el-card>
            </el-col>

            <!-- Right Column: Recent Activity / Tips -->
            <el-col :xs="24" :md="8">
                <el-card shadow="hover" class="info-card">
                    <template #header>
                        <div class="card-header">
                            <span><el-icon><Bell /></el-icon> 管理提示</span>
                        </div>
                    </template>
                    <div class="tips-list">
                        <div class="tip-item">
                            <div class="tip-dot"></div>
                            <p>请定期备份数据库以防数据丢失。</p>
                        </div>
                        <div class="tip-item">
                            <div class="tip-dot"></div>
                            <p>建议在选课开始前检查课程容量设置。</p>
                        </div>
                        <div class="tip-item">
                            <div class="tip-dot"></div>
                            <p>发布通知时请确认接收对象群体。</p>
                        </div>
                        <div class="tip-item">
                            <div class="tip-dot"></div>
                            <p>如遇系统异常，请查看日志冲突管理模块。</p>
                        </div>
                    </div>
                </el-card>

                <el-card shadow="hover" class="version-card" style="margin-top: 20px;">
                    <div class="version-info">
                        <h3>教务管理系统</h3>
                        <p>Version 1.0.0</p>
                        <p class="copyright">© 2025 My DB Project</p>
                    </div>
                </el-card>
            </el-col>
        </el-row>

        <component is="style">
            .admin-dashboard {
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
                margin-bottom: 20px;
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
            }

            .stat-icon.blue { background: #ecf5ff; color: #409eff; }
            .stat-icon.green { background: #f0f9eb; color: #67c23a; }
            .stat-icon.orange { background: #fdf6ec; color: #e6a23c; }
            .stat-icon.purple { background: #f4f4f5; color: #909399; }

            .stat-info {
                overflow: hidden;
            }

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
                align-items: center;
                font-weight: 600;
                font-size: 16px;
            }

            .card-header .el-icon {
                margin-right: 8px;
                font-size: 18px;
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

            .bg-blue { background: linear-gradient(135deg, #409eff, #3a8ee6); }
            .bg-green { background: linear-gradient(135deg, #67c23a, #5daf34); }
            .bg-orange { background: linear-gradient(135deg, #e6a23c, #cf9236); }
            .bg-purple { background: linear-gradient(135deg, #a0cfff, #8cc5ff); }
            .bg-red { background: linear-gradient(135deg, #f56c6c, #dd6161); }
            .bg-cyan { background: linear-gradient(135deg, #909399, #82848a); }

            .action-item span {
                font-size: 13px;
                color: #606266;
                transition: color 0.2s;
            }

            .system-status {
                display: flex;
                justify-content: space-around;
                align-items: center;
                padding: 20px 0;
            }

            .status-item {
                text-align: center;
            }

            .status-item .label {
                display: block;
                font-size: 13px;
                color: #909399;
                margin-bottom: 8px;
            }

            .status-item .value {
                display: block;
                font-size: 16px;
                font-weight: 600;
                color: #303133;
                margin-bottom: 4px;
            }

            .tips-list {
                padding: 0 10px;
            }

            .tip-item {
                display: flex;
                align-items: flex-start;
                margin-bottom: 16px;
            }

            .tip-dot {
                width: 6px;
                height: 6px;
                background: #409eff;
                border-radius: 50%;
                margin-top: 8px;
                margin-right: 10px;
                flex-shrink: 0;
            }

            .tip-item p {
                margin: 0;
                font-size: 14px;
                color: #606266;
                line-height: 1.5;
            }

            .version-info {
                text-align: center;
                padding: 20px;
            }

            .version-info h3 {
                margin: 0 0 10px 0;
                color: #303133;
            }

            .version-info p {
                margin: 0 0 5px 0;
                color: #909399;
                font-size: 13px;
            }
        </component>
    </div>
    `,
    setup() {
        const router = useRouter();
        const currentDate = ref(new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }));
        
        const stats = ref([
            { label: '总用户数', value: '-', icon: 'User', colorClass: 'blue' },
            { label: '开设课程', value: '-', icon: 'Reading', colorClass: 'green' },
            { label: '教学班级', value: '-', icon: 'List', colorClass: 'orange' },
            { label: '选课记录', value: '-', icon: 'Tickets', colorClass: 'purple' }
        ]);

        const fetchStats = async () => {
            try {
                // Parallel requests to get counts
                const [usersRes, coursesRes, classesRes, enrollmentsRes] = await Promise.all([
                    getUserPage({ page: 1, pageSize: 1 }),
                    getCoursePage({ page: 1, pageSize: 1 }),
                    getCourseClassPage({ page: 1, pageSize: 1 }),
                    getEnrollmentPage({ page: 1, pageSize: 1 })
                ]);

                stats.value[0].value = usersRes.total || 0;
                stats.value[1].value = coursesRes.total || 0;
                stats.value[2].value = classesRes.total || 0;
                stats.value[3].value = enrollmentsRes.total || 0;

            } catch (e) {
                console.error('Failed to fetch stats', e);
            }
        };

        onMounted(() => {
            fetchStats();
        });

        return {
            router,
            currentDate,
            stats
        };
    }
};
