package com.wyy.service;

import com.baomidou.dynamic.datasource.annotation.DS;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

/**
 * 简单的数据源连通性检测服务。
 */
@Service
public class DataSourceHealthService {

    private final JdbcTemplate jdbcTemplate;

    @Autowired
    public DataSourceHealthService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @DS("mysql")
    public boolean pingMysql() {
        return executeSimpleQuery();
    }

    @DS("sqlserver")
    public boolean pingSqlServer() {
        return executeSimpleQuery();
    }

    @DS("postgresql")
    public boolean pingPostgresql() {
        return executeSimpleQuery();
    }

    private boolean executeSimpleQuery() {
        Integer result = jdbcTemplate.queryForObject("SELECT 1", Integer.class);
        return result != null && result == 1;
    }
}
