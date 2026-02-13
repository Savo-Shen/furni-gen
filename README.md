# 家具实景图生成器

基于ModelsLab API的前后端分离项目，支持上传家具图片生成实景图。

## 项目结构

``` bash
├── backend/
│   ├── app.py
│   └── requirements.txt
└── frontend/
    └── index.html
```

## 快速启动

### 后端

```bash
cd backend
pip install -r requirements.txt
export MODELSLAB_API_KEY="your_actual_api_key"
python app.py
```

### fastapi后端

```bash
cd backend
uv sync # 使用uv工具安装依赖
uvicorn server:app --reload
```

### 前端

```bash
cd frontend
# 直接用浏览器打开 index.html 或使用本地服务器
python -m http.server 8080
```

### vue前端

```bash
cd frontend-vue
npm install
npm run dev
```

## 使用说明

1. 启动后端服务 (<http://localhost:5000>)
2. 打开前端页面 (<http://localhost:8080>)
3. 上传家具图片
4. 点击生成实景图

## 注意事项

- 需要有效的ModelsLab API密钥
- 支持多张图片上传
- 生成时间取决于API响应速度
