import request from './request.js';

export const login = (data) => {
    return request({
        url: '/auth/login',
        method: 'post',
        data
    });
};

export const register = (data) => {
    return request({
        url: '/auth/register',
        method: 'post',
        data
    });
};

// Student APIs
export const getStudentInfo = (userId) => {
    return request({
        url: `/studentPortal/info/${userId}`,
        method: 'get'
    });
};

export const updateStudentInfo = (data) => {
    return request({
        url: '/studentPortal/info',
        method: 'put',
        data
    });
};

export const getSelectableCourses = (params) => {
    return request({
        url: '/studentPortal/courses/selectable',
        method: 'get',
        params
    });
};

export const enrollCourse = (data) => {
    return request({
        url: '/studentPortal/enroll',
        method: 'post',
        data
    });
};

export const getMyCourses = (params) => {
    return request({
        url: '/studentPortal/myCourses',
        method: 'get',
        params
    });
};

export const cancelEnrollment = (enrollmentId) => {
    return request({
        url: `/studentPortal/enroll/${enrollmentId}`,
        method: 'delete'
    });
};

export const getMyScores = (params) => {
    return request({
        url: '/studentPortal/myScores',
        method: 'get',
        params
    });
};

export const getDepartments = () => {
    return request({
        url: '/studentPortal/departments',
        method: 'get'
    });
};

// Teacher APIs
export const getTeacherInfo = (userId) => {
    return request({
        url: `/teacherPortal/info/${userId}`,
        method: 'get'
    });
};

export const updateTeacherInfo = (data) => {
    return request({
        url: '/teacherPortal/info',
        method: 'put',
        data
    });
};

export const getTeacherCourses = (params) => {
    return request({
        url: '/teacherPortal/myCourses',
        method: 'get',
        params
    });
};

export const getClassStudents = (classId, params) => {
    return request({
        url: `/teacherPortal/classStudents/${classId}`,
        method: 'get',
        params
    });
};

export const submitScore = (data) => {
    return request({
        url: '/teacherPortal/score',
        method: 'post',
        data
    });
};

export const removeStudentFromClass = (enrollmentId) => {
    return request({
        url: `/teacherPortal/enrollment/${enrollmentId}`,
        method: 'delete'
    });
};

export const createTeacherCourse = (data) => {
    return request({
        url: '/teacherPortal/course',
        method: 'post',
        data
    });
};

export const createCourseClass = (data) => {
    return request({
        url: '/teacherPortal/courseClass',
        method: 'post',
        data
    });
};

export const updateCourseClass = (data) => {
    return request({
        url: '/teacherPortal/courseClass',
        method: 'put',
        data
    });
};

export const deleteCourseClass = (classId) => {
    return request({
        url: `/teacherPortal/courseClass/${classId}`,
        method: 'delete'
    });
};

export const getAvailableCourses = () => {
    return request({
        url: '/teacherPortal/availableCourses',
        method: 'get'
    });
};

export const getClassScoreStats = (classId) => {
    return request({
        url: `/teacherPortal/classScoreStats/${classId}`,
        method: 'get'
    });
};

// Admin APIs
export const getUserPage = (params) => {
    return request({
        url: '/user/page',
        method: 'get',
        params
    });
};

export const getUsers = (params) => {
    return request({
        url: '/user',
        method: 'get',
        params
    });
};

export const addUser = (data) => {
    return request({
        url: '/user',
        method: 'post',
        data
    });
};

export const updateUser = (data) => {
    return request({
        url: '/user',
        method: 'put',
        data
    });
};

export const deleteUser = (ids) => {
    return request({
        url: `/user/${ids}`,
        method: 'delete'
    });
};

// Admin - Course
export const getCoursePage = (params) => {
    return request({
        url: '/course/page',
        method: 'get',
        params
    });
};

export const updateCourse = (data) => {
    return request({
        url: '/course',
        method: 'put',
        data
    });
};

export const deleteCourse = (courseId) => {
    return request({
        url: `/course/${courseId}`,
        method: 'delete'
    });
};

// Admin - CourseClass
export const getCourseClassPage = (params) => {
    return request({
        url: '/courseClass/page',
        method: 'get',
        params
    });
};

export const addCourseClass = (data) => {
    return request({
        url: '/courseClass',
        method: 'post',
        data
    });
};

export const updateCourseClassAdmin = (data) => {
    return request({
        url: '/courseClass',
        method: 'put',
        data
    });
};

export const deleteCourseClassAdmin = (classId) => {
    return request({
        url: `/courseClass/${classId}`,
        method: 'delete'
    });
};

// Admin - Enrollment
export const getEnrollmentPage = (params) => {
    return request({
        url: '/enrollment/page',
        method: 'get',
        params
    });
};

export const deleteEnrollment = (id) => {
    return request({
        url: `/enrollment/${id}`,
        method: 'delete'
    });
};

// Admin - LogSync
export const getLogSyncPage = (params) => {
    return request({
        url: '/logSync/page',
        method: 'get',
        params
    });
};

export const deleteLogSync = (id) => {
    return request({
        url: `/logSync/${id}`,
        method: 'delete'
    });
};

export const retryLogSync = (id) => {
    return request({
        url: `/logSync/retry/${id}`,
        method: 'post'
    });
};

export const getAutoSyncConfig = () => {
    return request({
        url: '/autoSync/config',
        method: 'get'
    });
};

export const updateAutoSyncConfig = (params) => {
    return request({
        url: '/autoSync/config',
        method: 'post',
        params
    });
};

// Notifications
export const getMyNotifications = (params) => {
    return request({
        url: '/notification/my',
        method: 'get',
        params
    });
};

export const sendAdminNotification = (data) => {
    return request({
        url: '/notification/admin',
        method: 'post',
        data
    });
};

export const sendTeacherNotification = (data) => {
    return request({
        url: '/notification/teacher/class',
        method: 'post',
        data
    });
};

// Admin - Student Management
export const getStudentPage = (params) => {
    return request({
        url: '/api/student/page',
        method: 'get',
        params
    });
};

export const addStudent = (data) => {
    return request({
        url: '/api/student',
        method: 'post',
        data
    });
};

export const updateStudent = (data) => {
    return request({
        url: '/api/student',
        method: 'put',
        data
    });
};

export const deleteStudent = (id) => {
    return request({
        url: `/api/student/${id}`,
        method: 'delete'
    });
};

// Admin - Teacher Management
export const getTeacherPage = (params) => {
    return request({
        url: '/api/teacher/page',
        method: 'get',
        params
    });
};

export const addTeacher = (data) => {
    return request({
        url: '/api/teacher',
        method: 'post',
        data
    });
};

export const updateTeacher = (data) => {
    return request({
        url: '/api/teacher',
        method: 'put',
        data
    });
};

export const deleteTeacher = (id) => {
    return request({
        url: `/api/teacher/${id}`,
        method: 'delete'
    });
};
