package com.wyy.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.common.R;
import com.wyy.entity.CourseClass;
import com.wyy.entity.Enrollment;
import com.wyy.entity.Notification;
import com.wyy.entity.StudentInfo;
import com.wyy.entity.TeacherInfo;
import com.wyy.service.DataSyncService;
import com.wyy.service.CourseClassService;
import com.wyy.service.EnrollmentService;
import com.wyy.service.NotificationService;
import com.wyy.service.StudentInfoService;
import com.wyy.service.TeacherInfoService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * 通知公告
 */
@Slf4j
@RestController
@RequestMapping("/notification")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private EnrollmentService enrollmentService;

    @Autowired
    private CourseClassService courseClassService;

    @Autowired
    private StudentInfoService studentInfoService;

    @Autowired
    private TeacherInfoService teacherInfoService;

    @Autowired
    private DataSyncService dataSyncService;

    /**
     * 管理员批量通知：按角色（student/teacher/all）或指定用户
     */
    @PostMapping("/admin")
    public R<String> sendByAdmin(@RequestBody Notification notification) {
        log.info("管理员发送通知: {}", notification);
        notification.setSenderRole("admin");
        notification.setCreateTime(LocalDateTime.now());
        if (!StringUtils.hasText(notification.getTargetRole())) {
            notification.setTargetRole("all");
        }
        notificationService.save(notification);
        syncNotification(notification, "INSERT");
        return R.success("发送成功");
    }

    /**
     * 教师按班级发送通知
     */
    @PostMapping("/teacher/class")
    public R<String> sendByTeacherForClass(@RequestBody Notification notification) {
        log.info("教师班级通知: {}", notification);
        if (!StringUtils.hasText(notification.getTargetClassId())) {
            return R.error("classId 不能为空");
        }
        notification.setSenderRole("teacher");
        notification.setTargetRole("student");
        notification.setCreateTime(LocalDateTime.now());
        notificationService.save(notification);
        syncNotification(notification, "INSERT");
        return R.success("发送成功");
    }

    /**
     * 我的通知列表，按角色/用户/班级聚合
     */
    @GetMapping("/my")
    public R<Page<Notification>> myNotifications(@RequestParam String userId,
                                                 @RequestParam String role,
                                                 @RequestParam(defaultValue = "1") int page,
                                                 @RequestParam(defaultValue = "10") int pageSize) {
        log.info("查询通知 userId={}, role={}, page={}", userId, role, page);

        Page<Notification> pageInfo = new Page<>(page, pageSize);
        LambdaQueryWrapper<Notification> wrapper = new LambdaQueryWrapper<>();
        wrapper.and(w -> w.isNull(Notification::getTargetRole).or().eq(Notification::getTargetRole, "all").or().eq(Notification::getTargetRole, role));
        wrapper.and(w -> w.isNull(Notification::getTargetUserId).or().eq(Notification::getTargetUserId, userId));

        // 按班级匹配（学生：选课班级；教师：授课班级）
        Set<String> classIds = new HashSet<>();
        if ("student".equals(role)) {
            StudentInfo student = studentInfoService.getOne(new LambdaQueryWrapper<StudentInfo>().eq(StudentInfo::getUserId, userId));
            if (student != null) {
                List<Enrollment> enrollments = enrollmentService.list(new LambdaQueryWrapper<Enrollment>().eq(Enrollment::getStudentId, student.getStudentId()));
                enrollments.forEach(e -> classIds.add(e.getClassId()));
            }
        } else if ("teacher".equals(role)) {
            TeacherInfo teacher = teacherInfoService.getOne(new LambdaQueryWrapper<TeacherInfo>().eq(TeacherInfo::getUserId, userId));
            if (teacher != null) {
                List<CourseClass> classes = courseClassService.list(new LambdaQueryWrapper<CourseClass>().eq(CourseClass::getTeacherId, teacher.getTeacherId()));
                classes.forEach(c -> classIds.add(c.getClassId()));
            }
        }

        if (!classIds.isEmpty()) {
            wrapper.and(w -> w.isNull(Notification::getTargetClassId).or().in(Notification::getTargetClassId, classIds));
        } else {
            wrapper.and(w -> w.isNull(Notification::getTargetClassId));
        }

        wrapper.orderByDesc(Notification::getCreateTime);
        notificationService.page(pageInfo, wrapper);
        return R.success(pageInfo);
    }

    private void syncNotification(Notification notification, String op) {
        try {
            Map<String, Object> data = new HashMap<>();
            data.put("id", notification.getId());
            data.put("title", notification.getTitle());
            data.put("content", notification.getContent());
            data.put("sender_id", notification.getSenderId());
            data.put("sender_role", notification.getSenderRole());
            data.put("target_role", notification.getTargetRole());
            data.put("target_user_id", notification.getTargetUserId());
            data.put("target_class_id", notification.getTargetClassId());
            data.put("create_time", notification.getCreateTime());
            dataSyncService.syncToAllDatabases("notification", op, notification.getId(), data);
        } catch (Exception e) {
            log.error("同步通知失败，但不影响主库操作: {}", e.getMessage());
        }
    }
}