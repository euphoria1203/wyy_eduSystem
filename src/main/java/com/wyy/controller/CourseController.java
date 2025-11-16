package com.wyy.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.common.R;
import com.wyy.entity.Course;
import com.wyy.service.CourseService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 课程管理
 */
@Slf4j
@RestController
@RequestMapping("/course")
public class CourseController {

    @Autowired
    private CourseService courseService;

    /**
     * 新增课程
     */
    @PostMapping
    public R<String> save(@RequestBody Course course) {
        log.info("新增课程：{}", course);
        courseService.save(course);
        return R.success("新增课程成功");
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public R<Page<Course>> page(int page, int pageSize, String courseName, Integer departmentId) {
        log.info("page = {}, pageSize = {}, courseName = {}, departmentId = {}", 
                page, pageSize, courseName, departmentId);

        Page<Course> pageInfo = new Page<>(page, pageSize);

        LambdaQueryWrapper<Course> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.like(StringUtils.hasText(courseName), Course::getCourseName, courseName);
        queryWrapper.eq(departmentId != null, Course::getDepartmentId, departmentId);
        queryWrapper.orderByDesc(Course::getCourseId);

        courseService.page(pageInfo, queryWrapper);

        return R.success(pageInfo);
    }

    /**
     * 根据id查询课程
     */
    @GetMapping("/{id}")
    public R<Course> getById(@PathVariable String id) {
        log.info("根据id查询课程：{}", id);
        Course course = courseService.getById(id);
        return R.success(course);
    }

    /**
     * 修改课程
     */
    @PutMapping
    public R<String> update(@RequestBody Course course) {
        log.info("修改课程：{}", course);
        courseService.updateById(course);
        return R.success("修改课程成功");
    }

    /**
     * 删除课程
     */
    @DeleteMapping("/{id}")
    public R<String> delete(@PathVariable String id) {
        log.info("删除课程：{}", id);
        courseService.removeById(id);
        return R.success("删除课程成功");
    }

    /**
     * 查询所有课程
     */
    @GetMapping("/list")
    public R<List<Course>> list() {
        List<Course> list = courseService.list();
        return R.success(list);
    }
}

