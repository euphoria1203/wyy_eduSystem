import Login from './views/Login.js';
import Register from './views/Register.js';
import Layout from './views/Layout.js';
import StudentInfo from './views/student/StudentInfo.js';
import StudentCourses from './views/student/MyCourses.js';
import StudentScores from './views/student/MyScores.js';
import SelectCourse from './views/student/SelectCourse.js';
import TeacherInfo from './views/teacher/TeacherInfo.js';
import CourseManage from './views/teacher/CourseManage.js';
import GradeManage from './views/teacher/GradeManage.js';

const routes = [
    { path: '/', redirect: '/login' },
    { path: '/login', component: Login },
    { path: '/register', component: Register },
    {
        path: '/student',
        component: Layout,
        children: [
            { path: '', component: StudentInfo },
            { path: 'courses', component: StudentCourses },
            { path: 'scores', component: StudentScores },
            { path: 'select-course', component: SelectCourse }
        ]
    },
    {
        path: '/teacher',
        component: Layout,
        children: [
            { path: '', component: TeacherInfo },
            { path: 'courses', component: CourseManage },
            { path: 'grades', component: GradeManage }
        ]
    },
    {
        path: '/admin',
        component: Layout,
        children: [
            { path: '', component: { template: '<div><h2>管理员功能开发中...</h2></div>' } }
        ]
    }
];

const router = VueRouter.createRouter({
    history: VueRouter.createWebHashHistory(),
    routes
});

router.beforeEach((to, from, next) => {
    const publicPages = ['/login', '/register'];
    const authRequired = !publicPages.includes(to.path);
    const userStr = localStorage.getItem('user');

    if (authRequired && !userStr) {
        return next('/login');
    }
    
    // Simple role check
    if (userStr) {
        const user = JSON.parse(userStr);
        if (to.path.startsWith('/student') && user.role !== 'student') {
            return next('/' + user.role);
        }
        if (to.path.startsWith('/teacher') && user.role !== 'teacher') {
            return next('/' + user.role);
        }
        if (to.path.startsWith('/admin') && user.role !== 'admin') {
            return next('/' + user.role);
        }
    }

    next();
});

export default router;
