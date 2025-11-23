# 教务管理系统故障排查指南

## 问题：管理模块页面显示为空

### 已实施的修复

1. ✅ 修复了 `common.js` 中的函数命名冲突（`del` → `deleteRequest`）
2. ✅ 更新了所有 HTML 页面中的删除函数调用
3. ✅ 增强了所有页面的错误处理和调试日志
4. ✅ 修复了分页计算逻辑

### 诊断步骤

#### 1. 检查浏览器控制台

打开任一管理页面（如 `department.html`），按 `F12` 打开开发者工具：

**查看 Console 标签页：**
- 应该看到类似的日志：
  ```
  开始加载学院数据...
  请求URL: /department/page?page=1&pageSize=10&name=
  发送请求: GET http://localhost:8080/department/page?page=1&pageSize=10&name=
  响应状态: 200 OK
  响应结果: {code: 1, msg: "success", data: {...}}
  Page数据: {records: [...], total: 10, size: 10, ...}
  ```

**如果看到错误：**
- `HTTP错误: 401` → 未登录或 token 失效
- `HTTP错误: 500` → 后端服务器错误
- `请求失败: Failed to fetch` → 后端服务未启动
- `加载失败: NOTLOGIN` → 需要重新登录

#### 2. 检查 Network 标签页

查看实际的网络请求：
- **Status**: 应该是 `200`
- **Response**: 查看返回的 JSON 数据
- **Request Headers**: 确认 `token` 是否存在

#### 3. 使用测试页面

访问 `http://localhost:8080/test.html` 进行全面测试：
1. 检查登录状态
2. 测试所有端点
3. 查看详细的测试结果

### 常见问题和解决方案

#### 问题1：数据库中没有数据
**症状**：页面显示"暂无数据"，但没有错误

**解决方案**：
```sql
-- 连接到 MySQL 数据库
mysql -u root -p

-- 使用 edusystem 数据库
USE edusystem;

-- 检查各个表的数据
SELECT COUNT(*) FROM department;
SELECT COUNT(*) FROM user;
SELECT COUNT(*) FROM student_info;
SELECT COUNT(*) FROM course;

-- 如果数据为空，插入测试数据
INSERT INTO department (name) VALUES ('计算机学院'), ('数学学院');
```

#### 问题2：后端服务未启动
**症状**：Console 显示 "Failed to fetch"

**解决方案**：
```powershell
# 启动 Spring Boot 应用
cd e:\code\Java\数据库实践项目\my_db_project
mvn spring-boot:run

# 或者
java -jar target/edu-management-system-1.0-SNAPSHOT.jar
```

#### 问题3：未登录或 Token 失效
**症状**：自动跳转到登录页或显示 "NOTLOGIN"

**解决方案**：
1. 清除浏览器缓存和 Cookie
2. 访问 `http://localhost:8080/login.html`
3. 使用正确的账号密码登录
4. 登录后会自动保存 token 到 localStorage 和 Cookie

#### 问题4：数据库连接失败
**症状**：后端日志显示数据库连接错误

**解决方案**：
1. 确认 MySQL 服务正在运行
2. 检查 `application.yml` 中的数据库配置：
   ```yaml
   spring:
     datasource:
       druid:
         url: jdbc:mysql://localhost:3306/edusystem?...
         username: root
         password: 20051203wyy  # 确认密码正确
   ```
3. 确认数据库 `edusystem` 已创建

### 调试技巧

#### 查看详细请求日志
在 `common.js` 中已添加了详细日志，每次请求都会输出：
- 请求 URL
- 请求方法
- 响应状态
- 响应数据

#### 临时禁用登录验证（仅用于调试）
如果怀疑是认证问题，可以临时在 `LoginCheckFilter.java` 的白名单中添加：
```java
String[] urls = new String[]{
    "/department/**",  // 临时添加，调试完成后删除
    // ... 其他路径
};
```

### 验证修复

修复完成后，请按以下步骤验证：

1. **重启应用服务器**
   ```powershell
   # 停止当前运行的应用
   # Ctrl+C
   
   # 重新构建和启动
   mvn clean package
   mvn spring-boot:run
   ```

2. **清除浏览器缓存**
   - Chrome: `Ctrl+Shift+Delete`
   - 选择"缓存的图片和文件"
   - 点击"清除数据"

3. **重新登录**
   - 访问 `http://localhost:8080/login.html`
   - 使用管理员账号登录

4. **测试各个管理页面**
   - 学院管理：`http://localhost:8080/department.html`
   - 学生管理：`http://localhost:8080/student.html`
   - 课程管理：`http://localhost:8080/course.html`
   - 等等...

5. **检查控制台**
   - 按 `F12` 打开开发者工具
   - 查看 Console 标签页的日志
   - 确认没有红色错误信息
   - 确认数据正确加载

### 需要帮助？

如果问题仍未解决，请提供以下信息：
1. 浏览器控制台的完整错误信息（Console 标签页）
2. Network 标签页中失败请求的详细信息
3. 后端日志输出（Spring Boot 控制台）
4. 数据库中是否有数据（执行上述 SQL 查询）
