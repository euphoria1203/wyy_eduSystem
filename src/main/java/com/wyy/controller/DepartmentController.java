package com.wyy.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.common.R;
import com.wyy.entity.Department;
import com.wyy.service.DataSyncService;
import com.wyy.service.DepartmentService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 学院管理
 */
@Slf4j
@RestController
@RequestMapping("/department")
public class DepartmentController {

    @Autowired
    private DepartmentService departmentService;

    @Autowired
    private DataSyncService dataSyncService;

    /**
     * 新增学院
     */
    @PostMapping
    public R<String> save(@RequestBody Department department) {
        log.info("新增学院：{}", department);
        departmentService.save(department);
        syncDepartment(department, "INSERT");
        return R.success("新增学院成功");
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public R<Page<Department>> page(int page, int pageSize, String name) {
        log.info("page = {}, pageSize = {}, name = {}", page, pageSize, name);

        // 构造分页构造器
        Page<Department> pageInfo = new Page<>(page, pageSize);

        // 构造条件构造器
        LambdaQueryWrapper<Department> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.like(StringUtils.hasText(name), Department::getName, name);
        queryWrapper.orderByAsc(Department::getDepartmentId);

        // 执行查询
        departmentService.page(pageInfo, queryWrapper);

        return R.success(pageInfo);
    }

    /**
     * 根据id查询学院
     */
    @GetMapping("/{id}")
    public R<Department> getById(@PathVariable Integer id) {
        log.info("根据id查询学院：{}", id);
        Department department = departmentService.getById(id);
        return R.success(department);
    }

    /**
     * 修改学院
     */
    @PutMapping
    public R<String> update(@RequestBody Department department) {
        log.info("修改学院：{}", department);
        departmentService.updateById(department);
        syncDepartment(department, "UPDATE");
        return R.success("修改学院成功");
    }

    /**
     * 删除学院
     */
    @DeleteMapping("/{id}")
    public R<String> delete(@PathVariable Integer id) {
        log.info("删除学院：{}", id);
        departmentService.removeById(id);
        syncDepartment(new Department() {{ setDepartmentId(id); }}, "DELETE");
        return R.success("删除学院成功");
    }

    /**
     * 查询所有学院
     */
    @GetMapping("/list")
    public R<List<Department>> list() {
        List<Department> list = departmentService.list();
        return R.success(list);
    }

    private void syncDepartment(Department department, String op) {
        try {
            Map<String, Object> data = new HashMap<>();
            data.put("id", department.getDepartmentId());
            data.put("name", department.getName());
            dataSyncService.syncToAllDatabases("departments", op, String.valueOf(department.getDepartmentId()), data);
        } catch (Exception e) {
            log.error("同步学院失败，但不影响主库操作: {}", e.getMessage());
        }
    }
}

