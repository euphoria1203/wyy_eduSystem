package com.wyy.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.common.R;
import com.wyy.entity.SyncConflict;
import com.wyy.service.SyncConflictService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 同步冲突管理
 */
@Slf4j
@RestController
@RequestMapping("/syncConflict")
public class SyncConflictController {

    @Autowired
    private SyncConflictService syncConflictService;

    @PostMapping
    public R<String> save(@RequestBody SyncConflict conflict) {
        log.info("新增冲突记录: {}", conflict);
        syncConflictService.save(conflict);
        return R.success("新增冲突记录成功");
    }

    @PutMapping
    public R<String> update(@RequestBody SyncConflict conflict) {
        log.info("更新冲突记录: {}", conflict);
        syncConflictService.updateById(conflict);
        return R.success("更新冲突记录成功");
    }

    @GetMapping("/{id}")
    public R<SyncConflict> getById(@PathVariable Long id) {
        return R.success(syncConflictService.getById(id));
    }

    @DeleteMapping("/{id}")
    public R<String> delete(@PathVariable Long id) {
        syncConflictService.removeById(id);
        return R.success("删除冲突记录成功");
    }

    @GetMapping("/list")
    public R<List<SyncConflict>> list() {
        return R.success(syncConflictService.list());
    }

    @GetMapping("/page")
    public R<Page<SyncConflict>> page(int page,
                                      int pageSize,
                                      String tableName,
                                      String status,
                                      String sourceDb,
                                      String targetDb) {
        Page<SyncConflict> pageInfo = new Page<>(page, pageSize);
        LambdaQueryWrapper<SyncConflict> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(StringUtils.hasText(tableName), SyncConflict::getTableName, tableName);
        wrapper.eq(StringUtils.hasText(status), SyncConflict::getStatus, status);
        wrapper.eq(StringUtils.hasText(sourceDb), SyncConflict::getSourceDb, sourceDb);
        wrapper.eq(StringUtils.hasText(targetDb), SyncConflict::getTargetDb, targetDb);
        wrapper.orderByDesc(SyncConflict::getCreateTime);
        syncConflictService.page(pageInfo, wrapper);
        return R.success(pageInfo);
    }
}
