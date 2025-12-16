package com.wyy.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;

/**
 * 学生信息表
 */
@Data
@TableName("student_info")
public class StudentInfo implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.ASSIGN_ID)
    private String studentId;

    private String userId;

    private String studentNo;

    private String name;

    private String gender; // 'male','female'

    private Integer departmentId;

    private Integer enrollmentYear;

    private String major;

    private String className;

    @com.baomidou.mybatisplus.annotation.TableField(exist = false)
    private String username;

    @com.baomidou.mybatisplus.annotation.TableField(exist = false)
    private String password;

    @com.baomidou.mybatisplus.annotation.TableField(exist = false)
    private String departmentName;
}

