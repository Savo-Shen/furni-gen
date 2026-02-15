import logging
from pathlib import Path
from urllib.parse import urljoin

from fastapi import HTTPException, Request

from src.core.image_gen import ImageGenerator
from src.core.res_manager import ResourceManager
from src.core.task_manager import TaskManager


class ApiServices:
    def __init__(
        self,
        resource_manager: ResourceManager,
        image_generator: ImageGenerator,
        task_manager: TaskManager,
        base_dir: Path,
        fallback_base_url: str,
    ):
        self.resource_manager = resource_manager
        self.image_generator = image_generator
        self.task_manager = task_manager
        self.base_dir = base_dir
        self.fallback_base_url = fallback_base_url

    def public_base_url(self, request: Request | None = None, payload: dict | None = None) -> str:
        if payload and payload.get("_public_base_url"):
            return str(payload["_public_base_url"])
        if request:
            return str(request.base_url)
        return str(self.fallback_base_url)

    def public_image_url(self, image_path: str, request: Request | None = None, payload: dict | None = None) -> str:
        return urljoin(self.public_base_url(request=request, payload=payload), image_path)

    def resolve_resource_image_paths(self, selected_image_ids: list[str]) -> list[str]:
        if not self.resource_manager.resource_furnitures:
            self.resource_manager.get_resource_categories()

        id_to_image = {item["id"]: item["image"] for item in self.resource_manager.resource_furnitures}
        selected_image_paths: list[str] = []
        for image_id in selected_image_ids:
            image_path = id_to_image.get(image_id)
            if image_path:
                selected_image_paths.append("res/" + image_path.lstrip("/"))
        return selected_image_paths

    def generate_live_photo(self, selected_images: list[str], selected_options: dict, request: Request):
        selected_image_paths = self.resolve_resource_image_paths(selected_images)
        if not selected_image_paths:
            raise HTTPException(status_code=400, detail="未找到有效的参考图片，请先刷新资源后重试")

        result_url, used_time, prompt = self.image_generator.build_live_photo(selected_image_paths, selected_options)
        self.resource_manager.record_history(
            image_output_path=result_url,
            selected_options=selected_options,
            prompt=prompt,
            used_time=used_time,
            mode="generate",
        )
        return {"image_url": self.public_image_url(result_url, request=request), "used_time": used_time}

    def edit_history_photo(self, history_image_id: str, selected_images: list[str], selected_options: dict, request: Request):
        history_file = self.base_dir / "res" / "history" / f"{history_image_id}.png"
        if not history_file.exists():
            raise HTTPException(status_code=400, detail="历史图片不存在，请刷新历史记录后重试")

        selected_image_paths = self.resolve_resource_image_paths(selected_images)
        if not selected_image_paths:
            raise HTTPException(status_code=400, detail="未找到有效的替换家具图片，请重新选择")

        input_paths = [f"res/history/{history_image_id}.png", *selected_image_paths]
        result_url, used_time, prompt = self.image_generator.edit_live_photo(input_paths, selected_options)
        self.resource_manager.record_history(
            image_output_path=result_url,
            selected_options=selected_options,
            prompt=prompt,
            used_time=used_time,
            mode="edit",
            source_history_id=history_image_id,
        )
        return {"image_url": self.public_image_url(result_url, request=request), "used_time": used_time}

    def run_generate_task(self, task_id: str, payload: dict, logger: logging.Logger):
        try:
            self.task_manager.update_task(task_id, status="running", progress=10, message="正在准备素材")
            selected_images = payload["selectedImages"]
            selected_options = payload["selectedOptions"]

            selected_image_paths = self.resolve_resource_image_paths(selected_images)
            if not selected_image_paths:
                raise ValueError("未找到有效的参考图片，请先刷新资源后重试")

            self.task_manager.update_task(task_id, progress=35, message="正在调用 AI 生成")
            result_url, used_time, prompt = self.image_generator.build_live_photo(selected_image_paths, selected_options)

            self.task_manager.update_task(task_id, progress=85, message="正在保存结果")
            self.resource_manager.record_history(
                image_output_path=result_url,
                selected_options=selected_options,
                prompt=prompt,
                used_time=used_time,
                mode="generate",
            )

            self.task_manager.complete_task(
                task_id,
                {"image_url": self.public_image_url(result_url, payload=payload), "used_time": used_time},
                "图片生成成功",
            )
        except ValueError as e:
            self.task_manager.fail_task(task_id, str(e), "生成失败")
        except Exception as e:
            logger.exception("Generate task failed: %s", e)
            self.task_manager.fail_task(task_id, "服务器内部错误", "生成失败")

    def run_edit_task(self, task_id: str, payload: dict, logger: logging.Logger):
        try:
            self.task_manager.update_task(task_id, status="running", progress=10, message="正在准备基准图")
            history_image_id = payload["historyImageId"]
            selected_images = payload["selectedImages"]
            selected_options = payload.get("selectedOptions") or {}

            history_file = self.base_dir / "res" / "history" / f"{history_image_id}.png"
            if not history_file.exists():
                raise ValueError("历史图片不存在，请刷新历史记录后重试")

            selected_image_paths = self.resolve_resource_image_paths(selected_images)
            if not selected_image_paths:
                raise ValueError("未找到有效的替换家具图片，请重新选择")

            input_paths = [f"res/history/{history_image_id}.png", *selected_image_paths]
            self.task_manager.update_task(task_id, progress=35, message="正在调用 AI 修改")
            result_url, used_time, prompt = self.image_generator.edit_live_photo(input_paths, selected_options)

            self.task_manager.update_task(task_id, progress=85, message="正在保存结果")
            self.resource_manager.record_history(
                image_output_path=result_url,
                selected_options=selected_options,
                prompt=prompt,
                used_time=used_time,
                mode="edit",
                source_history_id=history_image_id,
            )

            self.task_manager.complete_task(
                task_id,
                {"image_url": self.public_image_url(result_url, payload=payload), "used_time": used_time},
                "历史图片编辑成功",
            )
        except ValueError as e:
            self.task_manager.fail_task(task_id, str(e), "编辑失败")
        except Exception as e:
            logger.exception("Edit task failed: %s", e)
            self.task_manager.fail_task(task_id, "服务器内部错误", "编辑失败")
