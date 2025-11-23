package com.wyy.dto;

import lombok.Data;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 班级学生视图对象
 */
@Data
public class ClassStudentVO implements Serializable {
    
    private static final long serialVersionUID = 1L;

    // 选课信息
    private String enrollmentId;
    private LocalDateTime selectTime;

    // 学生信息
    private String studentId;
    private String studentNo;
    private String studentName;

    // 成绩信息
    private String scoreId;
    private BigDecimal usualScore;
    private BigDecimal finalScore;
    private BigDecimal totalScore;
}
