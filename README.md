# 家具实景图生成器

本仓库当前主流程由以下两部分组成：

- 后端：`backend`（FastAPI）
- 移动端前端：`frontend-mobile`（Taro React）

推荐用根目录启动脚本统一管理前后端进程。

## 1. 环境要求

- Python `3.14`（见 `backend/.python-version`）
- Node.js `18+`
- 包管理器：`uv`（后端推荐）、`pnpm`（前端推荐，未安装时可用 `npm`）
- Windows 需要 `PowerShell`（用于 `start.cmd` 的日志跟随和进程检查）

## 2. 首次安装依赖

### 后端

```bash
cd backend
uv sync
```

### 前端

```bash
cd frontend-mobile
pnpm install
# 或 npm install
```

## 3. 一键启动（推荐）

在仓库根目录执行：

### macOS / Linux

```bash
./start.sh start
./start.sh status
./start.sh logs
./start.sh stop
```

### Windows PowerShell

```powershell
.\start.ps1 start
.\start.ps1 status
.\start.ps1 logs
.\start.ps1 stop
```

### Windows CMD

```bat
start.cmd start
start.cmd status
start.cmd logs
start.cmd stop
```

## 4. 统一局域网配置（推荐）

根目录新增统一配置文件：`.network.env`（示例：`.network.env.example`）。

你只需要改这一处：

- `LAN_HOST`：当前 Wi-Fi 下你的电脑局域网 IP
- `BACKEND_PORT`：后端端口
- `HIDE_200_ACCESS_LOG`：是否隐藏 200 访问日志（`true/false`）

启动脚本会自动把它同步注入：

- 后端：`APP_BASE_URL`、`HIDE_200_ACCESS_LOG`
- 前端：`TARO_APP_API_BASE_URL`

换 Wi-Fi 后只改 `.network.env` 再 `restart` 即可。

## 5. 默认地址

- 后端 API：`http://127.0.0.1:8000`（本机）/ `http://<你的局域网IP>:8000`（局域网）
- 前端 H5 开发服务：由 Taro 输出，默认通常在 `http://localhost:10086`

前端和后端地址都由根目录 `.network.env` 统一注入（不需要分别改子项目配置）。

后端启动脚本默认监听 `0.0.0.0`，前端 H5 也会以 `--host 0.0.0.0` 启动，局域网设备可访问。

可用以下命令查看本机局域网 IP：

- macOS / Linux: `ipconfig getifaddr en0`（或 `ifconfig` 查看）
- Windows: `ipconfig`

## 6. 启动脚本支持的管理命令

- `start`：启动前后端
- `stop`：停止前后端
- `restart`：重启前后端
- `status`：查看运行状态（含 PID）
- `logs`：同时查看前后端日志
- `logs-back`：只看后端日志
- `logs-front`：只看前端日志

日志和 PID 文件都在 `.run/` 目录下。

## 7. 子模块文档

- 后端说明：`backend/README.md`
- 前端说明：`frontend-mobile/README.md`
