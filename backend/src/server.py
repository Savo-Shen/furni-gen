import logging
from pathlib import Path

from fastapi import BackgroundTasks, FastAPI, File, Form, HTTPException, Request, UploadFile

from src.api.app_setup import configure_app
from src.api.exception_handlers import register_exception_handlers
from src.api.logging_setup import configure_logging
from src.api.responses import success_response
from src.api.schemas import (
    DeleteResourceBatchRequest,
    DeleteResourceRequest,
    EditHistoryPhotoRequest,
    GenerateLivePhotoRequest,
    TaskCreateResponse,
)
from src.api.services import ApiServices
from src.core.config import config
from src.core.image_gen import ImageGenerator
from src.core.res_manager import ResourceManager
from src.core.task_manager import TaskManager

resourceManager = ResourceManager()
imageGenerator = ImageGenerator(config.aspect_ratio, config.resolution)
taskManager = TaskManager()

BASE_DIR = Path(__file__).resolve().parent.parent

app = FastAPI()
logger = logging.getLogger(__name__)

configure_logging()
configure_app(app, BASE_DIR)
register_exception_handlers(app, logger)

services = ApiServices(
    resource_manager=resourceManager,
    image_generator=imageGenerator,
    task_manager=taskManager,
    base_dir=BASE_DIR,
    fallback_base_url=str(config.base_url),
)


@app.get("/")
async def root():
    return success_response({"hello": "world"})


@app.post("/api/generate/live_photo")
async def generate_live_photo(data: GenerateLivePhotoRequest, request: Request):
    selected_options = data.selectedOptions.model_dump()
    try:
        payload = services.generate_live_photo(data.selectedImages, selected_options, request)
        return success_response(data=payload, message="图片生成成功")
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e


@app.post("/api/generate/edit_history_photo")
async def edit_history_photo(data: EditHistoryPhotoRequest, request: Request):
    selected_options = data.selectedOptions.model_dump(exclude_none=True) if data.selectedOptions else {}
    try:
        payload = services.edit_history_photo(
            data.historyImageId,
            data.selectedImages,
            selected_options,
            request,
        )
        return success_response(data=payload, message="历史图片编辑成功")
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e


@app.post("/api/task/generate/live_photo")
async def create_generate_task(data: GenerateLivePhotoRequest, request: Request, background_tasks: BackgroundTasks):
    payload = data.model_dump()
    payload["_public_base_url"] = str(request.base_url)
    task_id = taskManager.create_task("generate", payload)
    background_tasks.add_task(services.run_generate_task, task_id, payload, logger)
    return success_response(TaskCreateResponse(task_id=task_id).model_dump(), "任务已创建")


@app.post("/api/task/generate/edit_history_photo")
async def create_edit_task(data: EditHistoryPhotoRequest, request: Request, background_tasks: BackgroundTasks):
    payload = data.model_dump()
    payload["selectedOptions"] = data.selectedOptions.model_dump(exclude_none=True) if data.selectedOptions else {}
    payload["_public_base_url"] = str(request.base_url)
    task_id = taskManager.create_task("edit", payload)
    background_tasks.add_task(services.run_edit_task, task_id, payload, logger)
    return success_response(TaskCreateResponse(task_id=task_id).model_dump(), "任务已创建")


@app.get("/api/task/{task_id}")
async def get_task_status(task_id: str):
    task = taskManager.get_task(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")
    return success_response(task)


@app.get("/api/design_options")
async def get_design_options():
    return success_response(config.design_options.model_dump())


@app.get("/api/history")
async def get_history():
    return success_response(resourceManager.get_history_images())


@app.get("/api/resource")
async def get_resource():
    return success_response(resourceManager.get_resource_categories())


@app.post("/api/resource/upload")
async def upload_resource_image(
    category: str = Form(...),
    file: UploadFile = File(...),
):
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="上传文件不能为空")

    try:
        result = resourceManager.save_uploaded_resource(
            category_name=category,
            file_name=file.filename or "upload.png",
            content=content,
            content_type=file.content_type,
        )
        return success_response(result, message="上传成功")
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e


@app.post("/api/resource/delete")
async def delete_resource_image(data: DeleteResourceRequest):
    try:
        result = resourceManager.delete_resource_image(data.imageId)
        return success_response(result, message="删除成功")
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e


@app.post("/api/resource/delete_batch")
async def delete_resource_images(data: DeleteResourceBatchRequest):
    try:
        result = resourceManager.delete_resource_images(data.imageIds)
        return success_response(result, message="批量删除成功")
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
