package com.wyy.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 通知公告表
 */
@Data
@TableName("notification")
public class Notification implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.ASSIGN_ID)
    private String id;

    private String title;

    private String content;

    private String senderId;

    private String senderRole; // admin/teacher

    private String targetRole; // student/teacher/all

    private String targetUserId; // optional, for single user

    private String targetClassId; // optional, for class based notifications

    private LocalDateTime createTime;
}