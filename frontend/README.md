# 前端项目

这是一个基于 Vue 3 + Vite + Element Plus 的前端项目。

## 目录结构

- `src/`: 源代码
  - `api.js`: API 接口定义
  - `request.js`: Axios 封装
  - `router.js`: 路由配置
  - `main.js`: 入口文件
  - `App.vue`: 根组件
  - `views/`: 页面组件
  - `assets/`: 静态资源

## 快速开始

1. 安装依赖
   ```bash
   npm install
   ```

2. 启动开发服务器
   ```bash
   npm run dev
   ```

3. 构建生产环境
   ```bash
   npm run build
   ```

## 注意事项

- 开发环境配置了代理，将 `/api` 开头的请求转发到 `http://localhost:8080`。
- 请确保后端服务已启动。
