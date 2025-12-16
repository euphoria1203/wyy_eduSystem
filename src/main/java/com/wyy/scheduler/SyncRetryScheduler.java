package com.wyy.scheduler;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.wyy.entity.LogSync;
import com.wyy.service.DataSyncService;
import com.wyy.service.LogSyncService;
import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;

@Slf4j
@Component
public class SyncRetryScheduler {

    @Autowired
    private LogSyncService logSyncService;

    @Autowired
    private DataSyncService dataSyncService;

    private volatile boolean enabled = false;
    private final AtomicLong intervalMs = new AtomicLong(300_000); // 5min default
    private final AtomicLong batchSize = new AtomicLong(20);
    private volatile long lastRun = 0;

    @Data
    public static class AutoRetryConfig {
        private boolean enabled;
        private long intervalMinutes;
        private long batchSize;
    }

    public AutoRetryConfig getConfig() {
        AutoRetryConfig cfg = new AutoRetryConfig();
        cfg.setEnabled(enabled);
        cfg.setIntervalMinutes(intervalMs.get() / 60_000);
        cfg.setBatchSize(batchSize.get());
        return cfg;
    }

    public void updateConfig(boolean enable, long intervalMinutes, long batch) {
        this.enabled = enable;
        if (intervalMinutes > 0) {
            this.intervalMs.set(intervalMinutes * 60_000);
        }
        if (batch > 0) {
            this.batchSize.set(batch);
        }
        log.info("更新自动重试配置: enabled={}, intervalMinutes={}, batchSize={}", enable, intervalMinutes, batch);
    }

    @Scheduled(fixedDelay = 60_000)
    public void retryFailed() {
        if (!enabled) return;
        long now = Instant.now().toEpochMilli();
        if (now - lastRun < intervalMs.get()) return;
        lastRun = now;

        List<LogSync> failed = logSyncService.list(
                new LambdaQueryWrapper<LogSync>()
                        .eq(LogSync::getSyncStatus, "failed")
                        .orderByAsc(LogSync::getCreateTime)
                        .last("LIMIT " + batchSize.get())
        );

        if (failed.isEmpty()) return;

        log.info("自动重试同步开始，数量:{}", failed.size());
        for (LogSync logSync : failed) {
            try {
                dataSyncService.retrySync(String.valueOf(logSync.getId()));
            } catch (Exception e) {
                log.warn("自动重试失败: logId={}, err={}", logSync.getId(), e.getMessage());
            }
        }
    }
}
