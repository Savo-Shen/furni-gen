# Frontend Mobile（Taro React）

## 1. 功能

- 家具实景图生成的移动端前端
- 支持获取设计选项、素材列表、历史记录
- 调用后端生成接口并展示结果

## 2. 环境要求

- Node.js `18+`
- 推荐 `pnpm`（未安装时可使用 `npm`）

## 3. 安装依赖

```bash
cd frontend-mobile
pnpm install
# 或 npm install
```

## 4. 启动方式

### 方式 A：在仓库根目录统一启动（推荐）

```bash
./start.sh start
```

### 方式 B：单独启动前端（H5）

```bash
cd frontend-mobile
pnpm run dev:h5
# 或 npm run dev:h5
```

默认会启动 Taro H5 开发服务（通常是 `http://localhost:10086`）。

## 5. 后端地址配置

后端基地址在 `frontend-mobile/src/config.ts`：

- 开发环境默认：`http://127.0.0.1:8000`

如果后端端口改了，需要同步修改这个文件。

## 6. 常用脚本

- `pnpm run dev:h5`：H5 开发模式
- `pnpm run build:h5`：构建 H5
- `pnpm run dev:weapp`：微信小程序开发模式
- `pnpm run build:weapp`：构建微信小程序

## 7. 联调检查清单

1. 后端 `http://127.0.0.1:8000/docs` 能访问
2. 前端启动后页面可打开
3. 页面请求 `api/design_options` 返回 200
4. 生成接口报错时，优先查看后端日志
