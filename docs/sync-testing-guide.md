# 多数据库同步功能测试指南

## 前置条件
- 确保MySQL、SQL Server、PostgreSQL三个数据库都已启动
- 确保所有数据库都已执行schema更新脚本(包含logs_sync和sync_conflicts表)
- 确保application.yml中配置了正确的数据库连接信息

## 快速测试步骤

### 1. 启动应用
```bash
mvn spring-boot:run
```

查看启动日志,确认三个数据源都连接成功。

### 2. 测试诊断接口(验证数据库连接)
```bash
curl http://localhost:8080/api/diagnostics/health
```

预期响应:
```json
{
  "code": 1,
  "msg": null,
  "data": {
    "mysql": "OK",
    "sqlserver": "OK", 
    "postgresql": "OK"
  }
}
```

### 3. 测试选课同步

#### 3.1 执行选课操作
```bash
curl -X POST http://localhost:8080/studentPortal/enroll \
  -H "Content-Type: application/json" \
  -d '{"studentId":"2023001","classId":"CLS001"}'
```

#### 3.2 查看同步日志
```bash
curl "http://localhost:8080/admin/sync/logs?tableName=enrollments&page=1&pageSize=10"
```

#### 3.3 验证数据是否同步到所有数据库
- MySQL: `SELECT * FROM enrollments WHERE student_id='2023001'`
- SQL Server: `SELECT * FROM enrollments WHERE student_id='2023001'`
- PostgreSQL: `SELECT * FROM enrollments WHERE student_id='2023001'`

### 4. 测试退课同步

#### 4.1 获取enrollment_id
从上一步的选课结果或数据库中获取enrollment_id

#### 4.2 执行退课操作
```bash
curl -X DELETE http://localhost:8080/studentPortal/enroll/{enrollment_id}
```

#### 4.3 验证删除是否同步
检查三个数据库中的记录是否都已删除。

### 5. 测试成绩同步

#### 5.1 录入成绩
```bash
curl -X POST http://localhost:8080/teacherPortal/score \
  -H "Content-Type: application/json" \
  -d '{
    "enrollmentId":"E001",
    "usualScore":85.5,
    "finalScore":92.0,
    "usualWeight":0.4,
    "finalWeight":0.6
  }'
```

#### 5.2 查看同步日志
```bash
curl "http://localhost:8080/admin/sync/logs?tableName=scores"
```

#### 5.3 验证成绩数据同步
检查三个数据库中scores表的数据是否一致。

### 6. 查看同步统计
```bash
curl http://localhost:8080/admin/sync/stats
```

预期看到类似输出:
```json
{
  "code": 1,
  "data": {
    "total": 12,
    "pending": 0,
    "completed": 10,
    "failed": 2,
    "conflicts": 0
  }
}
```

### 7. 测试失败重试

#### 7.1 模拟失败场景
停止SQL Server或PostgreSQL服务

#### 7.2 执行选课操作
会看到部分同步失败的日志

#### 7.3 重启数据库服务

#### 7.4 批量重试失败任务
```bash
curl -X POST "http://localhost:8080/admin/sync/retryFailed?limit=10"
```

#### 7.5 查看重试结果
```bash
curl "http://localhost:8080/admin/sync/logs?syncStatus=failed"
```

### 8. 查看同步冲突
```bash
curl "http://localhost:8080/admin/conflicts?status=pending"
```

## 验证要点

### ✅ 成功标准
1. 三个数据库连接健康检查都返回OK
2. 选课操作后,三个数据库的enrollments表数据一致
3. 退课操作后,三个数据库的记录都被删除
4. 成绩录入后,三个数据库的scores表数据一致
5. logs_sync表正确记录了所有同步操作
6. 失败的同步可以通过重试成功

### ❌ 可能的问题
1. **连接失败**: 检查数据库服务是否启动,配置是否正确
2. **同步状态一直pending**: 检查@EnableAsync是否生效
3. **主键冲突**: 检查数据库表结构是否一致
4. **外键约束错误**: 确保关联数据已存在

## SQL验证脚本

### 验证选课数据一致性
```sql
-- MySQL
SELECT COUNT(*) as mysql_count FROM enrollments;

-- SQL Server  
SELECT COUNT(*) as sqlserver_count FROM enrollments;

-- PostgreSQL
SELECT COUNT(*) as postgresql_count FROM enrollments;
```

### 查看同步日志
```sql
-- 查看最近的同步记录
SELECT 
    id,
    table_name,
    action,
    target_db,
    sync_status,
    create_time,
    retry_count
FROM logs_sync 
ORDER BY create_time DESC 
LIMIT 20;
```

### 查看失败的同步
```sql
SELECT 
    id,
    table_name,
    action,
    target_db,
    sync_status,
    retry_count,
    last_error,
    create_time
FROM logs_sync 
WHERE sync_status = 'failed'
ORDER BY create_time DESC;
```

### 查看冲突记录
```sql
SELECT 
    id,
    table_name,
    record_id,
    conflict_type,
    status,
    create_time
FROM sync_conflict 
WHERE status = 'pending'
ORDER BY create_time DESC;
```

## 性能测试

### 压力测试选课同步
```bash
# 使用ab工具进行压力测试
ab -n 100 -c 10 -p enroll.json -T application/json \
   http://localhost:8080/studentPortal/enroll

# enroll.json内容:
# {"studentId":"2023001","classId":"CLS001"}
```

观察:
- 响应时间
- 同步延迟
- 失败率
- CPU和内存使用

## 日志监控

### 查看应用日志
```bash
tail -f logs/application.log | grep -E "同步|sync|Sync"
```

关键日志:
- "开始同步数据到所有数据库"
- "同步完成: targetDb={}"
- "同步失败: targetDb={}"
- "已触发XXX同步"

## 清理测试数据

```sql
-- 清理选课记录
DELETE FROM enrollments WHERE student_id LIKE '2023%';

-- 清理成绩记录
DELETE FROM scores WHERE enrollment_id IN (
    SELECT enrollment_id FROM enrollments WHERE student_id LIKE '2023%'
);

-- 清理同步日志(可选)
DELETE FROM logs_sync WHERE timestamp < DATE_SUB(NOW(), INTERVAL 7 DAY);
```

## 下一步

测试通过后,可以继续实现:
1. 定时全量同步任务
2. 冲突自动解决策略
3. 同步监控和告警
4. 管理员UI界面
