# 教务管理系统 - 文件结构说明

## 📁 项目结构

```
src/main/resources/static/
├── admin/              # 管理员端页面
│   ├── index.html         # 管理员首页
│   ├── department.html    # 学院管理
│   ├── user.html          # 用户管理
│   ├── student.html       # 学生管理
│   ├── teacher.html       # 教师管理
│   ├── course.html        # 课程管理
│   ├── courseClass.html   # 课程班级管理
│   ├── enrollment.html    # 选课管理
│   ├── score.html         # 成绩管理
│   └── logSync.html       # 同步日志
│
├── student/            # 学生端页面
│   ├── index.html         # 学生首页
│   ├── info.html          # 个人信息（原studentInfo.html）
│   ├── selectCourse.html  # 选课
│   ├── myCourses.html     # 我的选课
│   └── myScores.html      # 我的成绩
│
├── teacher/            # 教师端页面（功能开发中）
│   ├── index.html         # 教师首页
│   ├── info.html          # 个人信息
│   ├── myCourses.html     # 我的课程
│   └── gradeManagement.html  # 成绩管理
│
├── css/                # 样式文件
│   └── common.css
│
├── js/                 # JavaScript文件
│   └── common.js
│
├── login.html          # 登录页面
├── register.html       # 注册页面
└── test.html           # 系统测试页面
```

## 🚀 访问地址

### 管理员端
- 首页：http://localhost:8080/admin/index.html
- 学院管理：http://localhost:8080/admin/department.html
- 用户管理：http://localhost:8080/admin/user.html
- 学生管理：http://localhost:8080/admin/student.html
- 教师管理：http://localhost:8080/admin/teacher.html
- 课程管理：http://localhost:8080/admin/course.html
- 课程班级：http://localhost:8080/admin/courseClass.html
- 选课管理：http://localhost:8080/admin/enrollment.html
- 成绩管理：http://localhost:8080/admin/score.html
- 同步日志：http://localhost:8080/admin/logSync.html

### 学生端
- 首页：http://localhost:8080/student/index.html
- 个人信息：http://localhost:8080/student/info.html
- 选课：http://localhost:8080/student/selectCourse.html
- 我的选课：http://localhost:8080/student/myCourses.html
- 我的成绩：http://localhost:8080/student/myScores.html

### 教师端（开发中）
- 首页：http://localhost:8080/teacher/index.html
- 个人信息：http://localhost:8080/teacher/info.html
- 我的课程：http://localhost:8080/teacher/myCourses.html
- 成绩管理：http://localhost:8080/teacher/gradeManagement.html

### 公共页面
- 登录：http://localhost:8080/login.html
- 注册：http://localhost:8080/register.html
- 系统测试：http://localhost:8080/test.html

## 🔐 登录后自动跳转

系统会根据用户角色自动跳转到对应的页面：
- **学生** → `/student/index.html`
- **教师** → `/teacher/index.html`
- **管理员/其他** → `/admin/index.html`

## 📝 文件命名变更

为了更好的语义化和一致性，部分文件进行了重命名：

| 原文件名 | 新文件名 | 说明 |
|---------|---------|------|
| studentIndex.html | student/index.html | 学生端首页 |
| studentInfo.html | student/info.html | 学生个人信息 |
| index.html | admin/index.html | 管理员首页 |

## 🎨 功能状态

### ✅ 已完成
- 管理员端全部功能
- 学生端全部功能
- 用户登录和注册
- 角色权限控制
- 数据分页和搜索

### 🚧 开发中
- 教师端功能（页面已创建，业务逻辑待实现）

## 🔧 开发说明

### 添加新页面
1. 在对应角色文件夹下创建HTML文件
2. 复制现有页面的头部和导航结构
3. 实现具体的业务逻辑
4. 更新导航菜单链接

### 权限控制
所有页面都会检查用户登录状态和角色：
- 学生端页面只允许学生角色访问
- 教师端页面只允许教师角色访问
- 管理员端页面允许管理员和其他角色访问

### 注意事项
- 所有静态资源路径使用绝对路径（以`/`开头）
- CSS和JS文件路径保持不变：`/css/common.css` 和 `/js/common.js`
- 页面间跳转使用新的路径结构
