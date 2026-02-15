import logging
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from src.core.config import config
from src.core.res_manager import ResourceManager
from src.core.image_gen import ImageGenerator

# 定义允许访问的前端来源
origins = [
    "http://localhost:10086",  # 你的 Taro H5 运行地址
    "http://127.0.0.1:10086",
    "http://localhost:10089",
    "http://127.0.0.1:10089",
    # 如果是小程序预览，通常不需要在这里配 localhost，但配上没坏处
]

resourceManager = ResourceManager()
imageGenerator = ImageGenerator(config.aspect_ratio, config.resolution)

app = FastAPI()
logger = logging.getLogger(__name__)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,           # 允许跨域的源列表
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,          # 允许携带 Cookie
    allow_methods=["*"],             # 允许所有方法 (GET, POST, 等)
    allow_headers=["*"],             # 允许所有请求头
)

BASE_DIR = Path(__file__).resolve().parent.parent

app.mount("/imgs", StaticFiles(directory=str(BASE_DIR / "res" / "imgs")), name="imgs")
app.mount("/history", StaticFiles(directory=str(BASE_DIR / "res" / "history")), name="history")


class SelectedOptions(BaseModel):
    style: str = Field(min_length=1)
    lighting: str = Field(min_length=1)


class GenerateLivePhotoRequest(BaseModel):
    selectedImages: list[str] = Field(min_length=1)
    selectedOptions: SelectedOptions


def success_response(data: Any = None, message: str = "ok") -> dict[str, Any]:
    return {"code": 0, "message": message, "data": data}


@app.get("/")
async def root():
    return success_response({"hello": "world"})


@app.exception_handler(HTTPException)
async def http_exception_handler(_: Request, exc: HTTPException) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={"code": exc.status_code, "message": str(exc.detail), "data": None},
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content={
            "code": 422,
            "message": "请求参数校验失败",
            "data": {"errors": exc.errors()},
        },
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(_: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled server exception: %s", exc)
    return JSONResponse(
        status_code=500,
        content={"code": 500, "message": "服务器内部错误", "data": None},
    )


@app.post("/api/generate/live_photo")
async def generate_live_photo(data: GenerateLivePhotoRequest):
    if not resourceManager.resource_furnitures:
        resourceManager.get_resource_categories()

    selected_images = data.selectedImages
    selected_options = data.selectedOptions.model_dump()
    selectedImagesUrls = []
    id_to_image = {item["id"]: item["image"] for item in resourceManager.resource_furnitures}

    for image_id in selected_images:
        image_path = id_to_image.get(image_id)
        if image_path:
            selectedImagesUrls.append("res/" + image_path.lstrip("/"))

    if not selectedImagesUrls:
        raise HTTPException(status_code=400, detail="未找到有效的参考图片，请先刷新资源后重试")

    logger.info("Received live photo request. images=%s options=%s", selectedImagesUrls, selected_options)

    try:
        result_url, used_time = imageGenerator.build_live_photo(selectedImagesUrls, selected_options)
        return success_response(
            data={"image_url": config.base_url + result_url, "used_time": used_time},
            message="图片生成成功",
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e


@app.get("/api/design_options")
async def get_design_options():
    return success_response(config.design_options.model_dump())


@app.get("/api/history")
async def get_history():
    return success_response(resourceManager.get_history_images())


@app.get("/api/resource")
async def get_resource():
    return success_response(resourceManager.get_resource_categories())
