package com.wyy.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.common.R;
import com.wyy.entity.CourseClass;
import com.wyy.service.CourseClassService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 课程班级管理
 */
@Slf4j
@RestController
@RequestMapping("/courseClass")
public class CourseClassController {

    @Autowired
    private CourseClassService courseClassService;

    /**
     * 新增课程班级
     */
    @PostMapping
    public R<String> save(@RequestBody CourseClass courseClass) {
        log.info("新增课程班级：{}", courseClass);
        courseClassService.save(courseClass);
        return R.success("新增课程班级成功");
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public R<Page<CourseClass>> page(int page, int pageSize, String courseId, String teacherId, String semester, String status) {
        log.info("page = {}, pageSize = {}, courseId = {}, teacherId = {}, semester = {}, status = {}", 
                page, pageSize, courseId, teacherId, semester, status);

        Page<CourseClass> pageInfo = new Page<>(page, pageSize);

        LambdaQueryWrapper<CourseClass> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(StringUtils.hasText(courseId), CourseClass::getCourseId, courseId);
        queryWrapper.eq(StringUtils.hasText(teacherId), CourseClass::getTeacherId, teacherId);
        queryWrapper.eq(StringUtils.hasText(semester), CourseClass::getSemester, semester);
        queryWrapper.eq(StringUtils.hasText(status), CourseClass::getStatus, status);
        queryWrapper.orderByDesc(CourseClass::getClassId);

        courseClassService.page(pageInfo, queryWrapper);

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
        courseClassService.updateById(courseClass);
        return R.success("修改课程班级成功");
    }

    /**
     * 删除课程班级
     */
    @DeleteMapping("/{id}")
    public R<String> delete(@PathVariable String id) {
        log.info("删除课程班级：{}", id);
        courseClassService.removeById(id);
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
}

