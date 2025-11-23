package com.wyy.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.common.R;
import com.wyy.dto.ClassStudentVO;
import com.wyy.dto.TeacherCourseVO;
import com.wyy.entity.*;
import com.wyy.service.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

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
    private StudentInfoService studentInfoService;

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
            return R.success("教师信息创建成功");
        } else {
            teacherInfoService.updateById(teacherInfo);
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

        courseClass.setTeacherId(teacherInfo.getTeacherId());
        if (courseClass.getStatus() == null || courseClass.getStatus().isEmpty()) {
            courseClass.setStatus("not_started");
        }
        
        courseClassService.save(courseClass);
        return R.success("课程班级创建成功");
    }

    /**
     * 更新课程班级
     */
    @PutMapping("/courseClass")
    public R<String> updateCourseClass(@RequestBody CourseClass courseClass) {
        log.info("更新课程班级：{}", courseClass);
        courseClassService.updateById(courseClass);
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
        
        courseClassService.removeById(classId);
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

        // 计算总分（平时成绩40% + 期末成绩60%）
        if (score.getUsualScore() != null && score.getFinalScore() != null) {
            BigDecimal totalScore = score.getUsualScore().multiply(new BigDecimal("0.4"))
                    .add(score.getFinalScore().multiply(new BigDecimal("0.6")));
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
            return R.success("成绩更新成功");
        } else {
            // 新增成绩
            scoreService.save(score);
            return R.success("成绩录入成功");
        }
    }

    /**
     * 批量删除选课学生
     */
    @DeleteMapping("/enrollment/{enrollmentId}")
    @Transactional
    public R<String> removeStudent(@PathVariable String enrollmentId) {
        log.info("删除选课记录：{}", enrollmentId);
        
        // 先删除成绩记录
        LambdaQueryWrapper<Score> scoreWrapper = new LambdaQueryWrapper<>();
        scoreWrapper.eq(Score::getEnrollmentId, enrollmentId);
        scoreService.remove(scoreWrapper);
        
        // 再删除选课记录
        enrollmentService.removeById(enrollmentId);
        
        return R.success("删除成功");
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
