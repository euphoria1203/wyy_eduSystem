# Student Portal API

Base path: `/studentPortal`

All endpoints return the unified envelope produced by `R<T>`:

```
{
  "code": 1,              // 1=success, 0=error
  "data": { ... },        // payload described per endpoint
  "msg": "操作成功"        // human-readable message
}
```

Unless otherwise stated, requests require the caller to provide a valid JWT so that the backend filter can inject `userId` where needed.

## 1. 获取学生基础信息

- **Method / Path**: `GET /studentPortal/info/{userId}`
- **Description**: Query the profile row bound to a user account.
- **Path Params**:
  - `userId` (string, required)
- **Response** `StudentInfo`:
  - `studentId`, `userId`, `studentNo`, `name`, `gender`, `departmentId`, `major`, `className`, `enrollmentYear`, `location`, etc.
- **Notes**: Returns `null` in `data` when the profile does not exist yet so the frontend can drive a first-time submission.

## 2. 更新学生信息

- **Method / Path**: `PUT /studentPortal/info`
- **Body** `StudentInfo` JSON. `userId` is mandatory.
- **Behavior**:
  - When `studentId` is empty the controller looks up the record by `userId` or inserts a new row.
  - Subsequent calls update by primary key.
- **Response**: Success message only.

## 3. 查询可选课程

- **Method / Path**: `GET /studentPortal/courses/selectable`
- **Query Parameters**:
  - `page` (int, default 1)
  - `pageSize` (int, default 10)
  - `semester` (string, optional)
  - `hideEnrolled` (boolean, optional) – when `true`, already selected classes are removed from the list (requires `studentId`).
  - `studentId` (string, optional) – used to mark/ filter the student’s selections.
- **Response**: `Page<Map>` where each record contains:
  - Class level: `classId`, `courseId`, `teacherId`, `semester`, `capacity`, `status`, `scheduleTime`, `location`.
  - Enrollment stats: `isEnrolled`, `enrolledCount`, `remainingSeats`.
  - Course info: `courseName`, `credits`, `description`.
  - Teacher info: `teacherName`.
- **Notes**: Seats and counts are computed in real time; concurrency is enforced later during enrollment.

## 4. 学生选课

- **Method / Path**: `POST /studentPortal/enroll`
- **Body**:
  ```
  {
    "studentId": "SID123",
    "classId": "CLASS456"
  }
  ```
- **Behavior**:
  - Locks the target `course_class` row (`FOR UPDATE`).
  - Verifies course status is `selectable`, capacity is available, and the student has not enrolled already.
  - Inserts a row into `enrollments` with `selectTime = now()`.
- **Response**: Success or a descriptive error message (e.g., "课程已满").

## 5. 查询我的选课列表

- **Method / Path**: `GET /studentPortal/myCourses`
- **Query Parameters**:
  - `studentId` (string, required)
  - `page`, `pageSize`
- **Response**: `Page<Map>` where each item exposes enrollment metadata plus the associated course / teacher snapshot: `enrollmentId`, `classId`, `selectTime`, `semester`, `status`, `scheduleTime`, `location`, `courseName`, `credits`, `teacherName`.

## 6. 退选课程

- **Method / Path**: `DELETE /studentPortal/enroll/{enrollmentId}`
- **Path Params**: `enrollmentId` (string)
- **Behavior**: Removes the enrollment row. (Scores are unchanged because学生端只能退未结课的班级，前端需限制。)

## 7. 查询我的成绩

- **Method / Path**: `GET /studentPortal/myScores`
- **Query Parameters**:
  - `studentId` (string, required)
  - `page`, `pageSize`
  - `semester` (string, optional) – server-side filtering per学期。
- **Response**: `Page<Map>` records include `scoreId`, `usualScore`, `finalScore`, `totalScore`, `submitTime`, plus course context (`courseName`, `credits`, `semester`, `scheduleTime`, `teacherName`).
- **Notes**: Controller pulls *all* enrollments first to ensure permissions, then filters by semester.

## 8. 获取学院列表

- **Method / Path**: `GET /studentPortal/departments`
- **Description**: Returns all rows from `departments` for dropdown usage.
- **Response**: `List<Department>` with `departmentId` and `departmentName` (and other columns if present).

---

### 错误码说明

The backend always responds with HTTP 200. Use the `code` field:

| code | meaning | typical cause |
|------|---------|---------------|
| `1`  | success | request processed |
| `0`  | failure | validation error, capacity reached, record missing, etc. |

### 认证 / 鉴权

- The project relies on a login interceptor (not shown here) that injects `userId`/`role` into the request. The student endpoints that need `studentId` expect the caller to derive it from `/studentPortal/info/{userId}` after login.
- Make sure the frontend supplies the JWT token via `Authorization` header or whichever mechanism the interceptor expects.
