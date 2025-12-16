package com.wyy.dto;

import lombok.Data;
import java.io.Serializable;
import java.math.BigDecimal;

/**
 * 班级成绩统计视图对象
 */
@Data
public class ClassScoreStatsVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private String classId;
    private String courseName;

    private Integer studentCount;
    private Integer gradedCount;

    private BigDecimal averageScore;
    private BigDecimal maxScore;
    private BigDecimal minScore;
}
