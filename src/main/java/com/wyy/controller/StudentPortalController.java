package com.wyy.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.common.R;
import com.wyy.entity.*;
import com.wyy.service.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 学生端控制器
 */
@Slf4j
@RestController
@RequestMapping("/studentPortal")
public class StudentPortalController {

    @Autowired
    private StudentInfoService studentInfoService;

    @Autowired
    private CourseClassService courseClassService;

    @Autowired
    private CourseService courseService;

    @Autowired
    private EnrollmentService enrollmentService;

    @Autowired
    private ScoreService scoreService;

    @Autowired
    private TeacherInfoService teacherInfoService;

    @Autowired
    private DepartmentService departmentService;

    /**
     * 根据userId获取学生信息
     */
    @GetMapping("/info/{userId}")
    public R<StudentInfo> getStudentInfoByUserId(@PathVariable String userId) {
        log.info("根据userId查询学生信息：{}", userId);
        LambdaQueryWrapper<StudentInfo> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(StudentInfo::getUserId, userId);
        StudentInfo studentInfo = studentInfoService.getOne(queryWrapper);
        return R.success(studentInfo);
    }

    /**
     * 更新学生信息
     */
    @PutMapping("/info")
    public R<String> updateStudentInfo(@RequestBody StudentInfo studentInfo) {
        log.info("更新学生信息：{}", studentInfo);
        studentInfoService.updateById(studentInfo);
        return R.success("更新成功");
    }

    /**
     * 查询可选课程（状态为selectable的课程班级）
     */
    @GetMapping("/courses/selectable")
    public R<Page<Map<String, Object>>> getSelectableCourses(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            String semester) {
        log.info("查询可选课程，page={}, pageSize={}, semester={}", page, pageSize, semester);

        Page<CourseClass> pageInfo = new Page<>(page, pageSize);
        LambdaQueryWrapper<CourseClass> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(CourseClass::getStatus, "selectable");
        if (semester != null && !semester.isEmpty()) {
            queryWrapper.eq(CourseClass::getSemester, semester);
        }
        queryWrapper.orderByDesc(CourseClass::getClassId);

        courseClassService.page(pageInfo, queryWrapper);

        // 关联查询课程和教师信息
        List<Map<String, Object>> resultList = pageInfo.getRecords().stream().map(courseClass -> {
            Map<String, Object> map = new HashMap<>();
            map.put("classId", courseClass.getClassId());
            map.put("courseId", courseClass.getCourseId());
            map.put("teacherId", courseClass.getTeacherId());
            map.put("semester", courseClass.getSemester());
            map.put("capacity", courseClass.getCapacity());
            map.put("status", courseClass.getStatus());

            // 查询课程信息
            Course course = courseService.getById(courseClass.getCourseId());
            if (course != null) {
                map.put("courseName", course.getCourseName());
                map.put("credits", course.getCredits());
                map.put("description", course.getDescription());
            }

            // 查询教师信息
            TeacherInfo teacher = teacherInfoService.getById(courseClass.getTeacherId());
            if (teacher != null) {
                map.put("teacherName", teacher.getName());
            }

            return map;
        }).collect(Collectors.toList());

        Page<Map<String, Object>> resultPage = new Page<>(pageInfo.getCurrent(), pageInfo.getSize(), pageInfo.getTotal());
        resultPage.setRecords(resultList);

        return R.success(resultPage);
    }

    /**
     * 学生选课
     */
    @PostMapping("/enroll")
    public R<String> enroll(@RequestBody Map<String, String> params) {
        String studentId = params.get("studentId");
        String classId = params.get("classId");
        log.info("学生选课，studentId={}, classId={}", studentId, classId);

        // 检查是否已选过该课程
        LambdaQueryWrapper<Enrollment> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(Enrollment::getStudentId, studentId);
        queryWrapper.eq(Enrollment::getClassId, classId);
        Enrollment existing = enrollmentService.getOne(queryWrapper);
        if (existing != null) {
            return R.error("您已经选过该课程");
        }

        // 检查课程容量
        CourseClass courseClass = courseClassService.getById(classId);
        if (courseClass == null) {
            return R.error("课程不存在");
        }
        if (!"selectable".equals(courseClass.getStatus())) {
            return R.error("该课程当前不可选");
        }

        // 查询已选人数
        LambdaQueryWrapper<Enrollment> countWrapper = new LambdaQueryWrapper<>();
        countWrapper.eq(Enrollment::getClassId, classId);
        long enrolledCount = enrollmentService.count(countWrapper);
        if (enrolledCount >= courseClass.getCapacity()) {
            return R.error("课程已满，无法选课");
        }

        // 创建选课记录
        Enrollment enrollment = new Enrollment();
        enrollment.setStudentId(studentId);
        enrollment.setClassId(classId);
        enrollmentService.save(enrollment);

        return R.success("选课成功");
    }

    /**
     * 查询我的选课列表
     */
    @GetMapping("/myCourses")
    public R<Page<Map<String, Object>>> getMyCourses(
            @RequestParam String studentId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        log.info("查询我的选课，studentId={}, page={}, pageSize={}", studentId, page, pageSize);

        Page<Enrollment> pageInfo = new Page<>(page, pageSize);
        LambdaQueryWrapper<Enrollment> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(Enrollment::getStudentId, studentId);
        queryWrapper.orderByDesc(Enrollment::getSelectTime);

        enrollmentService.page(pageInfo, queryWrapper);

        // 关联查询课程和教师信息
        List<Map<String, Object>> resultList = pageInfo.getRecords().stream().map(enrollment -> {
            Map<String, Object> map = new HashMap<>();
            map.put("enrollmentId", enrollment.getEnrollmentId());
            map.put("classId", enrollment.getClassId());
            map.put("selectTime", enrollment.getSelectTime());

            // 查询课程班级信息
            CourseClass courseClass = courseClassService.getById(enrollment.getClassId());
            if (courseClass != null) {
                map.put("semester", courseClass.getSemester());
                map.put("status", courseClass.getStatus());

                // 查询课程信息
                Course course = courseService.getById(courseClass.getCourseId());
                if (course != null) {
                    map.put("courseName", course.getCourseName());
                    map.put("credits", course.getCredits());
                }

                // 查询教师信息
                TeacherInfo teacher = teacherInfoService.getById(courseClass.getTeacherId());
                if (teacher != null) {
                    map.put("teacherName", teacher.getName());
                }
            }

            return map;
        }).collect(Collectors.toList());

        Page<Map<String, Object>> resultPage = new Page<>(pageInfo.getCurrent(), pageInfo.getSize(), pageInfo.getTotal());
        resultPage.setRecords(resultList);

        return R.success(resultPage);
    }

    /**
     * 退选课程
     */
    @DeleteMapping("/enroll/{enrollmentId}")
    public R<String> cancelEnrollment(@PathVariable String enrollmentId) {
        log.info("退选课程，enrollmentId={}", enrollmentId);
        enrollmentService.removeById(enrollmentId);
        return R.success("退选成功");
    }

    /**
     * 查询我的成绩
     */
    @GetMapping("/myScores")
    public R<Page<Map<String, Object>>> getMyScores(
            @RequestParam String studentId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        log.info("查询我的成绩，studentId={}, page={}, pageSize={}", studentId, page, pageSize);

        // 先查询该学生的所有选课
        LambdaQueryWrapper<Enrollment> enrollmentWrapper = new LambdaQueryWrapper<>();
        enrollmentWrapper.eq(Enrollment::getStudentId, studentId);
        List<Enrollment> enrollments = enrollmentService.list(enrollmentWrapper);
        List<String> enrollmentIds = enrollments.stream()
                .map(Enrollment::getEnrollmentId)
                .collect(Collectors.toList());

        if (enrollmentIds.isEmpty()) {
            Page<Map<String, Object>> emptyPage = new Page<>(page, pageSize, 0);
            return R.success(emptyPage);
        }

        // 查询成绩
        Page<Score> pageInfo = new Page<>(page, pageSize);
        LambdaQueryWrapper<Score> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.in(Score::getEnrollmentId, enrollmentIds);
        queryWrapper.orderByDesc(Score::getSubmitTime);

        scoreService.page(pageInfo, queryWrapper);

        // 关联查询课程信息
        List<Map<String, Object>> resultList = pageInfo.getRecords().stream().map(score -> {
            Map<String, Object> map = new HashMap<>();
            map.put("scoreId", score.getScoreId());
            map.put("enrollmentId", score.getEnrollmentId());
            map.put("usualScore", score.getUsualScore());
            map.put("finalScore", score.getFinalScore());
            map.put("totalScore", score.getTotalScore());
            map.put("submitTime", score.getSubmitTime());

            // 查询选课信息
            Enrollment enrollment = enrollments.stream()
                    .filter(e -> e.getEnrollmentId().equals(score.getEnrollmentId()))
                    .findFirst()
                    .orElse(null);

            if (enrollment != null) {
                // 查询课程班级信息
                CourseClass courseClass = courseClassService.getById(enrollment.getClassId());
                if (courseClass != null) {
                    map.put("semester", courseClass.getSemester());

                    // 查询课程信息
                    Course course = courseService.getById(courseClass.getCourseId());
                    if (course != null) {
                        map.put("courseName", course.getCourseName());
                        map.put("credits", course.getCredits());
                    }

                    // 查询教师信息
                    TeacherInfo teacher = teacherInfoService.getById(courseClass.getTeacherId());
                    if (teacher != null) {
                        map.put("teacherName", teacher.getName());
                    }
                }
            }

            return map;
        }).collect(Collectors.toList());

        Page<Map<String, Object>> resultPage = new Page<>(pageInfo.getCurrent(), pageInfo.getSize(), pageInfo.getTotal());
        resultPage.setRecords(resultList);

        return R.success(resultPage);
    }

    /**
     * 获取所有学院列表（用于下拉选择）
     */
    @GetMapping("/departments")
    public R<List<Department>> getDepartments() {
        List<Department> list = departmentService.list();
        return R.success(list);
    }
}

