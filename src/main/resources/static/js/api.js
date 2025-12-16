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

export const getAvailableCourses = () => {
    return request({
        url: '/teacherPortal/availableCourses',
        method: 'get'
    });
};

// Admin APIs (User Management)
export const getUserPage = (params) => {
    return request({
        url: '/user/page',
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

export const deleteUser = (id) => {
    return request({
        url: `/user/${id}`,
        method: 'delete'
    });
};
