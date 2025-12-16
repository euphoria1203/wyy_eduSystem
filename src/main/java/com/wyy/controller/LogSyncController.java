package com.wyy.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.common.R;
import com.wyy.entity.LogSync;
import com.wyy.service.DataSyncService;
import com.wyy.service.LogSyncService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 同步日志管理
 */
@Slf4j
@RestController
@RequestMapping("/logSync")
public class LogSyncController {

    @Autowired
    private LogSyncService logSyncService;
    @Autowired
    private DataSyncService dataSyncService;

    /**
     * 新增同步日志
     */
    @PostMapping
    public R<String> save(@RequestBody LogSync logSync) {
        log.info("新增同步日志：{}", logSync);
        logSyncService.save(logSync);
        return R.success("新增同步日志成功");
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public R<Page<LogSync>> page(int page,
                                 int pageSize,
                                 String tableName,
                                 String action,
                                 String syncStatus,
                                 String sourceDb,
                                 String targetDb,
                                 Boolean conflictFlag) {
        log.info("page = {}, pageSize = {}, tableName = {}, action = {}, syncStatus = {}, sourceDb = {}, targetDb = {}, conflictFlag = {}",
                page, pageSize, tableName, action, syncStatus, sourceDb, targetDb, conflictFlag);

        Page<LogSync> pageInfo = new Page<>(page, pageSize);

        LambdaQueryWrapper<LogSync> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(StringUtils.hasText(tableName), LogSync::getTableName, tableName);
        queryWrapper.eq(StringUtils.hasText(action), LogSync::getAction, action);
        queryWrapper.eq(StringUtils.hasText(syncStatus), LogSync::getSyncStatus, syncStatus);
        queryWrapper.eq(StringUtils.hasText(sourceDb), LogSync::getSourceDb, sourceDb);
        queryWrapper.eq(StringUtils.hasText(targetDb), LogSync::getTargetDb, targetDb);
        queryWrapper.eq(conflictFlag != null, LogSync::getConflictFlag, conflictFlag);
        queryWrapper.orderByDesc(LogSync::getUpdateTime);

        logSyncService.page(pageInfo, queryWrapper);

        return R.success(pageInfo);
    }

    @PostMapping("/retry/{id}")
    public R<String> retry(@PathVariable String id) {
        dataSyncService.retrySync(id);
        return R.success("ok");
    }

    /**
     * 根据id查询同步日志
     */
    @GetMapping("/{id}")
    public R<LogSync> getById(@PathVariable Long id) {
        log.info("根据id查询同步日志：{}", id);
        LogSync logSync = logSyncService.getById(id);
        return R.success(logSync);
    }

    /**
     * 修改同步日志
     */
    @PutMapping
    public R<String> update(@RequestBody LogSync logSync) {
        log.info("修改同步日志：{}", logSync);
        logSyncService.updateById(logSync);
        return R.success("修改同步日志成功");
    }

    /**
     * 删除同步日志
     */
    @DeleteMapping("/{id}")
    public R<String> delete(@PathVariable Long id) {
        log.info("删除同步日志：{}", id);
        logSyncService.removeById(id);
        return R.success("删除同步日志成功");
    }

    /**
     * 查询所有同步日志
     */
    @GetMapping("/list")
    public R<List<LogSync>> list() {
        List<LogSync> list = logSyncService.list();
        return R.success(list);
    }
}

