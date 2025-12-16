package com.wyy.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 成绩表
 */
@Data
@TableName("scores")
public class Score implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.ASSIGN_ID)
    private String scoreId;

    private String enrollmentId;

    private BigDecimal usualScore;

    private BigDecimal finalScore;

    private BigDecimal totalScore;

    private LocalDateTime submitTime;

    /**
     * 成绩占比（前端传入，不落库）
     */
    @com.baomidou.mybatisplus.annotation.TableField(exist = false)
    private BigDecimal usualWeight;

    @com.baomidou.mybatisplus.annotation.TableField(exist = false)
    private BigDecimal finalWeight;
}

