package com.wyy.entity;

import com.baomidou.mybatisplus.annotation.FieldFill;
import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 冲突记录表：用于记录跨库同步时发现的数据冲突。
 */
@Data
@TableName("sync_conflict")
public class SyncConflict implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.ASSIGN_ID)
    private Long id;

    private Long logId;

    private String tableName;

    private String recordId;

    private String sourceDb;

    private String targetDb;

    private String conflictType; // schema_mismatch/data_version/etc

    private String sourceSnapshot;

    private String targetSnapshot;

    private String status; // pending/resolved/ignored

    private String resolutionStrategy; // prefer_source/prefer_target/manual

    private String resolvedBy;

    private LocalDateTime resolvedAt;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
