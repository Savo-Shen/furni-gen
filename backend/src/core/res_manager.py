import json
import os
import re
from datetime import datetime
from pathlib import Path


class ResourceManager:
    def __init__(self, base_dir="res"):
        self.base_dir = Path(__file__).resolve().parent.parent.parent / base_dir

        self.history_images = []
        self.resource_furnitures = []

        self.selected_images = []  # 存储用户选择的图片路径列表
        self.allowed_image_extensions = {".png", ".jpg", ".jpeg", ".gif", ".bmp", ".webp", ".svg"}
        self.content_type_to_ext = {
            "image/png": ".png",
            "image/jpeg": ".jpg",
            "image/jpg": ".jpg",
            "image/gif": ".gif",
            "image/bmp": ".bmp",
            "image/webp": ".webp",
            "image/svg+xml": ".svg",
        }

    def get_history_images(self):
        history_dir = self.base_dir / "history"
        history_images = []

        if not os.path.exists(history_dir):
            print(f"History目录不存在: {history_dir}")
            return history_images

        for file_name in sorted(os.listdir(history_dir), reverse=True):
            file_path = os.path.join(history_dir, file_name)
            ext = os.path.splitext(file_name)[1].lower()
            if os.path.isfile(file_path) and ext in {".png", ".jpg", ".jpeg", ".gif", ".bmp"}:
                image_path = f"/history/{file_name}"
                file_stem = os.path.splitext(file_name)[0]
                metadata = self._read_history_metadata(history_dir, file_stem)

                selected_options = metadata.get("selectedOptions", {})
                style = selected_options.get("style", "")
                lighting = selected_options.get("lighting", "")

                history_images.append({
                    "id": file_stem,
                    "imagePaths": image_path,
                    "imagePath": image_path,
                    "styles": style,
                    "lighting": lighting,
                    "colors": "",
                    "other": "",
                    "prompt": metadata.get("prompt", ""),
                    "selectedOptions": selected_options,
                    "usedTime": metadata.get("usedTime"),
                    "timestamp": metadata.get("timestamp", file_stem),
                    "createdAt": metadata.get("createdAt"),
                })
        self.history_images = history_images
        return history_images

    def record_history(
        self,
        image_output_path,
        selected_options,
        prompt,
        used_time,
        mode="generate",
        source_history_id=None,
    ):
        history_dir = self.base_dir / "history"
        history_dir.mkdir(parents=True, exist_ok=True)

        file_name = Path(image_output_path).name
        file_stem = Path(file_name).stem
        metadata_path = history_dir / f"{file_stem}.json"

        metadata = {
            "id": file_stem,
            "imageFile": file_name,
            "imagePath": f"/history/{file_name}",
            "selectedOptions": selected_options,
            "prompt": prompt,
            "usedTime": used_time,
            "mode": mode,
            "sourceHistoryId": source_history_id,
            "timestamp": file_stem,
            "createdAt": datetime.now().isoformat(timespec="seconds"),
        }

        metadata_path.write_text(
            json.dumps(metadata, ensure_ascii=False, indent=2),
            encoding="utf-8"
        )

    def _read_history_metadata(self, history_dir, file_stem):
        metadata_path = history_dir / f"{file_stem}.json"
        if not metadata_path.exists():
            return {}

        try:
            with metadata_path.open("r", encoding="utf-8") as f:
                content = json.load(f)
            if isinstance(content, dict):
                return content
        except (json.JSONDecodeError, OSError):
            return {}

        return {}
    
    def get_resource_categories(self):
        imgs_dir = os.path.join(self.base_dir, "imgs")
        categories = []
        self.resource_furnitures = []

        if not os.path.exists(imgs_dir):
            print(f"家具目录不存在: {imgs_dir}")
            return categories

        # 获取文件夹列表并排序
        for folder_name in sorted(os.listdir(imgs_dir)):
            folder_path = os.path.join(imgs_dir, folder_name)
            
            if os.path.isdir(folder_path):
                furnitures = []
                # 这里的 folder_name 既是名字，也可以作为分类的 ID
                category_id = f"cat_{folder_name}" 
                
                for root, _, files in os.walk(folder_path):
                    for file in files:
                        if file.lower().endswith(tuple(self.allowed_image_extensions)):
                            file_stem = os.path.splitext(file)[0]
                            # 统一使用正斜杠处理 web 路径
                            rel_path = os.path.relpath(os.path.join(root, file), imgs_dir)
                            web_path = f"/imgs/{rel_path.replace(os.sep, '/')}"

                            # 产品 ID 保持唯一
                            product_id = f"prod_{folder_name}_{file_stem}"

                            furnitures.append({
                                "id": product_id,
                                "name": file_stem,
                                "categoryId": category_id, # 👈 增加反向引用，方便前端查找
                                "description": f"{folder_name}类目下的产品",
                                "image": web_path
                            })

                            self.resource_furnitures.append(furnitures[-1])  # 将家具添加到总列表中

                categories.append({
                    "id": category_id, # 👈 显式增加 ID，解决前端 Key 报错
                    "name": folder_name,
                    "furnitures": furnitures
                })

        return categories

    def save_uploaded_resource(self, category_name: str, file_name: str, content: bytes, content_type: str | None = None):
        category = self._sanitize_category_name(category_name)
        if not category:
            raise ValueError("分类名不能为空")

        suffix = self._resolve_upload_suffix(file_name=file_name, content_type=content_type)
        if suffix not in self.allowed_image_extensions:
            raise ValueError("仅支持上传 png/jpg/jpeg/gif/bmp/webp/svg 图片")

        imgs_dir = self.base_dir / "imgs"
        category_dir = imgs_dir / category
        category_dir.mkdir(parents=True, exist_ok=True)

        prefix = self._sanitize_filename_prefix(category)
        next_index = self._next_sequence_index(category_dir, prefix)
        target_name = f"{prefix}_{next_index:04d}{suffix}"
        target_path = category_dir / target_name
        target_path.write_bytes(content)

        return {
            "category": category,
            "file_name": target_name,
            "image_path": f"/imgs/{category}/{target_name}",
        }

    def _resolve_upload_suffix(self, file_name: str, content_type: str | None):
        suffix = Path(file_name or "").suffix.lower()
        if suffix in self.allowed_image_extensions:
            return suffix
        if content_type:
            return self.content_type_to_ext.get(content_type.lower(), "")
        return ""

    def _next_sequence_index(self, category_dir: Path, prefix: str):
        pattern = re.compile(rf"^{re.escape(prefix)}_(\d+)$")
        max_index = 0
        for file in category_dir.iterdir():
            if not file.is_file():
                continue
            if file.suffix.lower() not in self.allowed_image_extensions:
                continue
            match = pattern.match(file.stem)
            if match:
                value = int(match.group(1))
                max_index = max(max_index, value)
        return max_index + 1

    def _sanitize_category_name(self, name: str):
        raw = (name or "").strip()
        safe = re.sub(r'[\\/:*?"<>|]+', "_", raw)
        safe = re.sub(r"\s+", " ", safe)
        return safe[:50].strip()

    def _sanitize_stem(self, stem: str):
        raw = (stem or "upload").strip()
        safe = re.sub(r'[^0-9A-Za-z\u4e00-\u9fff_-]+', "_", raw)
        safe = safe.strip("_")
        return (safe or "upload")[:60]

    def _sanitize_filename_prefix(self, stem: str):
        base = self._sanitize_stem(stem)
        base = re.sub(r"_+", "_", base)
        return base or "resource"
    
    def select_image(self, image_id):
        self.selected_images.append(image_id)

    def delete_resource_image(self, image_id: str):
        if not image_id:
            raise ValueError("图片 ID 不能为空")

        categories = self.get_resource_categories()
        target_item = None
        for category in categories:
            for furniture in category.get("furnitures", []):
                if furniture.get("id") == image_id:
                    target_item = furniture
                    break
            if target_item:
                break

        if not target_item:
            raise ValueError("未找到对应的图片资源")

        image_web_path = target_item.get("image", "")
        relative_path = image_web_path.lstrip("/")
        file_path = self.base_dir / relative_path

        if not file_path.exists():
            raise ValueError("目标文件不存在，可能已被删除")

        file_path.unlink()
        return {"deleted": True, "imageId": image_id}

    def delete_resource_images(self, image_ids: list[str]):
        if not image_ids:
            raise ValueError("至少选择一张图片")

        deleted_ids = []
        for image_id in image_ids:
            self.delete_resource_image(image_id)
            deleted_ids.append(image_id)

        return {"deleted": True, "count": len(deleted_ids), "imageIds": deleted_ids}

if __name__ == "__main__":
    res_manager = ResourceManager()
    print(f"资源图片: {res_manager.get_resource_categories()}")
