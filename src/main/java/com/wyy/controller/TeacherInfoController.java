package com.wyy.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.common.R;
import com.wyy.entity.TeacherInfo;
import com.wyy.entity.User;
import com.wyy.service.DataSyncService;
import com.wyy.service.TeacherInfoService;
import com.wyy.service.UserService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 教师信息管理
 */
@Slf4j
@RestController
@RequestMapping("/api/teacher")
public class TeacherInfoController {

    @Autowired
    private TeacherInfoService teacherInfoService;

    @Autowired
    private UserService userService;

    @Autowired
    private DataSyncService dataSyncService;

    /**
     * 新增教师
     */
    @PostMapping
    public R<String> save(@RequestBody TeacherInfo teacherInfo) {
        log.info("新增教师：{}", teacherInfo);
        teacherInfoService.saveWithUser(teacherInfo);
        syncUser(teacherInfo.getUserId());
        syncTeacher(teacherInfo, "INSERT");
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

        teacherInfoService.pageWithUser(pageInfo, queryWrapper);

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
        syncTeacher(teacherInfo, "UPDATE");
        return R.success("修改教师成功");
    }

    /**
     * 删除教师
     */
    @DeleteMapping("/{id}")
    public R<String> delete(@PathVariable String id) {
        log.info("删除教师：{}", id);
        teacherInfoService.removeById(id);
        TeacherInfo info = new TeacherInfo();
        info.setTeacherId(id);
        syncTeacher(info, "DELETE");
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

    private void syncTeacher(TeacherInfo teacherInfo, String op) {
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

