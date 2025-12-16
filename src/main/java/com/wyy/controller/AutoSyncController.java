package com.wyy.controller;

import com.wyy.common.R;
import com.wyy.scheduler.SyncRetryScheduler;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/autoSync")
public class AutoSyncController {

    @Autowired
    private SyncRetryScheduler scheduler;

    @GetMapping("/config")
    public R<SyncRetryScheduler.AutoRetryConfig> getConfig() {
        return R.success(scheduler.getConfig());
    }

    @PostMapping("/config")
    public R<String> update(@RequestParam boolean enabled,
                             @RequestParam(defaultValue = "5") long intervalMinutes,
                             @RequestParam(defaultValue = "20") long batchSize) {
        scheduler.updateConfig(enabled, intervalMinutes, batchSize);
        return R.success("ok");
    }
}
