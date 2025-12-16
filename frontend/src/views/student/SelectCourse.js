import { ref, onMounted, computed } from 'vue';
import { getSelectableCourses, enrollCourse, getStudentInfo } from '../../api.js';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Search, User, Clock, Location, Reading } from '@element-plus/icons-vue';

export default {
    components: { Search, User, Clock, Location, Reading },
    template: `
    <div class="course-selection-container">
        <!-- Header -->
        <div class="page-header">
            <h1 class="title">选课中心</h1>
            <p class="subtitle">浏览并选择下学期的课程。</p>
        </div>

        <!-- Filter & Search Bar -->
        <div class="filter-bar">
            <el-input
                v-model="searchQuery"
                placeholder="搜索课程、代码或教师..."
                class="search-input"
                size="large"
                :prefix-icon="Search"
                clearable
            />
            
            <div class="filter-controls">
                <el-checkbox v-model="hideEnrolled" label="隐藏已选" border class="hide-check" />
                <el-select v-model="selectedSemester" placeholder="选择学期" size="large" class="semester-select" clearable>
                    <el-option label="2023-2024-1" value="2023-2024-1" />
                    <el-option label="2023-2024-2" value="2023-2024-2" />
                    <el-option label="2024-2025-1" value="2024-2025-1" />
                    <el-option label="2024-2025-2" value="2024-2025-2" />
                    <el-option label="2025-2026-1" value="2025-2026-1" />
                    <el-option label="2025-2026-2" value="2025-2026-2" />
                    <el-option label="2026-2027-1" value="2026-2027-1" />
                </el-select>
            </div>
        </div>

        <!-- Course Grid -->
        <div v-if="loading" class="loading-state">
            <el-skeleton :rows="3" animated />
        </div>

        <div v-else-if="filteredCourses.length === 0" class="empty-state">
            <el-empty description="没有找到符合条件的课程" />
        </div>

        <el-row :gutter="20" v-else>
            <el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="6" v-for="course in filteredCourses" :key="course.classId" class="course-col">
                <el-card class="course-card" :body-style="{ padding: '0px' }" shadow="hover">
                    <div class="card-content">
                        <!-- Top: ID & Credits -->
                        <div class="card-header-row">
                            <span class="course-code">ID: {{ course.courseId }}</span>
                            <el-tag effect="plain" round size="small">{{ course.credits }} 学分</el-tag>
                        </div>

                        <!-- Title & Desc -->
                        <h3 class="course-title">{{ course.courseName }}</h3>
                        <p class="course-desc" :title="course.description">{{ course.description || '暂无课程描述。' }}</p>

                        <!-- Meta Info -->
                        <div class="meta-info">
                            <div class="meta-item">
                                <el-icon><User /></el-icon>
                                <span>{{ course.teacherName }}</span>
                            </div>
                            <div class="meta-item">
                                <el-icon><Clock /></el-icon>
                                <span>{{ course.scheduleTime }}</span>
                            </div>
                            <div class="meta-item">
                                <el-icon><Location /></el-icon>
                                <span>{{ course.location || '待定' }}</span>
                            </div>
                            <div class="meta-item">
                                <el-icon><Reading /></el-icon>
                                <span>{{ course.semester }}</span>
                            </div>
                        </div>

                        <!-- Progress Section -->
                        <div class="progress-section">
                            <div class="progress-labels">
                                <span :class="{'text-danger': course.remaining <= 0, 'text-primary': course.remaining > 0}">
                                    {{ course.remaining <= 0 ? '已满' : '剩余 ' + course.remaining }}
                                </span>
                                <span class="progress-numbers">{{ course.enrolledCount }} / {{ course.capacity }}</span>
                            </div>
                            <div class="progress-bar-bg">
                                <div 
                                    class="progress-bar-fill" 
                                    :class="{'full': course.remaining <= 0}"
                                    :style="{ width: (course.enrolledCount / course.capacity * 100) + '%' }"
                                ></div>
                            </div>
                        </div>

                        <!-- Action Buttons -->
                        <div class="action-area">
                            <el-button 
                                v-if="course.isEnrolled" 
                                type="info" 
                                disabled 
                                size="small"
                                class="action-btn enrolled"
                            >
                                已选
                            </el-button>
                            
                            <el-button 
                                v-else-if="course.remaining <= 0" 
                                type="danger" 
                                disabled 
                                plain
                                size="small"
                                class="action-btn full"
                            >
                                名额已满
                            </el-button>

                            <el-button 
                                v-else 
                                type="primary" 
                                size="small"
                                class="action-btn enroll"
                                @click="handleEnroll(course)"
                            >
                                立即选课
                            </el-button>
                        </div>
                    </div>
                </el-card>
            </el-col>
        </el-row>

        <!-- Styles -->
        <component is="style">
            .course-selection-container {
                padding: 20px;
                max-width: 1600px;
                margin: 0 auto;
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            }
            
            .page-header {
                margin-bottom: 20px;
            }
            
            .title {
                font-size: 24px;
                font-weight: 700;
                color: #1a1a1a;
                margin-bottom: 4px;
            }
            
            .subtitle {
                color: #666;
                font-size: 14px;
            }

            .filter-bar {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 20px;
                background: #fff;
                padding: 16px;
                border-radius: 12px;
                box-shadow: 0 2px 12px rgba(0,0,0,0.04);
                flex-wrap: wrap;
                gap: 15px;
            }

            .search-input {
                flex: 1;
                min-width: 300px;
            }
            
            .search-input .el-input__wrapper {
                background-color: #f5f7fa;
                box-shadow: none !important;
                border: 1px solid transparent;
            }
            
            .search-input .el-input__wrapper.is-focus {
                background-color: #fff;
                border-color: #409eff;
                box-shadow: 0 0 0 1px #409eff !important;
            }

            .filter-controls {
                display: flex;
                gap: 15px;
                align-items: center;
            }

            .course-col {
                margin-bottom: 24px;
            }

            .course-card {
                height: 100%;
                border: none;
                border-radius: 16px;
                transition: transform 0.2s, box-shadow 0.2s;
                border: 1px solid #eee;
            }

            .course-card:hover {
                transform: translateY(-4px);
                box-shadow: 0 12px 24px rgba(0,0,0,0.08);
            }

            .card-content {
                padding: 16px;
                display: flex;
                flex-direction: column;
                height: 100%;
            }

            .card-header-row {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 8px;
            }

            .course-code {
                font-size: 12px;
                font-weight: 600;
                color: #409eff;
                background: #ecf5ff;
                padding: 2px 6px;
                border-radius: 4px;
            }

            .course-title {
                font-size: 16px;
                font-weight: 700;
                color: #2c3e50;
                margin: 0 0 6px 0;
                line-height: 1.4;
                display: -webkit-box;
                -webkit-line-clamp: 2;
                -webkit-box-orient: vertical;
                overflow: hidden;
            }

            .course-desc {
                font-size: 13px;
                color: #888;
                margin: 0 0 12px 0;
                line-height: 1.5;
                height: 39px; /* 2 lines */
                display: -webkit-box;
                -webkit-line-clamp: 2;
                -webkit-box-orient: vertical;
                overflow: hidden;
            }

            .meta-info {
                margin-bottom: 12px;
            }

            .meta-item {
                display: flex;
                align-items: center;
                gap: 6px;
                font-size: 12px;
                color: #606266;
                margin-bottom: 4px;
            }

            .meta-item .el-icon {
                color: #909399;
            }

            .progress-section {
                margin-top: auto;
                margin-bottom: 12px;
            }

            .progress-labels {
                display: flex;
                justify-content: space-between;
                font-size: 12px;
                margin-bottom: 4px;
                font-weight: 500;
            }

            .text-primary { color: #409eff; }
            .text-danger { color: #f56c6c; }
            .progress-numbers { color: #909399; }

            .progress-bar-bg {
                height: 4px;
                background: #f0f2f5;
                border-radius: 2px;
                overflow: hidden;
            }

            .progress-bar-fill {
                height: 100%;
                background: #409eff;
                border-radius: 2px;
                transition: width 0.3s ease;
            }

            .progress-bar-fill.full {
                background: #f56c6c;
            }

            .action-btn {
                width: 100%;
                height: 32px;
                font-weight: 600;
                border-radius: 6px;
                font-size: 13px;
            }
            
            .action-btn.enroll {
                background: #409eff;
                border: none;
            }
            
            .action-btn.enroll:hover {
                background: #66b1ff;
            }
        </component>
    </div>
    `,
    setup() {
        const courses = ref([]);
        const loading = ref(false);
        const studentId = ref('');
        
        // 筛选状态
        const searchQuery = ref('');
        const selectedSemester = ref('2025-2026-1'); // Default to current semester
        const hideEnrolled = ref(false);

        // 获取用户信息和课程
        const initData = async () => {
            const userStr = localStorage.getItem('user');
            if (userStr) {
                const user = JSON.parse(userStr);
                try {
                    const info = await getStudentInfo(user.userId);
                    if (info) {
                        studentId.value = info.studentId;
                        fetchCourses();
                    } else {
                        ElMessage.warning('请先完善个人信息');
                    }
                } catch (e) {
                    console.error(e);
                }
            }
        };

        const fetchCourses = async () => {
            if (!studentId.value) return;
            loading.value = true;
            try {
                // Fetch all courses (large pageSize) to allow frontend filtering
                const res = await getSelectableCourses({
                    studentId: studentId.value,
                    hideEnrolled: false,
                    page: 1,
                    pageSize: 1000 
                });
                
                if (res && res.records) {
                    courses.value = res.records.map(c => ({
                        ...c,
                        remaining: (c.capacity || 0) - (c.enrolledCount || 0)
                    }));
                }
            } catch (error) {
                console.error(error);
                ElMessage.error('网络错误');
            } finally {
                loading.value = false;
            }
        };

        // 计算属性：前端过滤
        const filteredCourses = computed(() => {
            return courses.value.filter(course => {
                // 1. 学期筛选
                const matchSemester = !selectedSemester.value || course.semester === selectedSemester.value;

                // 2. 隐藏已选
                const matchEnrolled = hideEnrolled.value ? !course.isEnrolled : true;

                // 3. 搜索 (课程名、教师名、ID)
                const query = searchQuery.value.toLowerCase();
                const matchSearch = !query || 
                    (course.courseName && course.courseName.toLowerCase().includes(query)) ||
                    (course.teacherName && course.teacherName.toLowerCase().includes(query)) ||
                    (course.courseId && course.courseId.toString().toLowerCase().includes(query));

                return matchSemester && matchEnrolled && matchSearch;
            });
        });

        const handleEnroll = (course) => {
            ElMessageBox.confirm(
                `您确定要选修 "${course.courseName}" 吗?`,
                '确认选课',
                {
                    confirmButtonText: '确认',
                    cancelButtonText: '取消',
                    type: 'info',
                }
            ).then(async () => {
                try {
                    await enrollCourse({
                        studentId: studentId.value,
                        classId: course.classId
                    });
                    ElMessage.success('选课成功！');
                    fetchCourses();
                } catch (e) {
                    console.error(e);
                    const message = e?.response?.data?.msg || '选课失败';
                    ElMessage.error(message);
                }
            }).catch(() => {});
        };

        onMounted(() => {
            initData();
        });

        return {
            courses,
            loading,
            searchQuery,
            selectedSemester,
            hideEnrolled,
            filteredCourses,
            handleEnroll,
            Search // Icon
        };
    }
};

