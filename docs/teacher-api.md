# Teacher Portal API

Base path: `/teacherPortal`

`R<T>` response envelope identical to学生端，`code`=`1`表示成功，`0`表示失败。所有接口都依赖登录拦截器在 `HttpServletRequest` 中注入 `userId`，因此教师端请求必须携带有效的认证信息。

## 1. 创建课程

- **Method / Path**: `POST /teacherPortal/course`
- **Body**:
  ```
  {
    "courseName": "高等数学",
    "credits": 4,
    "departmentId": 3,        // 可选，缺省时取教师所属院系
    "description": "课程简介"
  }
  ```
- **Behavior**: 绑定 `createTeacher` 为当前教师 ID，若 `departmentId` 为空则自动填教师院系。保存后返回完整 `Course` 对象（包含 `courseId`).
- **Failure**: 未完善教师信息、缺少课程名称时返回错误。

## 2. 获取教师信息

- **Method / Path**: `GET /teacherPortal/info/{userId}`
- **Response**: `TeacherInfo`. 若记录不存在，返回仅含 `userId` 的空对象以便前端首次提交。

## 3. 更新/创建教师信息

- **Method / Path**: `PUT /teacherPortal/info`
- **Body**: `TeacherInfo` JSON。无 `teacherId` 时视作新建，否则更新。

## 4. 查询教师课程班级

- **Method / Path**: `GET /teacherPortal/myCourses`
- **Query Params**:
  - `page`, `pageSize`
  - `semester` (optional)
- **Response**: `Page<TeacherCourseVO>`，字段包含 `classId`, `courseId`, `courseName`, `credits`, `semester`, `scheduleTime`, `location`, `capacity`, `status`, `enrolledCount` 等。
- **Notes**: 自动匹配当前教师，不需要前端传 `teacherId`。

## 5. 创建课程班级

- **Method / Path**: `POST /teacherPortal/courseClass`
- **Body** `CourseClass` JSON：必须提供 `courseId`, `semester`, `capacity`, `scheduleTime`, `location` 等。
- **Behavior**:
  - 验证教师信息完整。
  - 验证 `courseId` 存在，否则提示需先创建课程。
  - 默认为 `status = not_started`。

## 6. 更新课程班级

- **Method / Path**: `PUT /teacherPortal/courseClass`
- **Body**: `CourseClass` JSON，包含 `classId`。

## 7. 删除课程班级

- **Method / Path**: `DELETE /teacherPortal/courseClass/{classId}`
- **Rules**: 若已有学生选课 (`enrollments` > 0) 则拒绝删除。

## 8. 查看班级学生列表

- **Method / Path**: `GET /teacherPortal/classStudents/{classId}`
- **Query Params**: `page`, `pageSize`
- **Response**: `Page<ClassStudentVO>`，每条包括 `studentId`, `studentNo`, `studentName`, `selectTime`，以及已录入的成绩（`scoreId`, `usualScore`, `finalScore`, `totalScore`).

## 9. 班级成绩统计

- **Method / Path**: `GET /teacherPortal/classScoreStats/{classId}`
- **Response** `ClassScoreStatsVO`:
  - `classId`, `courseName`, `studentCount`, `gradedCount`, `averageScore`, `maxScore`, `minScore`。

## 10. 录入 / 更新成绩

- **Method / Path**: `POST /teacherPortal/score`
- **Body**:
  ```
  {
    "enrollmentId": "ENR123",
    "usualScore": 86,
    "finalScore": 92,
    "usualWeight": 0.4,      // 可选，默认 0.4
    "finalWeight": 0.6       // 可选，默认 0.6
  }
  ```
- **Behavior**: 若传入占比之和≠1，后台会归一化。存在成绩即更新，否则新增。`submitTime` 由后端自动写入。

## 11. 移除选课学生

- **Method / Path**: `DELETE /teacherPortal/enrollment/{enrollmentId}`
- **Behavior**: 先删除与该 enrollment 关联的成绩，再删除选课记录。

## 12. 获取可用于开班的课程列表

- **Method / Path**: `GET /teacherPortal/availableCourses`
- **Response**: `List<Course>`，包含所有课程（含教师自己新建的）。用于前端下拉选择。

---

### 数据模型提示

- `CourseClass.status` 可取 `not_started`, `selectable`, `in_progress`, `finished`。
- 所有分页接口使用 MyBatis-Plus `Page` 结构：`{ "records": [...], "total": 42, "size": 10, "current": 1 }`。

### 安全与并发

- 选课、成绩录入、删除操作均加了事务。选课流程在 `course_class` 上执行行级锁以避免超卖。
- 访问 `myCourses` 时依赖请求范围内的 `userId`，不可由前端传教师 ID 以防越权。
