# Backend（FastAPI）

## 1. 功能

- 提供家具实景图生成接口
- 提供设计风格/光照配置接口
- 提供素材与历史图片查询接口
- 静态资源挂载：
  - `/imgs` -> `backend/res/imgs`
  - `/history` -> `backend/res/history`

## 2. 环境要求

- Python `3.14`
- 推荐 `uv` 管理依赖

## 3. 安装依赖

```bash
cd backend
uv sync
```

如果你不用 `uv`，也可以使用 `pip`（需自行准备虚拟环境）。

## 4. 环境变量

后端会读取 `backend/.env`。至少需要：

- `GEMINI_API_KEY`

如果你会使用通义相关能力，还需要：

- `DASHSCOPE_API_KEY`
- `DASHSCOPE_URL`
- `model`

建议先复制示例文件再填写：

```bash
cd backend
cp .env.example .env
```

局域网联调时，推荐在仓库根目录使用统一配置文件 `.network.env`（见 `.network.env.example`），启动脚本会自动注入：

- `APP_BASE_URL`
- `HIDE_200_ACCESS_LOG`

## 5. 启动方式

### 方式 A：在仓库根目录统一启动（推荐）

```bash
./start.sh start
```

### 方式 B：单独启动后端

```bash
cd backend
uv run uvicorn src.server:app --host 0.0.0.0 --port 8000 --reload
```

启动后访问：

- 本机：`http://127.0.0.1:8000/`
- 局域网：`http://<你的局域网IP>:8000/`
- Swagger：`http://<你的局域网IP>:8000/docs`

## 6. 主要接口

- `GET /api/design_options`：获取设计选项
- `GET /api/resource`：获取家具资源分类
- `GET /api/history`：获取历史图片
- `POST /api/generate/live_photo`：生成实景图

`/api/generate/live_photo` 请求体示例：

```json
{
  "selectedImages": ["id1", "id2"],
  "selectedOptions": {
    "style": "法式奶油风",
    "lighting": "纯白无影灯"
  }
}
```

## 7. 常见问题

- 端口被占用：更换 `--port` 并同步修改前端 `TARO_APP_API_BASE_URL`
- 生成失败：先检查 `backend/.env` 的密钥是否有效，再看后端日志
- 跨域问题：检查 `backend/src/server.py` 中 CORS 配置
