package com.wyy.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.common.R;
import com.wyy.entity.TeacherInfo;
import com.wyy.service.TeacherInfoService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 教师信息管理
 */
@Slf4j
@RestController
@RequestMapping("/api/teacher")
public class TeacherInfoController {

    @Autowired
    private TeacherInfoService teacherInfoService;

    /**
     * 新增教师
     */
    @PostMapping
    public R<String> save(@RequestBody TeacherInfo teacherInfo) {
        log.info("新增教师：{}", teacherInfo);
        teacherInfoService.save(teacherInfo);
        return R.success("新增教师成功");
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public R<Page<TeacherInfo>> page(int page, int pageSize, String name, String teacherNo, Integer departmentId) {
        log.info("page = {}, pageSize = {}, name = {}, teacherNo = {}, departmentId = {}", 
                page, pageSize, name, teacherNo, departmentId);

        Page<TeacherInfo> pageInfo = new Page<>(page, pageSize);

        LambdaQueryWrapper<TeacherInfo> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.like(StringUtils.hasText(name), TeacherInfo::getName, name);
        queryWrapper.eq(StringUtils.hasText(teacherNo), TeacherInfo::getTeacherNo, teacherNo);
        queryWrapper.eq(departmentId != null, TeacherInfo::getDepartmentId, departmentId);
        queryWrapper.orderByDesc(TeacherInfo::getTeacherId);

        teacherInfoService.page(pageInfo, queryWrapper);

        return R.success(pageInfo);
    }

    /**
     * 根据id查询教师
     */
    @GetMapping("/{id}")
    public R<TeacherInfo> getById(@PathVariable String id) {
        log.info("根据id查询教师：{}", id);
        TeacherInfo teacherInfo = teacherInfoService.getById(id);
        return R.success(teacherInfo);
    }

    /**
     * 修改教师
     */
    @PutMapping
    public R<String> update(@RequestBody TeacherInfo teacherInfo) {
        log.info("修改教师：{}", teacherInfo);
        teacherInfoService.updateById(teacherInfo);
        return R.success("修改教师成功");
    }

    /**
     * 删除教师
     */
    @DeleteMapping("/{id}")
    public R<String> delete(@PathVariable String id) {
        log.info("删除教师：{}", id);
        teacherInfoService.removeById(id);
        return R.success("删除教师成功");
    }

    /**
     * 查询所有教师
     */
    @GetMapping("/list")
    public R<List<TeacherInfo>> list() {
        List<TeacherInfo> list = teacherInfoService.list();
        return R.success(list);
    }
}

