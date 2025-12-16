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
    private String classId; // 课程班级ID

    private String courseId;    // 课程ID

    private String teacherId;   // 教师ID

    private String semester;    // 学期，如：2023-2024-1

    private Integer capacity;   // 课程容量

    private String status; // 'not_started', 'selectable', 'in_progress', 'finished'

    /**
     * 上课时间，格式如：1-1,3-2 (周一第1节，周三第2节)
     * 1-5代表周一到周五
     * 1-5代表第1-5节（上午1,2，下午3,4，晚上5）
     */
    private String scheduleTime;

    /**
     * 上课地点
     */
    private String location;

    @com.baomidou.mybatisplus.annotation.TableField(exist = false)
    private String courseName;

    @com.baomidou.mybatisplus.annotation.TableField(exist = false)
    private String teacherName;

    @com.baomidou.mybatisplus.annotation.TableField(exist = false)
    private String teacherNo;
}

