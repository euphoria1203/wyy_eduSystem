package com.wyy.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 跨库同步日志表
 */
@Data
@TableName("logs_sync")
public class LogSync implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.AUTO)
    private Long id;

    private String tableName;

    private String recordId;

    private String action; // 'INSERT','UPDATE','DELETE'

    private String syncStatus; // 'pending','success','failed'

    private LocalDateTime updateTime;
}

