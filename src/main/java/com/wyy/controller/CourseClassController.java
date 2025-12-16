package com.wyy.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.common.R;
import com.wyy.entity.Course;
import com.wyy.entity.CourseClass;
import com.wyy.service.DataSyncService;
import com.wyy.service.CourseClassService;
import com.wyy.service.CourseService;
import com.wyy.utils.TimeUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 课程班级管理
 */
@Slf4j
@RestController
@RequestMapping("/courseClass")
public class CourseClassController {

    @Autowired
    private CourseClassService courseClassService;

    @Autowired
    private CourseService courseService;

    @Autowired
    private DataSyncService dataSyncService;

    /**
     * 检查课程冲突
     */
    private String checkConflict(CourseClass courseClass) {
        if (!StringUtils.hasText(courseClass.getTeacherId()) || 
            !StringUtils.hasText(courseClass.getSemester()) || 
            !StringUtils.hasText(courseClass.getScheduleTime())) {
            return null;
        }

        // 查询该教师在同个学期的其他课程
        LambdaQueryWrapper<CourseClass> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(CourseClass::getTeacherId, courseClass.getTeacherId());
        queryWrapper.eq(CourseClass::getSemester, courseClass.getSemester());
        if (courseClass.getClassId() != null) {
            queryWrapper.ne(CourseClass::getClassId, courseClass.getClassId());
        }
        List<CourseClass> existingClasses = courseClassService.list(queryWrapper);

        for (CourseClass existing : existingClasses) {
            if (TimeUtil.hasConflict(courseClass.getScheduleTime(), existing.getScheduleTime())) {
                Course conflictCourse = courseService.getById(existing.getCourseId());
                String conflictName = conflictCourse != null ? conflictCourse.getCourseName() : "未知课程";
                return "与该教师的已有课程【" + conflictName + "】时间冲突";
            }
        }
        return null;
    }

    /**
     * 新增课程班级
     */
    @PostMapping
    public R<String> save(@RequestBody CourseClass courseClass) {
        log.info("新增课程班级：{}", courseClass);
        
        String conflictMsg = checkConflict(courseClass);
        if (conflictMsg != null) {
            return R.error(conflictMsg);
        }
        
        courseClassService.save(courseClass);
        syncCourseClass(courseClass, "INSERT");
        return R.success("新增课程班级成功");
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public R<Page<CourseClass>> page(int page, int pageSize, String courseId, String teacherId, String teacherNo, String courseName, String teacherName, String semester, String status) {
        log.info("page = {}, pageSize = {}, courseId = {}, teacherId = {}, teacherNo = {}, courseName = {}, teacherName = {}, semester = {}, status = {}", 
                page, pageSize, courseId, teacherId, teacherNo, courseName, teacherName, semester, status);

        Page<CourseClass> pageInfo = new Page<>(page, pageSize);

        LambdaQueryWrapper<CourseClass> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(StringUtils.hasText(courseId), CourseClass::getCourseId, courseId);
        queryWrapper.eq(StringUtils.hasText(teacherId), CourseClass::getTeacherId, teacherId);
        queryWrapper.eq(StringUtils.hasText(semester), CourseClass::getSemester, semester);
        if (StringUtils.hasText(teacherNo)) {
            queryWrapper.apply("t.teacher_no = {0}", teacherNo);
        }
        if (StringUtils.hasText(courseName)) {
            queryWrapper.apply("c.course_name LIKE {0}", "%" + courseName + "%");
        }
        if (StringUtils.hasText(teacherName)) {
            queryWrapper.apply("t.name LIKE {0}", "%" + teacherName + "%");
        }
        queryWrapper.eq(StringUtils.hasText(status), CourseClass::getStatus, status);
        queryWrapper.orderByDesc(CourseClass::getClassId);

        courseClassService.pageWithNames(pageInfo, queryWrapper);

        return R.success(pageInfo);
    }

    /**
     * 根据id查询课程班级
     */
    @GetMapping("/{id}")
    public R<CourseClass> getById(@PathVariable String id) {
        log.info("根据id查询课程班级：{}", id);
        CourseClass courseClass = courseClassService.getById(id);
        return R.success(courseClass);
    }

    /**
     * 修改课程班级
     */
    @PutMapping
    public R<String> update(@RequestBody CourseClass courseClass) {
        log.info("修改课程班级：{}", courseClass);
        
        String conflictMsg = checkConflict(courseClass);
        if (conflictMsg != null) {
            return R.error(conflictMsg);
        }
        
        courseClassService.updateById(courseClass);
        syncCourseClass(courseClass, "UPDATE");
        return R.success("修改课程班级成功");
    }

    /**
     * 删除课程班级
     */
    @DeleteMapping("/{id}")
    public R<String> delete(@PathVariable String id) {
        log.info("删除课程班级：{}", id);
        courseClassService.removeById(id);
        CourseClass courseClass = new CourseClass();
        courseClass.setClassId(id);
        syncCourseClass(courseClass, "DELETE");
        return R.success("删除课程班级成功");
    }

    /**
     * 查询所有课程班级
     */
    @GetMapping("/list")
    public R<List<CourseClass>> list() {
        List<CourseClass> list = courseClassService.list();
        return R.success(list);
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
}

