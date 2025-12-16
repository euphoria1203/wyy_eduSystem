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

// Admin Views
import AdminHome from './views/admin/Home.js';
import UserManagement from './views/admin/UserManagement.js';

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
                path: 'teacher/class/:classId/students',
                component: ClassStudents,
                meta: { role: 'teacher', title: '学生管理' }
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
            }
        ]
    }
];

const router = VueRouter.createRouter({
    history: VueRouter.createWebHashHistory(),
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
                ElementPlus.ElMessage.error('无权访问');
                next('/login');
            } else {
                next();
            }
        }
    }
});

export default router;
