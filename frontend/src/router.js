import { createRouter, createWebHashHistory } from 'vue-router';
import { ElMessage } from 'element-plus';

import Login from './views/Login.js';
import Register from './views/Register.js';
import Layout from './views/Layout.js';

// Student Views
import StudentHome from './views/student/Home.js';
import StudentInfo from './views/student/Info.js';
import SelectCourse from './views/student/SelectCourse.js';
import MyCourses from './views/student/MyCourses.js';
import MyScores from './views/student/MyScores.js';

// Teacher Views
import TeacherHome from './views/teacher/Home.js';
import TeacherInfo from './views/teacher/Info.js';
import TeacherCourses from './views/teacher/MyCourses.js';
import ClassStudents from './views/teacher/ClassStudents.js';
import ScoreOverview from './views/teacher/ScoreOverview.js';
import TeacherNotificationManagement from './views/teacher/NotificationManagement.js';

// Admin Views
import AdminHome from './views/admin/Home.js';
import UserManagement from './views/admin/UserManagement.js';
import StudentManagement from './views/admin/StudentManagement.js';
import TeacherManagement from './views/admin/TeacherManagement.js';
import CourseManagement from './views/admin/CourseManagement.js';
import CourseClassManagement from './views/admin/CourseClassManagement.js';
import EnrollmentManagement from './views/admin/EnrollmentManagement.js';
import LogSyncManagement from './views/admin/LogSyncManagement.js';
import NotificationManagement from './views/admin/NotificationManagement.js';

const routes = [
    {
        path: '/login',
        component: Login
    },
    {
        path: '/register',
        component: Register
    },
    {
        path: '/',
        component: Layout,
        redirect: '/login',
        children: [
            // Student Routes
            {
                path: 'student/home',
                component: StudentHome,
                meta: { role: 'student', title: '首页' }
            },
            {
                path: 'student/info',
                component: StudentInfo,
                meta: { role: 'student', title: '个人信息' }
            },
            {
                path: 'student/select-course',
                component: SelectCourse,
                meta: { role: 'student', title: '选课中心' }
            },
            {
                path: 'student/my-courses',
                component: MyCourses,
                meta: { role: 'student', title: '我的课表' }
            },
            {
                path: 'student/my-scores',
                component: MyScores,
                meta: { role: 'student', title: '成绩查询' }
            },
            // Teacher Routes
            {
                path: 'teacher/home',
                component: TeacherHome,
                meta: { role: 'teacher', title: '首页' }
            },
            {
                path: 'teacher/info',
                component: TeacherInfo,
                meta: { role: 'teacher', title: '个人信息' }
            },
            {
                path: 'teacher/my-courses',
                component: TeacherCourses,
                meta: { role: 'teacher', title: '课程管理' }
            },
            {
                path: 'teacher/score-overview',
                component: ScoreOverview,
                meta: { role: 'teacher', title: '成绩管理' }
            },
            {
                path: 'teacher/class/:classId/students',
                component: ClassStudents,
                meta: { role: 'teacher', title: '学生管理' }
            },
            {
                path: 'teacher/notifications',
                component: TeacherNotificationManagement,
                meta: { role: 'teacher', title: '通知管理' }
            },
            // Admin Routes
            {
                path: 'admin/home',
                component: AdminHome,
                meta: { role: 'admin', title: '首页' }
            },
            {
                path: 'admin/users',
                component: UserManagement,
                meta: { role: 'admin', title: '用户管理' }
            },
            {
                path: 'admin/students',
                component: StudentManagement,
                meta: { role: 'admin', title: '学生管理' }
            },
            {
                path: 'admin/teachers',
                component: TeacherManagement,
                meta: { role: 'admin', title: '教师管理' }
            },
            {
                path: 'admin/courses',
                component: CourseManagement,
                meta: { role: 'admin', title: '课程管理' }
            },
            {
                path: 'admin/course-classes',
                component: CourseClassManagement,
                meta: { role: 'admin', title: '课程班级管理' }
            },
            {
                path: 'admin/enrollments',
                component: EnrollmentManagement,
                meta: { role: 'admin', title: '选课管理' }
            },
            {
                path: 'admin/notifications',
                component: NotificationManagement,
                meta: { role: 'admin', title: '通知管理' }
            },
            {
                path: 'admin/logs',
                component: LogSyncManagement,
                meta: { role: 'admin', title: '日志冲突管理' }
            }
        ]
    }
];

const router = createRouter({
    history: createWebHashHistory(),
    routes
});

router.beforeEach((to, from, next) => {
    const userStr = localStorage.getItem('user');
    if (to.path === '/login' || to.path === '/register') {
        next();
    } else {
        if (!userStr) {
            next('/login');
        } else {
            const user = JSON.parse(userStr);
            if (to.meta.role && to.meta.role !== user.role) {
                ElMessage.error('无权访问');
                next('/login');
            } else {
                next();
            }
        }
    }
});

export default router;
