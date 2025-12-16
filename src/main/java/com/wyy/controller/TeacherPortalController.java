package com.wyy.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.common.R;
import com.wyy.dto.ClassStudentVO;
import com.wyy.dto.ClassScoreStatsVO;
import com.wyy.dto.TeacherCourseVO;
import com.wyy.entity.*;
import com.wyy.service.*;
import com.wyy.utils.TimeUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

/**
 * 教师门户控制器
 */
@Slf4j
@RestController
@RequestMapping("/teacherPortal")
public class TeacherPortalController {

    @Autowired
    private TeacherInfoService teacherInfoService;

    @Autowired
    private CourseClassService courseClassService;

    @Autowired
    private EnrollmentService enrollmentService;

    @Autowired
    private ScoreService scoreService;

    @Autowired
    private CourseService courseService;

    @Autowired
    private DataSyncService dataSyncService;

    @Autowired
    private StudentInfoService studentInfoService;

    @Autowired
    private DepartmentService departmentService;


    /**
     * 教师创建新的课程
     */
    @PostMapping("/course")
    @Transactional(rollbackFor = Exception.class)
    public R<Course> createCourse(@RequestBody Course course, HttpServletRequest request) {
        String userId = (String) request.getAttribute("userId");
        log.info("教师创建课程，userId: {}, course: {}", userId, course);

        LambdaQueryWrapper<TeacherInfo> teacherWrapper = new LambdaQueryWrapper<>();
        teacherWrapper.eq(TeacherInfo::getUserId, userId);
        TeacherInfo teacherInfo = teacherInfoService.getOne(teacherWrapper);

        if (teacherInfo == null) {
            return R.error("请先在个人信息页面完善教师信息");
        }

        if (course.getCourseName() == null || course.getCourseName().trim().isEmpty()) {
            return R.error("课程名称不能为空");
        }

        // 如果未指定院系，默认使用教师所在院系
        if (course.getDepartmentId() == null) {
            course.setDepartmentId(teacherInfo.getDepartmentId());
        }
        course.setCreateTeacher(teacherInfo.getTeacherId());

        courseService.save(course);
        syncCourse(course, "INSERT");
        return R.success(course);
    }

    /**
     * 获取教师个人信息
     */
    @GetMapping("/info/{userId}")
    public R<TeacherInfo> getInfo(@PathVariable String userId) {
        log.info("获取教师信息，userId: {}", userId);
        LambdaQueryWrapper<TeacherInfo> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(TeacherInfo::getUserId, userId);
        TeacherInfo teacherInfo = teacherInfoService.getOne(queryWrapper);
        // 如果教师信息不存在，返回空对象而不是错误，允许前端创建
        if (teacherInfo == null) {
            teacherInfo = new TeacherInfo();
            teacherInfo.setUserId(userId);
        } else {
            if (teacherInfo.getDepartmentId() != null) {
                Department dept = departmentService.getById(teacherInfo.getDepartmentId());
                if (dept != null) {
                    teacherInfo.setDepartmentName(dept.getName());
                }
            }
        }
        return R.success(teacherInfo);
    }

    /**
     * 更新教师个人信息
     */
    @PutMapping("/info")
    public R<String> updateInfo(@RequestBody TeacherInfo teacherInfo) {
        log.info("更新教师信息：{}", teacherInfo);
        
        // 如果没有teacherId，说明是新建，先保存
        if (teacherInfo.getTeacherId() == null || teacherInfo.getTeacherId().isEmpty()) {
            teacherInfoService.save(teacherInfo);
            syncTeacherInfo(teacherInfo, "INSERT");
            return R.success("教师信息创建成功");
        } else {
            teacherInfoService.updateById(teacherInfo);
            syncTeacherInfo(teacherInfo, "UPDATE");
            return R.success("更新成功");
        }
    }

    /**
     * 获取教师的所有课程班级（我的课程）
     */
    @GetMapping("/myCourses")
    public R<Page<TeacherCourseVO>> getMyCourses(
            HttpServletRequest request,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String semester) {
        
        String userId = (String) request.getAttribute("userId");
        log.info("获取教师课程列表，userId: {}, semester: {}", userId, semester);

        // 查询教师ID
        LambdaQueryWrapper<TeacherInfo> teacherWrapper = new LambdaQueryWrapper<>();
        teacherWrapper.eq(TeacherInfo::getUserId, userId);
        TeacherInfo teacherInfo = teacherInfoService.getOne(teacherWrapper);
        
        if (teacherInfo == null) {
            return R.error("请先在个人信息页面完善教师信息");
        }

        // 分页查询课程班级
        Page<CourseClass> pageInfo = new Page<>(page, pageSize);
        LambdaQueryWrapper<CourseClass> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(CourseClass::getTeacherId, teacherInfo.getTeacherId());
        if (semester != null && !semester.isEmpty()) {
            queryWrapper.eq(CourseClass::getSemester, semester);
        }
        queryWrapper.orderByDesc(CourseClass::getClassId);
        
        courseClassService.page(pageInfo, queryWrapper);

        // 转换为VO对象，包含课程详细信息
        Page<TeacherCourseVO> voPage = new Page<>();
        BeanUtils.copyProperties(pageInfo, voPage, "records");
        
        List<TeacherCourseVO> voList = new ArrayList<>();
        for (CourseClass courseClass : pageInfo.getRecords()) {
            TeacherCourseVO vo = new TeacherCourseVO();
            BeanUtils.copyProperties(courseClass, vo);
            
            // 查询课程信息
            Course course = courseService.getById(courseClass.getCourseId());
            if (course != null) {
                vo.setCourseName(course.getCourseName());
                vo.setCredits(course.getCredits());
            }
            
            // 统计选课人数
            LambdaQueryWrapper<Enrollment> enrollmentWrapper = new LambdaQueryWrapper<>();
            enrollmentWrapper.eq(Enrollment::getClassId, courseClass.getClassId());
            long enrolledCount = enrollmentService.count(enrollmentWrapper);
            vo.setEnrolledCount((int) enrolledCount);
            
            voList.add(vo);
        }
        voPage.setRecords(voList);
        
        return R.success(voPage);
    }

    /**
     * 创建新的课程班级（发布选课）
     */
    @PostMapping("/courseClass")
    @Transactional
    public R<String> createCourseClass(@RequestBody CourseClass courseClass, HttpServletRequest request) {
        String userId = (String) request.getAttribute("userId");
        log.info("创建课程班级，userId: {}, courseClass: {}", userId, courseClass);

        // 查询教师ID
        LambdaQueryWrapper<TeacherInfo> teacherWrapper = new LambdaQueryWrapper<>();
        teacherWrapper.eq(TeacherInfo::getUserId, userId);
        TeacherInfo teacherInfo = teacherInfoService.getOne(teacherWrapper);
        
        if (teacherInfo == null) {
            return R.error("请先在个人信息页面完善教师信息");
        }

        if (courseClass.getCourseId() == null || courseClass.getCourseId().isEmpty()) {
            return R.error("请选择课程");
        }

        // 检查时间冲突
        if (courseClass.getSemester() != null && courseClass.getScheduleTime() != null) {
            LambdaQueryWrapper<CourseClass> conflictWrapper = new LambdaQueryWrapper<>();
            conflictWrapper.eq(CourseClass::getTeacherId, teacherInfo.getTeacherId());
            conflictWrapper.eq(CourseClass::getSemester, courseClass.getSemester());
            List<CourseClass> existingClasses = courseClassService.list(conflictWrapper);
            
            for (CourseClass existing : existingClasses) {
                if (TimeUtil.hasConflict(courseClass.getScheduleTime(), existing.getScheduleTime())) {
                    Course conflictCourse = courseService.getById(existing.getCourseId());
                    String conflictName = conflictCourse != null ? conflictCourse.getCourseName() : "未知课程";
                    return R.error("发布失败：与已有课程【" + conflictName + "】时间冲突");
                }
            }
        }

        Course course = courseService.getById(courseClass.getCourseId());
        if (course == null) {
            return R.error("所选课程不存在，请先创建课程");
        }

        courseClass.setTeacherId(teacherInfo.getTeacherId());
        if (courseClass.getStatus() == null || courseClass.getStatus().isEmpty()) {
            courseClass.setStatus("not_started");
        }

        courseClassService.save(courseClass);
        syncCourseClass(courseClass, "INSERT");
        return R.success("课程班级创建成功");
    }

    /**
     * 更新课程班级
     */
    @PutMapping("/courseClass")
    public R<String> updateCourseClass(@RequestBody CourseClass courseClass) {
        log.info("更新课程班级：{}", courseClass);
        
        // 检查时间冲突
        if (courseClass.getScheduleTime() != null || courseClass.getSemester() != null) {
             CourseClass existingClass = courseClassService.getById(courseClass.getClassId());
             if (existingClass == null) return R.error("课程不存在");
             
             String teacherId = existingClass.getTeacherId();
             String semester = courseClass.getSemester() != null ? courseClass.getSemester() : existingClass.getSemester();
             String scheduleTime = courseClass.getScheduleTime() != null ? courseClass.getScheduleTime() : existingClass.getScheduleTime();
             
             LambdaQueryWrapper<CourseClass> conflictWrapper = new LambdaQueryWrapper<>();
             conflictWrapper.eq(CourseClass::getTeacherId, teacherId);
             conflictWrapper.eq(CourseClass::getSemester, semester);
             conflictWrapper.ne(CourseClass::getClassId, courseClass.getClassId()); // Exclude self
             List<CourseClass> otherClasses = courseClassService.list(conflictWrapper);
             
             for (CourseClass other : otherClasses) {
                if (TimeUtil.hasConflict(scheduleTime, other.getScheduleTime())) {
                    Course conflictCourse = courseService.getById(other.getCourseId());
                    String conflictName = conflictCourse != null ? conflictCourse.getCourseName() : "未知课程";
                    return R.error("更新失败：与已有课程【" + conflictName + "】时间冲突");
                }
             }
        }
        
        courseClassService.updateById(courseClass);
        CourseClass latest = courseClassService.getById(courseClass.getClassId());
        if (latest != null) {
            syncCourseClass(latest, "UPDATE");
        }
        return R.success("更新成功");
    }

    /**
     * 删除课程班级
     */
    @DeleteMapping("/courseClass/{classId}")
    @Transactional
    public R<String> deleteCourseClass(@PathVariable String classId) {
        log.info("删除课程班级：{}", classId);
        
        // 检查是否有学生选课
        LambdaQueryWrapper<Enrollment> enrollmentWrapper = new LambdaQueryWrapper<>();
        enrollmentWrapper.eq(Enrollment::getClassId, classId);
        long count = enrollmentService.count(enrollmentWrapper);
        
        if (count > 0) {
            return R.error("该课程班级已有学生选课，无法删除");
        }
        
        CourseClass existing = courseClassService.getById(classId);
        courseClassService.removeById(classId);
        if (existing != null) {
            syncCourseClass(existing, "DELETE");
        }
        return R.success("删除成功");
    }

    /**
     * 获取课程班级的学生列表
     */
    @GetMapping("/classStudents/{classId}")
    public R<Page<ClassStudentVO>> getClassStudents(
            @PathVariable String classId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        
        log.info("获取班级学生列表，classId: {}", classId);

        Page<Enrollment> pageInfo = new Page<>(page, pageSize);
        LambdaQueryWrapper<Enrollment> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(Enrollment::getClassId, classId);
        queryWrapper.orderByAsc(Enrollment::getSelectTime);
        
        enrollmentService.page(pageInfo, queryWrapper);

        // 转换为VO对象
        Page<ClassStudentVO> voPage = new Page<>();
        BeanUtils.copyProperties(pageInfo, voPage, "records");
        
        List<ClassStudentVO> voList = new ArrayList<>();
        for (Enrollment enrollment : pageInfo.getRecords()) {
            ClassStudentVO vo = new ClassStudentVO();
            vo.setEnrollmentId(enrollment.getEnrollmentId());
            vo.setSelectTime(enrollment.getSelectTime());
            
            // 查询学生信息
            StudentInfo studentInfo = studentInfoService.getById(enrollment.getStudentId());
            if (studentInfo != null) {
                vo.setStudentId(studentInfo.getStudentId());
                vo.setStudentNo(studentInfo.getStudentNo());
                vo.setStudentName(studentInfo.getName());
            }
            
            // 查询成绩
            LambdaQueryWrapper<Score> scoreWrapper = new LambdaQueryWrapper<>();
            scoreWrapper.eq(Score::getEnrollmentId, enrollment.getEnrollmentId());
            Score score = scoreService.getOne(scoreWrapper);
            if (score != null) {
                vo.setScoreId(score.getScoreId());
                vo.setUsualScore(score.getUsualScore());
                vo.setFinalScore(score.getFinalScore());
                vo.setTotalScore(score.getTotalScore());
            }
            
            voList.add(vo);
        }
        voPage.setRecords(voList);
        
        return R.success(voPage);
    }

    /**
     * 班级成绩统计
     */
    @GetMapping("/classScoreStats/{classId}")
    public R<ClassScoreStatsVO> getClassScoreStats(@PathVariable String classId) {
        ClassScoreStatsVO vo = new ClassScoreStatsVO();
        vo.setClassId(classId);

        // 课程名称
        CourseClass courseClass = courseClassService.getById(classId);
        if (courseClass != null) {
            Course course = courseService.getById(courseClass.getCourseId());
            if (course != null) {
                vo.setCourseName(course.getCourseName());
            }
        }

        // 选课名单
        List<Enrollment> enrollments = enrollmentService.list(
                new LambdaQueryWrapper<Enrollment>().eq(Enrollment::getClassId, classId));
        vo.setStudentCount(enrollments.size());

        if (enrollments.isEmpty()) {
            vo.setGradedCount(0);
            return R.success(vo);
        }

        List<String> enrollmentIds = enrollments.stream()
                .map(Enrollment::getEnrollmentId)
                .collect(Collectors.toList());

        List<Score> scores = scoreService.list(
                new LambdaQueryWrapper<Score>().in(Score::getEnrollmentId, enrollmentIds));

        List<BigDecimal> totals = scores.stream()
                .map(Score::getTotalScore)
                .filter(Objects::nonNull)
                .collect(Collectors.toList());

        vo.setGradedCount(totals.size());

        if (totals.isEmpty()) {
            return R.success(vo);
        }

        BigDecimal sum = totals.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        vo.setAverageScore(sum.divide(BigDecimal.valueOf(totals.size()), 2, RoundingMode.HALF_UP));
        vo.setMaxScore(totals.stream().max(BigDecimal::compareTo).orElse(null));
        vo.setMinScore(totals.stream().min(BigDecimal::compareTo).orElse(null));

        return R.success(vo);
    }

    /**
     * 录入或更新学生成绩
     */
    @PostMapping("/score")
    @Transactional
    public R<String> submitScore(@RequestBody Score score) {
        log.info("录入成绩：{}", score);

        // 检查选课记录是否存在
        Enrollment enrollment = enrollmentService.getById(score.getEnrollmentId());
        if (enrollment == null) {
            return R.error("选课记录不存在");
        }

        // 使用传入占比，默认平时40%、期末60%
        BigDecimal usualWeight = score.getUsualWeight() != null ? score.getUsualWeight() : new BigDecimal("0.4");
        BigDecimal finalWeight = score.getFinalWeight() != null ? score.getFinalWeight() : new BigDecimal("0.6");

        // 兜底：占比之和不为1时，按比例归一化
        BigDecimal weightSum = usualWeight.add(finalWeight);
        if (weightSum.compareTo(BigDecimal.ZERO) > 0 && weightSum.compareTo(BigDecimal.ONE) != 0) {
            usualWeight = usualWeight.divide(weightSum, 4, BigDecimal.ROUND_HALF_UP);
            finalWeight = finalWeight.divide(weightSum, 4, BigDecimal.ROUND_HALF_UP);
        }

        // 计算总分
        if (score.getUsualScore() != null && score.getFinalScore() != null) {
            BigDecimal totalScore = score.getUsualScore().multiply(usualWeight)
                    .add(score.getFinalScore().multiply(finalWeight));
            score.setTotalScore(totalScore);
        }
        score.setSubmitTime(LocalDateTime.now());

        // 检查是否已有成绩记录
        LambdaQueryWrapper<Score> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(Score::getEnrollmentId, score.getEnrollmentId());
        Score existingScore = scoreService.getOne(queryWrapper);

        if (existingScore != null) {
            // 更新现有成绩
            score.setScoreId(existingScore.getScoreId());
            scoreService.updateById(score);
            
            // 同步更新到其他数据库
            syncScoreData(score, "UPDATE");
            
            return R.success("成绩更新成功，已发送给学生");
        } else {
            // 新增成绩
            scoreService.save(score);
            
            // 同步新增到其他数据库
            syncScoreData(score, "INSERT");
            
            return R.success("成绩录入成功，已发送给学生");
        }
    }

    /**
     * 批量删除选课学生
     */
    @DeleteMapping("/enrollment/{enrollmentId}")
    @Transactional
    public R<String> removeStudent(@PathVariable String enrollmentId) {
        log.info("删除选课记录：{}", enrollmentId);
        
        // 先查询要删除的数据，便于同步
        Enrollment enrollment = enrollmentService.getById(enrollmentId);

        // 先删除成绩记录
        LambdaQueryWrapper<Score> scoreWrapper = new LambdaQueryWrapper<>();
        scoreWrapper.eq(Score::getEnrollmentId, enrollmentId);
        List<Score> scores = scoreService.list(scoreWrapper);
        scoreService.remove(scoreWrapper);
        for (Score s : scores) {
            syncScoreData(s, "DELETE");
        }
        
        // 再删除选课记录
        enrollmentService.removeById(enrollmentId);
        if (enrollment != null) {
            syncEnrollment(enrollment, "DELETE");
        }
        
        return R.success("删除成功");
    }
    
    /**
     * 同步成绩数据到其他数据库
     */
    private void syncScoreData(Score score, String operation) {
        try {
            Map<String, Object> syncData = new HashMap<>();
            syncData.put("score_id", score.getScoreId());
            syncData.put("enrollment_id", score.getEnrollmentId());
            syncData.put("usual_score", score.getUsualScore());
            syncData.put("final_score", score.getFinalScore());
            syncData.put("total_score", score.getTotalScore());
            syncData.put("submit_time", score.getSubmitTime());
            
            dataSyncService.syncToAllDatabases(
                "scores", 
                operation, 
                score.getScoreId(), 
                syncData
            );
            log.info("已触发成绩数据同步: scoreId={}, operation={}", score.getScoreId(), operation);
        } catch (Exception e) {
            log.error("同步成绩数据失败，但不影响主库操作: {}", e.getMessage());
        }
    }

    private void syncCourse(Course course, String op) {
        try {
            Map<String, Object> data = new HashMap<>();
            data.put("course_id", course.getCourseId());
            data.put("course_name", course.getCourseName());
            data.put("credits", course.getCredits());
            data.put("department_id", course.getDepartmentId());
            data.put("create_teacher", course.getCreateTeacher());
            data.put("description", course.getDescription());
            dataSyncService.syncToAllDatabases("courses", op, course.getCourseId(), data);
        } catch (Exception e) {
            log.error("同步课程失败，但不影响主库操作: {}", e.getMessage());
        }
    }

    private void syncTeacherInfo(TeacherInfo teacherInfo, String op) {
        try {
            Map<String, Object> data = new HashMap<>();
            data.put("teacher_id", teacherInfo.getTeacherId());
            data.put("user_id", teacherInfo.getUserId());
            data.put("teacher_no", teacherInfo.getTeacherNo());
            data.put("name", teacherInfo.getName());
            data.put("title", teacherInfo.getTitle());
            data.put("department_id", teacherInfo.getDepartmentId());
            data.put("phone", teacherInfo.getPhone());
            data.put("email", teacherInfo.getEmail());
            dataSyncService.syncToAllDatabases("teacher_info", op, teacherInfo.getTeacherId(), data);
        } catch (Exception e) {
            log.error("同步教师信息失败，但不影响主库操作: {}", e.getMessage());
        }
    }

    private void syncCourseClass(CourseClass courseClass, String op) {
        try {
            Map<String, Object> data = new HashMap<>();
            data.put("class_id", courseClass.getClassId());
            data.put("course_id", courseClass.getCourseId());
            data.put("teacher_id", courseClass.getTeacherId());
            data.put("semester", courseClass.getSemester());
            data.put("capacity", courseClass.getCapacity());
            data.put("status", courseClass.getStatus());
            data.put("schedule_time", courseClass.getScheduleTime());
            data.put("location", courseClass.getLocation());
            dataSyncService.syncToAllDatabases("course_class", op, courseClass.getClassId(), data);
        } catch (Exception e) {
            log.error("同步课程班级失败，但不影响主库操作: {}", e.getMessage());
        }
    }

    private void syncEnrollment(Enrollment enrollment, String op) {
        try {
            Map<String, Object> data = new HashMap<>();
            data.put("enrollment_id", enrollment.getEnrollmentId());
            data.put("class_id", enrollment.getClassId());
            data.put("student_id", enrollment.getStudentId());
            data.put("select_time", enrollment.getSelectTime());
            dataSyncService.syncToAllDatabases("enrollments", op, enrollment.getEnrollmentId(), data);
        } catch (Exception e) {
            log.error("同步选课记录失败，但不影响主库操作: {}", e.getMessage());
        }
    }

    /**
     * 获取所有可用课程列表（用于创建课程班级时选择）
     */
    @GetMapping("/availableCourses")
    public R<List<Course>> getAvailableCourses() {
        List<Course> courses = courseService.list();
        return R.success(courses);
    }
}
