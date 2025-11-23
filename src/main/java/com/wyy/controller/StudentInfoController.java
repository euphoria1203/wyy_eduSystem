package com.wyy.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.common.R;
import com.wyy.entity.StudentInfo;
import com.wyy.service.StudentInfoService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 学生信息管理
 */
@Slf4j
@RestController
@RequestMapping("/api/student")
public class StudentInfoController {

    @Autowired
    private StudentInfoService studentInfoService;

    /**
     * 新增学生
     */
    @PostMapping
    public R<String> save(@RequestBody StudentInfo studentInfo) {
        log.info("新增学生：{}", studentInfo);
        studentInfoService.save(studentInfo);
        return R.success("新增学生成功");
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public R<Page<StudentInfo>> page(int page, int pageSize, String name, String studentNo, Integer departmentId) {
        log.info("page = {}, pageSize = {}, name = {}, studentNo = {}, departmentId = {}", 
                page, pageSize, name, studentNo, departmentId);

        Page<StudentInfo> pageInfo = new Page<>(page, pageSize);

        LambdaQueryWrapper<StudentInfo> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.like(StringUtils.hasText(name), StudentInfo::getName, name);
        queryWrapper.eq(StringUtils.hasText(studentNo), StudentInfo::getStudentNo, studentNo);
        queryWrapper.eq(departmentId != null, StudentInfo::getDepartmentId, departmentId);
        queryWrapper.orderByDesc(StudentInfo::getStudentId);

        studentInfoService.page(pageInfo, queryWrapper);

        return R.success(pageInfo);
    }

    /**
     * 根据id查询学生
     */
    @GetMapping("/{id}")
    public R<StudentInfo> getById(@PathVariable String id) {
        log.info("根据id查询学生：{}", id);
        StudentInfo studentInfo = studentInfoService.getById(id);
        return R.success(studentInfo);
    }

    /**
     * 修改学生
     */
    @PutMapping
    public R<String> update(@RequestBody StudentInfo studentInfo) {
        log.info("修改学生：{}", studentInfo);
        studentInfoService.updateById(studentInfo);
        return R.success("修改学生成功");
    }

    /**
     * 删除学生
     */
    @DeleteMapping("/{id}")
    public R<String> delete(@PathVariable String id) {
        log.info("删除学生：{}", id);
        studentInfoService.removeById(id);
        return R.success("删除学生成功");
    }

    /**
     * 查询所有学生
     */
    @GetMapping("/list")
    public R<List<StudentInfo>> list() {
        List<StudentInfo> list = studentInfoService.list();
        return R.success(list);
    }
}

