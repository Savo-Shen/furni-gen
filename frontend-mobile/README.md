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

后端基地址使用环境变量 `TARO_APP_API_BASE_URL`：

- 开发环境文件：`frontend-mobile/.env.development`
- 示例：`TARO_APP_API_BASE_URL="http://192.168.31.40:8000"`

默认值仍可回退到 `http://127.0.0.1:8000`，但局域网联调建议显式配置为你的局域网 IP。

推荐使用仓库根目录 `.network.env` 统一维护局域网 IP，根目录启动脚本会自动注入 `TARO_APP_API_BASE_URL`，换 Wi-Fi 只改一处。

## 6. 常用脚本

- `pnpm run dev:h5`：H5 开发模式
- `pnpm run build:h5`：构建 H5
- `pnpm run dev:weapp`：微信小程序开发模式
- `pnpm run build:weapp`：构建微信小程序

## 7. 联调检查清单

1. 后端 `http://127.0.0.1:8000/docs` 能访问
2. 若使用局域网联调，后端 `http://<你的局域网IP>:8000/docs` 能访问
3. 前端启动后页面可打开
4. 页面请求 `api/design_options` 返回 200
5. 生成接口报错时，优先查看后端日志
