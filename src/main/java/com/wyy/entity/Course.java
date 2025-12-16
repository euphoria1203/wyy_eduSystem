package com.wyy.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;

/**
 * 课程表
 */
@Data
@TableName("courses")
public class Course implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.ASSIGN_ID)
    private String courseId;

    private String courseName;

    private Integer credits;

    private Integer departmentId;

    private String createTeacher;

    private String description;

    @com.baomidou.mybatisplus.annotation.TableField(exist = false)
    private String departmentName;
}

