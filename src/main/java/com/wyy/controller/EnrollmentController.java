package com.wyy.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.common.R;
import com.wyy.entity.Enrollment;
import com.wyy.service.DataSyncService;
import com.wyy.service.EnrollmentService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 选课管理
 */
@Slf4j
@RestController
@RequestMapping("/enrollment")
public class EnrollmentController {

    @Autowired
    private EnrollmentService enrollmentService;

    @Autowired
    private DataSyncService dataSyncService;

    /**
     * 新增选课
     */
    @PostMapping
    public R<String> save(@RequestBody Enrollment enrollment) {
        log.info("新增选课：{}", enrollment);
        enrollmentService.save(enrollment);
        syncEnrollment(enrollment, "INSERT");
        return R.success("新增选课成功");
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public R<Page<Enrollment>> page(int page, int pageSize, String studentId, String classId) {
        log.info("page = {}, pageSize = {}, studentId = {}, classId = {}", 
                page, pageSize, studentId, classId);

        Page<Enrollment> pageInfo = new Page<>(page, pageSize);

        LambdaQueryWrapper<Enrollment> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(StringUtils.hasText(studentId), Enrollment::getStudentId, studentId);
        queryWrapper.eq(StringUtils.hasText(classId), Enrollment::getClassId, classId);
        queryWrapper.orderByDesc(Enrollment::getSelectTime);

        enrollmentService.pageWithNames(pageInfo, queryWrapper);

        return R.success(pageInfo);
    }

    /**
     * 根据id查询选课
     */
    @GetMapping("/{id}")
    public R<Enrollment> getById(@PathVariable String id) {
        log.info("根据id查询选课：{}", id);
        Enrollment enrollment = enrollmentService.getById(id);
        return R.success(enrollment);
    }

    /**
     * 修改选课
     */
    @PutMapping
    public R<String> update(@RequestBody Enrollment enrollment) {
        log.info("修改选课：{}", enrollment);
        enrollmentService.updateById(enrollment);
        syncEnrollment(enrollment, "UPDATE");
        return R.success("修改选课成功");
    }

    /**
     * 删除选课
     */
    @DeleteMapping("/{id}")
    public R<String> delete(@PathVariable String id) {
        log.info("删除选课：{}", id);
        enrollmentService.removeById(id);
        Enrollment enrollment = new Enrollment();
        enrollment.setEnrollmentId(id);
        syncEnrollment(enrollment, "DELETE");
        return R.success("删除选课成功");
    }

    /**
     * 查询所有选课
     */
    @GetMapping("/list")
    public R<List<Enrollment>> list() {
        List<Enrollment> list = enrollmentService.list();
        return R.success(list);
    }

    private void syncEnrollment(Enrollment enrollment, String op) {
        try {
            Map<String, Object> data = new HashMap<>();
            data.put("enrollment_id", enrollment.getEnrollmentId());
            data.put("student_id", enrollment.getStudentId());
            data.put("class_id", enrollment.getClassId());
            data.put("select_time", enrollment.getSelectTime());
            dataSyncService.syncToAllDatabases("enrollments", op, enrollment.getEnrollmentId(), data);
        } catch (Exception e) {
            log.error("同步选课失败，但不影响主库操作: {}", e.getMessage());
        }
    }
}

