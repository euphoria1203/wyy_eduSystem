package com.wyy.controller;

import com.wyy.common.R;
import com.wyy.service.DataSyncService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/**
 * 手动触发表全量同步的临时接口，用于把主库已有数据推送到从库。
 */
@Slf4j
@RestController
@RequestMapping("/admin/sync/manual")
public class ManualSyncController {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private DataSyncService dataSyncService;

    private static final Map<String, String> PK_MAP = new HashMap<>();
    static {
        PK_MAP.put("departments", "id");
        PK_MAP.put("users", "user_id");
        PK_MAP.put("student_info", "student_id");
        PK_MAP.put("teacher_info", "teacher_id");
        PK_MAP.put("courses", "course_id");
        PK_MAP.put("course_class", "class_id");
        PK_MAP.put("enrollments", "enrollment_id");
        PK_MAP.put("scores", "score_id");
        PK_MAP.put("notification", "id");
    }

    /**
     * 按表分页重放 INSERT，同步主库已有数据到从库。
     * @param table 表名（需与 PK_MAP 中键一致）
     * @param limit 每次批量大小
     * @param offset 偏移量（可多次调用翻页）
     */
    @PostMapping("/table")
    public R<String> syncTable(
            @RequestParam String table,
            @RequestParam(defaultValue = "200") int limit,
            @RequestParam(defaultValue = "0") int offset) {

        String pkCol = PK_MAP.get(table);
        if (pkCol == null) {
            return R.error("不支持的表: " + table);
        }

        String sql = String.format("SELECT * FROM %s LIMIT %d OFFSET %d", table, limit, offset);
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql);
        log.info("手动同步表{}: batch size={} offset={}", table, rows.size(), offset);

        int success = 0;
        for (Map<String, Object> row : rows) {
            String pk = Objects.toString(row.get(pkCol), "");
            try {
                Map<String, Object> sanitized = sanitizeTimestamps(row);
                dataSyncService.syncToAllDatabases(table, "INSERT", pk, sanitized);
                success++;
            } catch (Exception e) {
                log.error("手动同步失败: table={}, pk={}, err={}", table, pk, e.getMessage(), e);
            }
        }

        return R.success(String.format("表%s 批量推送完成: total=%d, success=%d, offset=%d", table, rows.size(), success, offset));
    }

    /**
     * 去除空的时间字段，让目标库使用默认值（如 current_timestamp）。
     */
    private Map<String, Object> sanitizeTimestamps(Map<String, Object> row) {
        Map<String, Object> result = new HashMap<>();
        for (Map.Entry<String, Object> entry : row.entrySet()) {
            String key = entry.getKey();
            Object value = entry.getValue();
            if (("create_time".equalsIgnoreCase(key) || "update_time".equalsIgnoreCase(key)) && value == null) {
                continue; // 跳过空的时间字段，让目标库默认值生效
            }
            result.put(key, value);
        }
        return result;
    }
}
