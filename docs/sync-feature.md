# 多数据库实时同步功能说明

## 概述

本系统实现了基于MySQL主库的多数据库实时同步功能,支持将数据变更自动同步到SQL Server和PostgreSQL从库。

## 架构设计

### 数据流向
```
MySQL (主库) → 实时同步 → SQL Server (从库)
              ↓
              → PostgreSQL (从库)
```

### 核心组件

1. **DataSyncService** - 数据同步服务
   - 负责将MySQL的数据变更传播到其他数据库
   - 支持INSERT、UPDATE、DELETE操作
   - 异步执行,不阻塞主业务流程

2. **LogSync** - 同步日志表
   - 记录每次同步操作的详细信息
   - 字段包括:表名、操作类型、主键、源/目标数据库、状态、重试次数等
   - 用于同步状态跟踪和故障恢复

3. **SyncConflict** - 同步冲突表
   - 记录同步过程中发生的冲突
   - 保存冲突数据和错误信息
   - 支持手动解决冲突

## 已集成同步的业务功能

### 1. 学生选课 (StudentPortalController)
- **选课操作** (`/studentPortal/enroll`)
  - 在MySQL中创建选课记录
  - 自动同步到SQL Server和PostgreSQL
  
- **退课操作** (`/studentPortal/enroll/{enrollmentId}`)
  - 在MySQL中删除选课记录
  - 自动同步删除到其他数据库

### 2. 教师录入成绩 (TeacherPortalController)
- **成绩录入/更新** (`/teacherPortal/score`)
  - 在MySQL中保存或更新成绩
  - 自动同步到SQL Server和PostgreSQL
  - 支持INSERT和UPDATE两种操作

## 同步管理API

### 1. 查询同步日志
```
GET /admin/sync/logs
参数:
  - page: 页码 (默认1)
  - pageSize: 每页大小 (默认20)
  - syncStatus: 状态过滤 (pending/success/failed)
  - targetDb: 目标数据库过滤 (sqlserver/postgresql)
  - tableName: 表名过滤
```

### 2. 重试失败的同步
```
POST /admin/sync/retry/{logId}
功能: 重试指定的失败同步任务
```

### 3. 批量重试失败任务
```
POST /admin/sync/retryFailed
参数:
  - targetDb: 目标数据库 (可选)
  - limit: 重试数量限制 (默认10)
```

### 4. 查询同步统计
```
GET /admin/sync/stats
返回:
  - total: 总同步记录数
  - pending: 待处理数
  - completed: 已完成数
  - failed: 失败数
  - conflicts: 冲突数
```

### 5. 清理旧日志
```
DELETE /admin/sync/cleanup
参数:
  - daysAgo: 清理多少天前的日志 (默认30)
```

## 同步流程

### 正常流程
1. 业务操作在MySQL主库执行
2. 创建同步日志记录(状态: pending)
3. 异步执行同步到SQL Server
4. 异步执行同步到PostgreSQL
5. 更新同步日志状态为completed

### 失败处理
1. 如果同步失败,日志状态更新为failed
2. 记录错误信息和冲突详情
3. 支持手动或自动重试
4. 重试次数记录在retry_count字段

### 冲突检测
- 主键冲突
- 外键约束违反
- 数据类型不匹配
- 网络或连接问题

## 配置说明

### 数据源配置 (application.yml)
```yaml
spring:
  datasource:
    dynamic:
      primary: mysql
      datasource:
        mysql:
          url: jdbc:mysql://localhost:3306/edu_system
          username: root
          password: yourpassword
        sqlserver:
          url: jdbc:sqlserver://localhost:1433;databaseName=edu_system
          username: sa
          password: yourpassword
        postgresql:
          url: jdbc:postgresql://localhost:5432/edu_system
          username: postgres
          password: yourpassword
```

### 启用异步和调度
在`EduApplication.java`中已添加:
- `@EnableAsync` - 启用异步执行
- `@EnableScheduling` - 启用定时任务(为后续定期同步做准备)

## 监控和维护

### 1. 查看同步状态
通过`/admin/sync/stats`接口查看整体同步情况

### 2. 处理失败任务
- 查看失败日志: `/admin/sync/logs?status=failed`
- 重试单个任务: `/admin/sync/retry/{logId}`
- 批量重试: `/admin/sync/retryFailed`

### 3. 查看冲突
通过`/admin/conflicts`接口(SyncConflictController)查看和处理冲突

### 4. 定期清理
建议定期清理已完成的旧日志,避免日志表过大:
```
DELETE /admin/sync/cleanup?daysAgo=30
```

## 性能考虑

1. **异步执行**: 同步操作使用@Async异步执行,不阻塞主业务
2. **批量处理**: 支持批量重试失败任务
3. **日志清理**: 定期清理已完成的旧日志
4. **连接池**: 使用Druid连接池管理数据库连接

## 待实现功能

1. **定时全量同步**: 定期对比所有数据库,确保数据一致性
2. **冲突自动解决**: 根据预设规则自动解决部分冲突
3. **同步监控告警**: 失败率过高时发送告警通知
4. **管理员UI界面**: 可视化的同步状态和冲突管理界面

## 数据库表结构

### logs_sync
```sql
- id: 日志ID (主键,自增)
- table_name: 表名
- record_id: 记录主键值
- action: 操作类型 (INSERT/UPDATE/DELETE)
- source_db: 源数据库 (mysql/sqlserver/postgresql)
- target_db: 目标数据库
- sync_status: 状态 (pending/success/failed)
- retry_count: 重试次数
- last_error: 最后错误信息
- conflict_flag: 冲突标记 (Boolean)
- create_time: 创建时间
- update_time: 更新时间
```

### sync_conflicts
```sql
- id: 冲突ID (主键)
- log_id: 关联的同步日志ID
- table_name: 表名
- record_id: 记录ID
- source_db: 源数据库
- target_db: 目标数据库
- conflict_type: 冲突类型 (schema_mismatch/data_version/sync_error)
- source_snapshot: 源数据快照
- target_snapshot: 目标数据快照
- status: 状态 (pending/resolved/ignored)
- resolution_strategy: 解决策略 (prefer_source/prefer_target/manual)
- resolved_by: 解决人
- resolved_at: 解决时间
- create_time: 创建时间
- update_time: 更新时间
```

## 使用示例

### 测试选课同步
1. 调用选课接口
```bash
curl -X POST http://localhost:8080/studentPortal/enroll \
  -H "Content-Type: application/json" \
  -d '{"studentId":"S001","classId":"C001"}'
```

2. 查看同步日志
```bash
curl http://localhost:8080/admin/sync/logs?tableName=enrollments
```

### 测试成绩同步
1. 调用成绩录入接口
```bash
curl -X POST http://localhost:8080/teacherPortal/score \
  -H "Content-Type: application/json" \
  -d '{"enrollmentId":"E001","usualScore":85,"finalScore":90}'
```

2. 查看同步统计
```bash
curl http://localhost:8080/admin/sync/stats
```

## 故障排查

### 同步失败常见原因
1. **目标数据库连接失败**: 检查数据源配置和网络连接
2. **主键冲突**: 检查是否有重复数据
3. **外键约束**: 确保关联数据已同步
4. **字段类型不匹配**: 检查各数据库表结构一致性

### 调试建议
1. 查看应用日志中的同步错误信息
2. 检查logs_sync表中的失败记录
3. 查看sync_conflicts表中的冲突详情
4. 使用重试功能尝试恢复

## 注意事项

1. **数据一致性**: 当前为最终一致性模型,可能存在短暂的数据不一致
2. **事务边界**: 同步操作与业务事务分离,同步失败不会回滚业务操作
3. **性能影响**: 异步执行最小化性能影响,但会占用一定系统资源
4. **数据安全**: 建议定期备份所有数据库
5. **权限控制**: 确保同步管理接口有适当的权限控制
