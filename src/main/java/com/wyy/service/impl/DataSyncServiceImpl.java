package com.wyy.service.impl;

import com.baomidou.dynamic.datasource.toolkit.DynamicDataSourceContextHolder;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.wyy.entity.LogSync;
import com.wyy.entity.SyncConflict;
import com.wyy.service.DataSyncService;
import com.wyy.service.LogSyncService;
import com.wyy.service.SyncConflictService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 数据库同步服务实现
 */
@Slf4j
@Service
public class DataSyncServiceImpl implements DataSyncService {

    @Autowired
    private LogSyncService logSyncService;
    
    @Autowired
    private SyncConflictService syncConflictService;
    
    @Autowired
    private JdbcTemplate jdbcTemplate;
    
    private final ObjectMapper objectMapper = new ObjectMapper();

    private volatile long autoRetryIntervalMinutes = 10;
    
    // 主数据库标识
    private static final String PRIMARY_DB = "mysql";
    // 从数据库列表
    private static final List<String> SECONDARY_DBS = Arrays.asList("sqlserver", "postgresql");
    
    /**
     * 同步数据到所有从数据库(异步执行)
     */
    @Override
    @Async
    public void syncToAllDatabases(String tableName, String operation, String primaryKey, Map<String, Object> data) {
        log.info("开始同步数据到所有数据库: table={}, operation={}, primaryKey={}", tableName, operation, primaryKey);
        
        Map<String, Object> normalizedData = normalizeData(tableName, primaryKey, data);

        for (String targetDb : SECONDARY_DBS) {
            try {
                // 记录同步日志
                LogSync logSync = createSyncLog(tableName, operation, primaryKey, normalizedData, targetDb);
                logSyncService.save(logSync);
                
                // 执行同步
                boolean success = syncToDatabase(targetDb, tableName, operation, primaryKey, normalizedData);
                
                // 更新日志状态与时间
                if (success) {
                    logSync.setSyncStatus("success");
                    logSync.setLastError(null);
                } else {
                    logSync.setSyncStatus("failed");
                    logSync.setRetryCount(0);
                    logSync.setLastError("同步执行失败，详情见从库日志或冲突记录");
                }
                logSync.setUpdateTime(LocalDateTime.now());
                logSyncService.updateById(logSync);
                
            } catch (Exception e) {
                log.error("同步到{}失败: {}", targetDb, e.getMessage(), e);
            }
        }
    }
    
    /**
     * 同步单条记录到指定数据库
     */
    @Override
    @Transactional
    public boolean syncToDatabase(String targetDb, String tableName, String operation, String primaryKey, Map<String, Object> data) {
        log.info("同步数据到{}: table={}, operation={}, primaryKey={}", targetDb, tableName, operation, primaryKey);
        
        try {
            Map<String, Object> normalizedData = normalizeData(tableName, primaryKey, data);
            String sql = buildSql(targetDb, tableName, operation, primaryKey, normalizedData);
            
            if (sql == null || sql.isEmpty()) {
                log.warn("无法构建SQL语句: targetDb={}, table={}, operation={}", targetDb, tableName, operation);
                return false;
            }
            
            // 切换数据源并执行SQL
            List<Object> params = buildSqlParams(operation, tableName, normalizedData);
            int affected;
            if ("INSERT".equalsIgnoreCase(operation) && isIdentityInsertTable(tableName) && "sqlserver".equalsIgnoreCase(targetDb)) {
                affected = executeInsertWithIdentity(targetDb, tableName, sql, params);
            } else {
                affected = executeSqlOnDataSource(targetDb, sql, params);
            }
            
            log.info("同步完成: targetDb={}, affected={}", targetDb, affected);
            return affected > 0 || "DELETE".equalsIgnoreCase(operation);
            
        } catch (Exception e) {
            log.error("同步失败: targetDb={}, error={}", targetDb, e.getMessage(), e);
            
            // 记录冲突
            recordConflict(targetDb, tableName, operation, primaryKey, data, e.getMessage());
            return false;
        }
    }
    
    /**
     * 重试失败的同步任务
     */
    @Override
    @Transactional
    public boolean retrySync(String logId) {
        LogSync logSync = logSyncService.getById(Long.parseLong(logId));
        if (logSync == null) {
            log.warn("同步日志不存在: logId={}", logId);
            return false;
        }
        
        if (!"failed".equalsIgnoreCase(logSync.getSyncStatus())) {
            log.warn("只能重试失败的任务: logId={}, status={}", logId, logSync.getSyncStatus());
            return false;
        }
        
        // 增加重试次数并更新时间
        logSync.setRetryCount(logSync.getRetryCount() + 1);
        logSync.setSyncStatus("pending");
        logSync.setUpdateTime(LocalDateTime.now());
        logSyncService.updateById(logSync);
        
        try {
            Map<String, Object> data;
            if ("DELETE".equalsIgnoreCase(logSync.getAction())) {
                data = Collections.singletonMap(getPrimaryKeyColumn(logSync.getTableName()), logSync.getRecordId());
            } else {
                data = loadSourceData(logSync.getTableName(), logSync.getRecordId());
            }
            
            // 执行同步
            boolean success = syncToDatabase(
                logSync.getTargetDb(), 
                logSync.getTableName(), 
                logSync.getAction(), 
                logSync.getRecordId(), 
                data
            );
            
            // 更新状态
            if (success) {
                logSync.setSyncStatus("success");
            } else {
                logSync.setSyncStatus("failed");
            }
            logSync.setUpdateTime(LocalDateTime.now());
            logSyncService.updateById(logSync);
            
            return success;
            
        } catch (Exception e) {
            log.error("重试同步失败: logId={}, error={}", logId, e.getMessage(), e);
            logSync.setSyncStatus("failed");
            logSync.setLastError(e.getMessage());
            logSync.setUpdateTime(LocalDateTime.now());
            logSyncService.updateById(logSync);
            return false;
        }
    }

    @Override
    public void retryFailedTasks() {
        List<LogSync> failed = logSyncService.list(
                new LambdaQueryWrapper<LogSync>().eq(LogSync::getSyncStatus, "failed"));
        for (LogSync logSync : failed) {
            try {
                retrySync(String.valueOf(logSync.getId()));
            } catch (Exception e) {
                log.error("自动重试失败, logId={}, error={}", logSync.getId(), e.getMessage());
            }
        }
    }

    @Override
    public void setAutoRetryIntervalMinutes(long minutes) {
        if (minutes < 1) {
            minutes = 1; // 不少于1分钟
        }
        this.autoRetryIntervalMinutes = minutes;
    }

    @Override
    public long getAutoRetryIntervalMinutes() {
        return autoRetryIntervalMinutes;
    }
    
    /**
     * 创建同步日志
     */
    private LogSync createSyncLog(String tableName, String operation, String primaryKey, 
                                   Map<String, Object> data, String targetDb) {
        LogSync logSync = new LogSync();
        logSync.setTableName(tableName);
        logSync.setAction(operation);
        logSync.setRecordId(primaryKey);
        logSync.setSourceDb(PRIMARY_DB);
        logSync.setTargetDb(targetDb);
        logSync.setSyncStatus("pending");
        logSync.setRetryCount(0);
        logSync.setConflictFlag(false);
        
        // 补充时间字段，便于前端展示
        logSync.setCreateTime(LocalDateTime.now());
        logSync.setUpdateTime(logSync.getCreateTime());
        return logSync;
    }
    
    /**
     * 记录同步冲突
     */
    private void recordConflict(String targetDb, String tableName, String operation, 
                                String primaryKey, Map<String, Object> data, String errorMessage) {
        try {
            SyncConflict conflict = new SyncConflict();
            conflict.setTableName(tableName);
            conflict.setRecordId(primaryKey);
            conflict.setSourceDb(PRIMARY_DB);
            conflict.setTargetDb(targetDb);
            conflict.setConflictType("sync_error");
            conflict.setSourceSnapshot(objectMapper.writeValueAsString(data));
            conflict.setTargetSnapshot(errorMessage); // 临时使用此字段存储错误信息
            conflict.setStatus("pending");
            conflict.setCreateTime(LocalDateTime.now());
            conflict.setUpdateTime(conflict.getCreateTime());
            
            syncConflictService.save(conflict);
            log.info("已记录同步冲突: table={}, recordId={}, targetDb={}", tableName, primaryKey, targetDb);
            
        } catch (Exception e) {
            log.error("记录冲突失败: {}", e.getMessage(), e);
        }
    }
    
    /**
     * 构建SQL语句
     */
    private String buildSql(String targetDb, String tableName, String operation, 
                           String primaryKey, Map<String, Object> data) {
        
        String primaryKeyColumn = getPrimaryKeyColumn(tableName);
        
        switch (operation.toUpperCase()) {
            case "INSERT":
                return buildInsertSql(tableName, data);
            case "UPDATE":
                return buildUpdateSql(tableName, primaryKeyColumn, primaryKey, data);
            case "DELETE":
                return buildDeleteSql(tableName, primaryKeyColumn, primaryKey);
            default:
                log.warn("不支持的操作类型: {}", operation);
                return null;
        }
    }
    
    /**
     * 构建INSERT语句
     */
    private String buildInsertSql(String tableName, Map<String, Object> data) {
        if (data == null || data.isEmpty()) {
            return null;
        }
        
        List<String> columns = new ArrayList<>(data.keySet());
        String columnStr = String.join(", ", columns);
        String placeholders = columns.stream().map(c -> "?").collect(Collectors.joining(", "));
        
        return String.format("INSERT INTO %s (%s) VALUES (%s)", tableName, columnStr, placeholders);
    }
    
    /**
     * 构建UPDATE语句
     */
    private String buildUpdateSql(String tableName, String primaryKeyColumn, String primaryKey, Map<String, Object> data) {
        if (data == null || data.isEmpty()) {
            return null;
        }
        
        String setClause = data.keySet().stream()
            .filter(col -> !col.equals(primaryKeyColumn))
            .map(col -> col + " = ?")
            .collect(Collectors.joining(", "));
        
        return String.format("UPDATE %s SET %s WHERE %s = ?", tableName, setClause, primaryKeyColumn);
    }
    
    /**
     * 构建DELETE语句
     */
    private String buildDeleteSql(String tableName, String primaryKeyColumn, String primaryKey) {
        return String.format("DELETE FROM %s WHERE %s = ?", tableName, primaryKeyColumn);
    }
    
    /**
     * 获取表的主键列名
     */
    private String getPrimaryKeyColumn(String tableName) {
        Map<String, String> primaryKeys = new HashMap<>();
        primaryKeys.put("departments", "id");
        primaryKeys.put("users", "user_id");
        primaryKeys.put("student_info", "student_id");
        primaryKeys.put("teacher_info", "teacher_id");
        primaryKeys.put("courses", "course_id");
        primaryKeys.put("course_class", "class_id");
        primaryKeys.put("enrollments", "enrollment_id");
        primaryKeys.put("scores", "score_id");
        primaryKeys.put("notification", "id");
        primaryKeys.put("logs_sync", "id");
        primaryKeys.put("sync_conflict", "id");
        
        return primaryKeys.getOrDefault(tableName, "id");
    }

    /**
     * 规范化数据，确保包含主键并保持插入顺序
     */
    private Map<String, Object> normalizeData(String tableName, String primaryKey, Map<String, Object> data) {
        Map<String, Object> ordered = new LinkedHashMap<>();
        if (data != null) {
            data.forEach(ordered::put);
        }
        ordered.putIfAbsent(getPrimaryKeyColumn(tableName), primaryKey);
        return ordered;
    }

    /**
     * 为SQL构建参数列表
     */
    private List<Object> buildSqlParams(String operation, String tableName, Map<String, Object> data) {
        List<Object> params = new ArrayList<>();
        String primaryKeyColumn = getPrimaryKeyColumn(tableName);

        if ("INSERT".equalsIgnoreCase(operation)) {
            params.addAll(data.values());
        } else if ("UPDATE".equalsIgnoreCase(operation)) {
            data.forEach((key, value) -> {
                if (!key.equals(primaryKeyColumn)) {
                    params.add(value);
                }
            });
            params.add(data.get(primaryKeyColumn));
        } else if ("DELETE".equalsIgnoreCase(operation)) {
            params.add(data.get(primaryKeyColumn));
        }
        return params;
    }

    /**
     * 从主库加载最新数据用于重试
     */
    private Map<String, Object> loadSourceData(String tableName, String primaryKey) {
        try {
            String primaryKeyColumn = getPrimaryKeyColumn(tableName);
            return jdbcTemplate.queryForMap(
                "SELECT * FROM " + tableName + " WHERE " + primaryKeyColumn + " = ?",
                primaryKey
            );
        } catch (Exception e) {
            log.warn("加载源数据失败，使用主键占位: table={}, pk={}, error={}", tableName, primaryKey, e.getMessage());
            return Collections.singletonMap(getPrimaryKeyColumn(tableName), primaryKey);
        }
    }
    
    /**
     * 在指定数据源上执行SQL
     */
    private int executeSqlOnDataSource(String targetDb, String sql, List<Object> params) {
        log.info("执行SQL: db={}, sql={}, params={}", targetDb, sql, params);

        DynamicDataSourceContextHolder.push(targetDb);
        try {
            return jdbcTemplate.update(sql, params.toArray());
        } catch (DataAccessException e) {
            log.error("执行SQL失败: db={}, error={}", targetDb, e.getMessage(), e);
            throw new RuntimeException("同步执行失败: " + e.getMessage(), e);
        } finally {
            DynamicDataSourceContextHolder.poll();
        }
    }

    /**
     * 在SQL Server上执行需要显式指定主键的INSERT（IDENTITY_INSERT）。
     */
    private int executeInsertWithIdentity(String targetDb, String tableName, String sql, List<Object> params) {
        log.info("执行IDENTITY_INSERT: db={}, table={}, sql={}, params={}", targetDb, tableName, sql, params);

        DynamicDataSourceContextHolder.push(targetDb);
        String enable = String.format("SET IDENTITY_INSERT %s ON", tableName);
        String disable = String.format("SET IDENTITY_INSERT %s OFF", tableName);
        try {
            jdbcTemplate.update(enable);
            int affected = jdbcTemplate.update(sql, params.toArray());
            jdbcTemplate.update(disable);
            return affected;
        } catch (DataAccessException e) {
            log.error("IDENTITY_INSERT 失败: db={}, table={}, error={}", targetDb, tableName, e.getMessage(), e);
            throw new RuntimeException("同步执行失败: " + e.getMessage(), e);
        } finally {
            try {
                jdbcTemplate.update(disable);
            } catch (Exception ignore) {
                // ignore
            }
            DynamicDataSourceContextHolder.poll();
        }
    }

    private boolean isIdentityInsertTable(String tableName) {
        // 仅对需要显式写入自增主键的SQLServer表启用，当前仅 departments(id 自增)
        return "departments".equalsIgnoreCase(tableName);
    }
}
