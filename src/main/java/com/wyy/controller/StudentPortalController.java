package com.wyy.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.common.R;
import com.wyy.entity.*;
import com.wyy.service.*;
import com.wyy.utils.TimeUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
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

    @Autowired
    private DataSyncService dataSyncService;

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
    @Transactional
    public R<String> updateStudentInfo(@RequestBody StudentInfo studentInfo) {
        log.info("更新学生信息：{}", studentInfo);
        
        // 如果没有studentId，则根据userId查询
        if (studentInfo.getStudentId() == null || studentInfo.getStudentId().isEmpty()) {
            LambdaQueryWrapper<StudentInfo> queryWrapper = new LambdaQueryWrapper<>();
            queryWrapper.eq(StudentInfo::getUserId, studentInfo.getUserId());
            StudentInfo existing = studentInfoService.getOne(queryWrapper);
            if (existing != null) {
                studentInfo.setStudentId(existing.getStudentId());
            } else {
                // 如果找不到，则新增
                studentInfoService.save(studentInfo);
                return R.success("新增成功");
            }
        }
        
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
            String semester,
            @RequestParam(required = false) Boolean hideEnrolled,
            @RequestParam(required = false) String studentId) {
        log.info("查询可选课程，page={}, pageSize={}, semester={}, hideEnrolled={}, studentId={}", page, pageSize, semester, hideEnrolled, studentId);

        Page<CourseClass> pageInfo = new Page<>(page, pageSize);
        LambdaQueryWrapper<CourseClass> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(CourseClass::getStatus, "selectable");
        if (semester != null && !semester.isEmpty()) {
            queryWrapper.eq(CourseClass::getSemester, semester);
        }

        // 获取已选课程ID列表
        List<String> enrolledClassIds = null;
        if (studentId != null && !studentId.isEmpty()) {
            LambdaQueryWrapper<Enrollment> enrollmentWrapper = new LambdaQueryWrapper<>();
            enrollmentWrapper.eq(Enrollment::getStudentId, studentId);
            List<Enrollment> studentEnrollments = enrollmentService.list(enrollmentWrapper);
            enrolledClassIds = studentEnrollments.stream()
                    .map(Enrollment::getClassId)
                    .collect(Collectors.toList());
        }

        // 如果需要隐藏已选课程
        if (Boolean.TRUE.equals(hideEnrolled) && enrolledClassIds != null && !enrolledClassIds.isEmpty()) {
            queryWrapper.notIn(CourseClass::getClassId, enrolledClassIds);
        }

        queryWrapper.orderByDesc(CourseClass::getClassId);

        courseClassService.page(pageInfo, queryWrapper);

        Set<String> finalEnrolledClassIds = enrolledClassIds != null ?
                enrolledClassIds.stream().collect(Collectors.toSet()) : Collections.emptySet();

        // 统计每个课程班级的已选人数
        Map<String, Long> enrollmentCountMap = new HashMap<>();
        List<CourseClass> classRecords = pageInfo.getRecords();
        if (!classRecords.isEmpty()) {
            List<String> classIds = classRecords.stream()
                    .map(CourseClass::getClassId)
                    .collect(Collectors.toList());
            LambdaQueryWrapper<Enrollment> countWrapper = new LambdaQueryWrapper<>();
            countWrapper.in(Enrollment::getClassId, classIds);
            List<Enrollment> enrollmentList = enrollmentService.list(countWrapper);
            enrollmentCountMap = enrollmentList.stream()
                    .collect(Collectors.groupingBy(Enrollment::getClassId, Collectors.counting()));
        }
        final Map<String, Long> finalEnrollmentCountMap = enrollmentCountMap;

        // 关联查询课程和教师信息
        List<Map<String, Object>> resultList = pageInfo.getRecords().stream().map(courseClass -> {
            Map<String, Object> map = new HashMap<>();
            map.put("classId", courseClass.getClassId());
            map.put("courseId", courseClass.getCourseId());
            map.put("teacherId", courseClass.getTeacherId());
            map.put("semester", courseClass.getSemester());
            map.put("capacity", courseClass.getCapacity());
            map.put("status", courseClass.getStatus());
            map.put("scheduleTime", courseClass.getScheduleTime());
            map.put("location", courseClass.getLocation());

            // 设置是否已选
            map.put("isEnrolled", finalEnrolledClassIds.contains(courseClass.getClassId()));

            long enrolledCount = finalEnrollmentCountMap.getOrDefault(courseClass.getClassId(), 0L);
            map.put("enrolledCount", enrolledCount);
            int capacity = courseClass.getCapacity() == null ? 0 : courseClass.getCapacity();
            int remainingSeats = capacity - (int) enrolledCount;
            if (remainingSeats < 0) {
                remainingSeats = 0;
            }
            map.put("remainingSeats", remainingSeats);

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
    @Transactional(rollbackFor = Exception.class)
    public R<String> enroll(@RequestBody Map<String, String> params) {
        String studentId = params.get("studentId");
        String classId = params.get("classId");
        log.info("学生选课，studentId={}, classId={}", studentId, classId);

        // 加行级锁获取课程班级信息
        CourseClass courseClass = courseClassService.lambdaQuery()
                .eq(CourseClass::getClassId, classId)
                .last("for update")
                .one();
        if (courseClass == null) {
            return R.error("课程不存在");
        }
        if (!"selectable".equals(courseClass.getStatus())) {
            return R.error("该课程当前不可选");
        }

        // 检查是否已选过该课程
        LambdaQueryWrapper<Enrollment> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(Enrollment::getStudentId, studentId);
        queryWrapper.eq(Enrollment::getClassId, classId);
        Enrollment existing = enrollmentService.getOne(queryWrapper);
        if (existing != null) {
            return R.error("您已经选过该课程");
        }

        // 检查时间冲突
        // 1. 获取该学生已选的所有课程ID
        LambdaQueryWrapper<Enrollment> allEnrollmentWrapper = new LambdaQueryWrapper<>();
        allEnrollmentWrapper.eq(Enrollment::getStudentId, studentId);
        List<Enrollment> allEnrollments = enrollmentService.list(allEnrollmentWrapper);
        
        if (!allEnrollments.isEmpty()) {
            List<String> enrolledClassIds = allEnrollments.stream()
                    .map(Enrollment::getClassId)
                    .collect(Collectors.toList());
            
            // 2. 查询这些课程中，同属一个学期的课程
            LambdaQueryWrapper<CourseClass> classQueryWrapper = new LambdaQueryWrapper<>();
            classQueryWrapper.in(CourseClass::getClassId, enrolledClassIds);
            classQueryWrapper.eq(CourseClass::getSemester, courseClass.getSemester());
            List<CourseClass> sameSemesterClasses = courseClassService.list(classQueryWrapper);
            
            // 3. 检查时间冲突
            for (CourseClass existingClass : sameSemesterClasses) {
                if (TimeUtil.hasConflict(courseClass.getScheduleTime(), existingClass.getScheduleTime())) {
                    // 获取冲突课程名称以便提示
                    Course conflictCourse = courseService.getById(existingClass.getCourseId());
                    String conflictName = conflictCourse != null ? conflictCourse.getCourseName() : "未知课程";
                    return R.error("选课失败：与已选课程【" + conflictName + "】时间冲突");
                }
            }
        }

        // 查询已选人数
        long enrolledCount = enrollmentService.lambdaQuery()
                .eq(Enrollment::getClassId, classId)
                .count();
        if (enrolledCount >= courseClass.getCapacity()) {
            return R.error("课程已满，无法选课");
        }

        // 创建选课记录
        Enrollment enrollment = new Enrollment();
        enrollment.setStudentId(studentId);
        enrollment.setClassId(classId);
        enrollment.setSelectTime(LocalDateTime.now());
        enrollmentService.save(enrollment);

        // 同步到其他数据库
        try {
            Map<String, Object> syncData = new HashMap<>();
            syncData.put("enrollment_id", enrollment.getEnrollmentId());
            syncData.put("student_id", enrollment.getStudentId());
            syncData.put("class_id", enrollment.getClassId());
            syncData.put("select_time", enrollment.getSelectTime());
            
            dataSyncService.syncToAllDatabases(
                "enrollments", 
                "INSERT", 
                enrollment.getEnrollmentId(), 
                syncData
            );
            log.info("已触发选课记录同步: enrollmentId={}", enrollment.getEnrollmentId());
        } catch (Exception e) {
            log.error("同步选课记录失败，但不影响主库操作: {}", e.getMessage());
        }

        return R.success("选课成功");
    }

    /**
     * 查询我的选课列表
     */
    @GetMapping("/myCourses")
    public R<Page<Map<String, Object>>> getMyCourses(
            @RequestParam String studentId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String semester) {
        log.info("查询我的选课，studentId={}, page={}, pageSize={}, semester={}", studentId, page, pageSize, semester);

        Page<Enrollment> pageInfo = new Page<>(page, pageSize);
        LambdaQueryWrapper<Enrollment> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(Enrollment::getStudentId, studentId);
        
        // 如果指定了学期，需要先过滤出该学期的课程ID
        if (semester != null && !semester.isEmpty()) {
            // 1. 找出该学期的所有课程班级ID
            LambdaQueryWrapper<CourseClass> classWrapper = new LambdaQueryWrapper<>();
            classWrapper.eq(CourseClass::getSemester, semester);
            classWrapper.select(CourseClass::getClassId); // 只查询ID优化性能
            List<Object> classIds = courseClassService.listObjs(classWrapper);
            
            if (classIds.isEmpty()) {
                return R.success(new Page<>(page, pageSize));
            }
            
            queryWrapper.in(Enrollment::getClassId, classIds);
        }
        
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
                map.put("scheduleTime", courseClass.getScheduleTime());
                map.put("location", courseClass.getLocation());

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
        
        // 获取选课信息用于同步
        Enrollment enrollment = enrollmentService.getById(enrollmentId);
        
        enrollmentService.removeById(enrollmentId);
        
        // 同步到其他数据库
        if (enrollment != null) {
            try {
                Map<String, Object> syncData = new HashMap<>();
                syncData.put("enrollment_id", enrollmentId);
                
                dataSyncService.syncToAllDatabases(
                    "enrollments", 
                    "DELETE", 
                    enrollmentId, 
                    syncData
                );
                log.info("已触发退课记录同步: enrollmentId={}", enrollmentId);
            } catch (Exception e) {
                log.error("同步退课记录失败，但不影响主库操作: {}", e.getMessage());
            }
        }
        
        return R.success("退选成功");
    }

    /**
     * 查询我的成绩
     */
    @GetMapping("/myScores")
    public R<Page<Map<String, Object>>> getMyScores(
            @RequestParam String studentId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String semester) {
        log.info("查询我的成绩，studentId={}, page={}, pageSize={}, semester={}", studentId, page, pageSize, semester);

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
                    map.put("scheduleTime", courseClass.getScheduleTime());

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
        }).filter(map -> {
            // 如果指定了学期，则过滤
            if (semester != null && !semester.isEmpty()) {
                return semester.equals(map.get("semester"));
            }
            return true;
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

