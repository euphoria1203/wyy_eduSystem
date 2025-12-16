package com.wyy.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;

/**
 * 教师信息表
 */
@Data
@TableName("teacher_info")
public class TeacherInfo implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.ASSIGN_ID)
    private String teacherId;

    private String userId;

    private String teacherNo;

    private String name;

    private String title;

    private Integer departmentId;

    private String phone;

    private String email;

    @com.baomidou.mybatisplus.annotation.TableField(exist = false)
    private String username;

    @com.baomidou.mybatisplus.annotation.TableField(exist = false)
    private String password;

    @com.baomidou.mybatisplus.annotation.TableField(exist = false)
    private String departmentName;
}

