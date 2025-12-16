package com.wyy.controller;

import com.wyy.common.R;
import com.wyy.service.DataSourceHealthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;
import java.util.function.Supplier;

/**
 * 基础诊断接口，用于快速确认多数据源连通性。
 */
@RestController
@RequestMapping("/diagnostics")
public class DiagnosticsController {

    private final DataSourceHealthService dataSourceHealthService;

    @Autowired
    public DiagnosticsController(DataSourceHealthService dataSourceHealthService) {
        this.dataSourceHealthService = dataSourceHealthService;
    }

    @GetMapping("/datasources")
    public R<Map<String, Object>> checkDataSources() {
        Map<String, Object> result = new HashMap<>();
        result.put("mysql", runCheck(dataSourceHealthService::pingMysql));
        result.put("sqlserver", runCheck(dataSourceHealthService::pingSqlServer));
        result.put("postgresql", runCheck(dataSourceHealthService::pingPostgresql));
        return R.success(result);
    }

    private Map<String, Object> runCheck(Supplier<Boolean> supplier) {
        Map<String, Object> status = new HashMap<>();
        try {
            boolean ok = Boolean.TRUE.equals(supplier.get());
            status.put("ok", ok);
            status.put("message", ok ? "connected" : "query failed");
        } catch (Exception ex) {
            status.put("ok", false);
            status.put("message", ex.getMessage());
        }
        return status;
    }
}
