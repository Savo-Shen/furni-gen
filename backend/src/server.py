import os
from pathlib import Path
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

from src.core.config import config
from src.core.res_manager import ResourceManager
from src.core.image_gen import ImageGenerator

# 定义允许访问的前端来源
origins = [
    "http://localhost:10086",  # 你的 Taro H5 运行地址
    "http://127.0.0.1:10086",
    # 如果是小程序预览，通常不需要在这里配 localhost，但配上没坏处
]

VALID_EXTENSIONS = {'.png', '.jpg', '.jpeg', '.webp', '.svg'}

resourceManager = ResourceManager()
imageGenerator = ImageGenerator(config.aspect_ratio, config.resolution)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,           # 允许跨域的源列表
    allow_credentials=True,          # 允许携带 Cookie
    allow_methods=["*"],             # 允许所有方法 (GET, POST, 等)
    allow_headers=["*"],             # 允许所有请求头
)

BASE_DIR = Path(__file__).resolve().parent.parent

app.mount("/imgs", StaticFiles(directory=str(BASE_DIR / "res" / "imgs")), name="imgs")
app.mount("/history", StaticFiles(directory=str(BASE_DIR / "res" / "history")), name="history")


@app.get("/")
async def root():
    return {"Hello": "World"}

@app.post("/api/generate/live_photo")
async def generate_live_photo(data: dict):

    # imagePaths = data.get("imagePaths")
    # configs = data.get("configs")

    print("Received live photo generation request:")
    # print(f"Image Paths: {imagePaths}")
    # print(f"Configs: {configs}")

    # try:
    #     result_url = imageGenerator.build_live_photo(imagePaths, configs)
    #     return {"image_url": config.base_url + result_url}
    # except ValueError as e:
    #     return {"error": str(e)}

    return {"image_url": config.base_url + "history/20260212_002045.png"}

# @app.post("/generate")
# async def generate_image(data: dict):

#     style = data.get("style")
#     view = data.get("view")
#     annotations = data.get("annotations")

#     print("Received generation request:")
#     print(f"Style: {style}")
#     print(f"View: {view}")
#     print(f"Annotations: {annotations}")

#     # 这里你可以添加调用 AI 图像生成模型的逻辑
#     # 目前只是返回一个示例 URL
    
#     return {"image_url": "https://design.gemcoder.com/staticResource/systemDefaultImages/720x480.png"}

@app.get("/api/design_options")
async def get_design_options():
    return config.design_options

@app.get("/api/history")
async def get_history():

    return resourceManager.get_history_images()

@app.get("/api/resource")
async def get_resource():
    return resourceManager.get_resource_categories()
