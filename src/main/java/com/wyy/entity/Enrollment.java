package com.wyy.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 选课表
 */
@Data
@TableName("enrollments")
public class Enrollment implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.ASSIGN_ID)
    private String enrollmentId;

    private String studentId;

    @com.baomidou.mybatisplus.annotation.TableField(exist = false)
    private String studentNo;

    private String classId;

    private LocalDateTime selectTime;

    @com.baomidou.mybatisplus.annotation.TableField(exist = false)
    private String studentName;

    @com.baomidou.mybatisplus.annotation.TableField(exist = false)
    private String courseName;

    @com.baomidou.mybatisplus.annotation.TableField(exist = false)
    private String teacherName;
}

