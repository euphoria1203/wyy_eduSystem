package com.wyy.dto;

import lombok.Data;
import java.io.Serializable;

/**
 * 教师课程视图对象
 */
@Data
public class TeacherCourseVO implements Serializable {
    
    private static final long serialVersionUID = 1L;

    // 课程班级信息
    private String classId;
    private String courseId;
    private String teacherId;
    private String semester;
    private Integer capacity;
    private String status;
    private String scheduleTime;
    private String location;

    // 课程信息
    private String courseName;
    private Integer credits;

    // 统计信息
    private Integer enrolledCount; // 已选课人数
}
