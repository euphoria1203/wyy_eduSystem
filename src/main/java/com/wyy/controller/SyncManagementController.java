package com.wyy.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.common.R;
import com.wyy.entity.LogSync;
import com.wyy.service.DataSyncService;
import com.wyy.service.LogSyncService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 数据同步管理控制器
 */
@Slf4j
@RestController
@RequestMapping("/admin/sync")
public class SyncManagementController {

    @Autowired
    private LogSyncService logSyncService;

    @Autowired
    private DataSyncService dataSyncService;

    /**
     * 查询同步日志列表
     */
    @GetMapping("/logs")
    public R<Page<LogSync>> getSyncLogs(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize,
            @RequestParam(required = false) String syncStatus,
            @RequestParam(required = false) String targetDb,
            @RequestParam(required = false) String tableName) {
        
        log.info("查询同步日志: page={}, pageSize={}, syncStatus={}, targetDb={}, tableName={}", 
                 page, pageSize, syncStatus, targetDb, tableName);
        
        Page<LogSync> pageInfo = new Page<>(page, pageSize);
        LambdaQueryWrapper<LogSync> queryWrapper = new LambdaQueryWrapper<>();
        
        if (syncStatus != null && !syncStatus.isEmpty()) {
            queryWrapper.eq(LogSync::getSyncStatus, syncStatus);
        }
        if (targetDb != null && !targetDb.isEmpty()) {
            queryWrapper.eq(LogSync::getTargetDb, targetDb);
        }
        if (tableName != null && !tableName.isEmpty()) {
            queryWrapper.eq(LogSync::getTableName, tableName);
        }
        
        queryWrapper.orderByDesc(LogSync::getCreateTime);
        
        logSyncService.page(pageInfo, queryWrapper);
        
        return R.success(pageInfo);
    }

    /**
     * 重试失败的同步任务
     */
    @PostMapping("/retry/{logId}")
    public R<String> retrySync(@PathVariable String logId) {
        log.info("重试同步任务: logId={}", logId);
        
        boolean success = dataSyncService.retrySync(logId);
        
        if (success) {
            return R.success("重试成功");
        } else {
            return R.error("重试失败");
        }
    }

    /**
     * 批量重试失败的同步任务
     */
    @PostMapping("/retryFailed")
    public R<String> retryFailedSyncs(
            @RequestParam(required = false) String targetDb,
            @RequestParam(required = false, defaultValue = "10") int limit) {
        
        log.info("批量重试失败任务: targetDb={}, limit={}", targetDb, limit);
        
        LambdaQueryWrapper<LogSync> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(LogSync::getSyncStatus, "failed");
        
        if (targetDb != null && !targetDb.isEmpty()) {
            queryWrapper.eq(LogSync::getTargetDb, targetDb);
        }
        
        queryWrapper.orderByAsc(LogSync::getCreateTime);
        queryWrapper.last("LIMIT " + limit);
        
        List<LogSync> failedLogs = logSyncService.list(queryWrapper);
        
        int successCount = 0;
        for (LogSync log : failedLogs) {
            if (dataSyncService.retrySync(String.valueOf(log.getId()))) {
                successCount++;
            }
        }
        
        return R.success(String.format("已重试%d条记录,成功%d条", failedLogs.size(), successCount));
    }

    /**
     * 获取同步统计信息
     */
    @GetMapping("/stats")
    public R<Object> getSyncStats() {
        log.info("查询同步统计信息");
        
        long totalCount = logSyncService.count();
        long pendingCount = logSyncService.lambdaQuery().eq(LogSync::getSyncStatus, "pending").count();
        long completedCount = logSyncService.lambdaQuery().eq(LogSync::getSyncStatus, "success").count();
        long failedCount = logSyncService.lambdaQuery().eq(LogSync::getSyncStatus, "failed").count();
        long conflictCount = logSyncService.lambdaQuery().eq(LogSync::getConflictFlag, true).count();
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("total", totalCount);
        stats.put("pending", pendingCount);
        stats.put("completed", completedCount);
        stats.put("failed", failedCount);
        stats.put("conflicts", conflictCount);
        
        return R.success(stats);
    }

    /**
     * 清理已完成的旧日志
     */
    @DeleteMapping("/cleanup")
    public R<String> cleanupOldLogs(@RequestParam(defaultValue = "30") int daysAgo) {
        log.info("清理{}天前的已完成日志", daysAgo);

        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(daysAgo);
        
        LambdaQueryWrapper<LogSync> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(LogSync::getSyncStatus, "success");
        queryWrapper.lt(LogSync::getCreateTime, cutoffDate);
        
        boolean success = logSyncService.remove(queryWrapper);
        
        if (success) {
            return R.success("清理完成");
        } else {
            return R.error("清理失败");
        }
    }
}
