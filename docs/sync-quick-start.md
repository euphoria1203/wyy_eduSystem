# 多数据库同步 - 快速开始示例

## 场景说明
本示例演示如何使用已实现的多数据库实时同步功能。

## 前提条件
1. 三个数据库已配置并运行(MySQL, SQL Server, PostgreSQL)
2. 数据库表结构已同步
3. 应用程序已启动

## 示例1: 学生选课同步

### 步骤1: 学生选课
```bash
curl -X POST http://localhost:8080/studentPortal/enroll \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": "2023001",
    "classId": "CLS001"
  }'
```

**预期响应:**
```json
{
  "code": 1,
  "msg": "选课成功",
  "data": null
}
```

### 步骤2: 查看同步日志
```bash
curl "http://localhost:8080/admin/sync/logs?tableName=enrollments&pageSize=5"
```

**预期响应:**
```json
{
  "code": 1,
  "data": {
    "records": [
      {
        "id": 1,
        "tableName": "enrollments",
        "recordId": "E001",
        "action": "INSERT",
        "sourceDb": "mysql",
        "targetDb": "sqlserver",
        "syncStatus": "success",
        "retryCount": 0,
        "conflictFlag": false,
        "createTime": "2025-12-10T10:30:00"
      },
      {
        "id": 2,
        "tableName": "enrollments",
        "recordId": "E001",
        "action": "INSERT",
        "sourceDb": "mysql",
        "targetDb": "postgresql",
        "syncStatus": "success",
        "retryCount": 0,
        "conflictFlag": false,
        "createTime": "2025-12-10T10:30:00"
      }
    ],
    "total": 2
  }
}
```

### 步骤3: 验证数据同步
在三个数据库中验证数据:

**MySQL:**
```sql
SELECT * FROM enrollments WHERE enrollment_id = 'E001';
```

**SQL Server:**
```sql
SELECT * FROM enrollments WHERE enrollment_id = 'E001';
```

**PostgreSQL:**
```sql
SELECT * FROM enrollments WHERE enrollment_id = 'E001';
```

所有三个查询应该返回相同的数据。

## 示例2: 教师录入成绩同步

### 步骤1: 录入成绩
```bash
curl -X POST http://localhost:8080/teacherPortal/score \
  -H "Content-Type: application/json" \
  -d '{
    "enrollmentId": "E001",
    "usualScore": 85.5,
    "finalScore": 92.0,
    "usualWeight": 0.4,
    "finalWeight": 0.6
  }'
```

### 步骤2: 查看同步统计
```bash
curl http://localhost:8080/admin/sync/stats
```

**预期响应:**
```json
{
  "code": 1,
  "data": {
    "total": 4,
    "pending": 0,
    "completed": 4,
    "failed": 0,
    "conflicts": 0
  }
}
```

## 示例3: 处理同步失败

### 模拟失败场景
1. 停止SQL Server服务
2. 执行选课操作
```bash
curl -X POST http://localhost:8080/studentPortal/enroll \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": "2023002",
    "classId": "CLS002"
  }'
```

### 查看失败日志
```bash
curl "http://localhost:8080/admin/sync/logs?syncStatus=failed"
```

### 重启SQL Server服务

### 重试失败的同步
```bash
# 重试单个任务
curl -X POST http://localhost:8080/admin/sync/retry/3

# 或批量重试
curl -X POST "http://localhost:8080/admin/sync/retryFailed?limit=10"
```

## 示例4: 使用LogSyncController API

### 分页查询同步日志(带过滤)
```bash
curl "http://localhost:8080/logSync/page?page=1&pageSize=10&tableName=enrollments&syncStatus=success&targetDb=sqlserver"
```

### 按ID查询单条日志
```bash
curl http://localhost:8080/logSync/1
```

### 更新同步日志
```bash
curl -X PUT http://localhost:8080/logSync \
  -H "Content-Type: application/json" \
  -d '{
    "id": 1,
    "syncStatus": "success",
    "lastError": null
  }'
```

## 示例5: 监控和维护

### 定期检查同步健康状态
```bash
# 创建一个监控脚本
cat > monitor-sync.sh << 'EOF'
#!/bin/bash

echo "=== 同步统计 ==="
curl -s http://localhost:8080/admin/sync/stats | jq '.'

echo -e "\n=== 失败的同步 ==="
curl -s "http://localhost:8080/admin/sync/logs?syncStatus=failed&pageSize=5" | jq '.data.records'

echo -e "\n=== 冲突记录 ==="
curl -s "http://localhost:8080/admin/conflicts?status=pending&pageSize=5" | jq '.data.records'
EOF

chmod +x monitor-sync.sh
./monitor-sync.sh
```

### 定期清理旧日志
```bash
# 清理30天前的成功日志
curl -X DELETE "http://localhost:8080/admin/sync/cleanup?daysAgo=30"
```

## 常见问题排查

### Q1: 同步状态一直是pending
**检查项:**
1. 查看应用日志是否有异步任务执行
2. 确认@EnableAsync已启用
3. 检查线程池配置

### Q2: 所有同步都失败
**检查项:**
1. 验证数据库连接: `curl http://localhost:8080/api/diagnostics/health`
2. 检查目标数据库服务是否运行
3. 查看lastError字段了解具体错误

### Q3: 数据不一致
**解决方法:**
1. 查看同步日志确认同步状态
2. 检查是否有冲突记录
3. 手动重试失败的同步
4. 必要时手动修正数据

## 性能建议

### 1. 异步配置优化
在application.yml中添加:
```yaml
spring:
  task:
    execution:
      pool:
        core-size: 5
        max-size: 10
        queue-capacity: 100
```

### 2. 批量操作优化
对于批量数据导入,建议:
- 暂时禁用实时同步
- 使用全量同步任务
- 完成后启用实时同步

### 3. 监控告警
建议设置:
- 失败率超过5%时告警
- 待处理任务超过100条时告警
- 冲突记录超过10条时告警

## 下一步

完成基础测试后,可以:
1. 实现定时全量同步任务
2. 添加自动冲突解决策略
3. 构建管理员UI界面
4. 配置监控和告警系统
