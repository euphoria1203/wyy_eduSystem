package com.wyy.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;

/**
 * 课程开班表
 */
@Data
@TableName("course_class")
public class CourseClass implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.ASSIGN_ID)
    private String classId;

    private String courseId;

    private String teacherId;

    private String semester;

    private Integer capacity;

    private String status; // 'not_started', 'selectable', 'in_progress', 'finished'
}

