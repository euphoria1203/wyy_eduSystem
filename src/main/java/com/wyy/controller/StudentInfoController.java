package com.wyy.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.common.R;
import com.wyy.entity.StudentInfo;
import com.wyy.entity.User;
import com.wyy.service.DataSyncService;
import com.wyy.service.StudentInfoService;
import com.wyy.service.UserService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 学生信息管理
 */
@Slf4j
@RestController
@RequestMapping("/api/student")
public class StudentInfoController {

    @Autowired
    private StudentInfoService studentInfoService;

    @Autowired
    private UserService userService;

    @Autowired
    private DataSyncService dataSyncService;

    /**
     * 新增学生
     */
    @PostMapping
    public R<String> save(@RequestBody StudentInfo studentInfo) {
        log.info("新增学生：{}", studentInfo);
        studentInfoService.saveWithUser(studentInfo);
        syncUser(studentInfo.getUserId());
        syncStudent(studentInfo, "INSERT");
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

        studentInfoService.pageWithUser(pageInfo, queryWrapper);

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
        syncStudent(studentInfo, "UPDATE");
        return R.success("修改学生成功");
    }

    /**
     * 删除学生
     */
    @DeleteMapping("/{id}")
    public R<String> delete(@PathVariable String id) {
        log.info("删除学生：{}", id);
        studentInfoService.removeById(id);
        StudentInfo info = new StudentInfo();
        info.setStudentId(id);
        syncStudent(info, "DELETE");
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

    private void syncStudent(StudentInfo studentInfo, String op) {
        try {
            Map<String, Object> data = new HashMap<>();
            data.put("student_id", studentInfo.getStudentId());
            data.put("user_id", studentInfo.getUserId());
            data.put("student_no", studentInfo.getStudentNo());
            data.put("name", studentInfo.getName());
            data.put("gender", studentInfo.getGender());
            data.put("department_id", studentInfo.getDepartmentId());
            data.put("enrollment_year", studentInfo.getEnrollmentYear());
            data.put("major", studentInfo.getMajor());
            data.put("class_name", studentInfo.getClassName());
            dataSyncService.syncToAllDatabases("student_info", op, studentInfo.getStudentId(), data);
        } catch (Exception e) {
            log.error("同步学生信息失败，但不影响主库操作: {}", e.getMessage());
        }
    }

    private void syncUser(String userId) {
        if (userId == null) {
            return;
        }
        try {
            User user = userService.getById(userId);
            if (user == null) {
                return;
            }
            Map<String, Object> data = new HashMap<>();
            data.put("user_id", user.getUserId());
            data.put("username", user.getUsername());
            data.put("password_hash", user.getPasswordHash());
            data.put("role", user.getRole());
            data.put("create_time", user.getCreateTime());
            data.put("update_time", user.getUpdateTime());
            dataSyncService.syncToAllDatabases("users", "INSERT", user.getUserId(), data);
        } catch (Exception e) {
            log.error("同步用户信息失败，但不影响主库操作: {}", e.getMessage());
        }
    }
}

