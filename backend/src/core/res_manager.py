import os
from pathlib import Path

class ResourceManager:
    def __init__(self, base_dir="res"):
        self.base_dir = Path(__file__).resolve().parent.parent.parent / base_dir

        self.history_images = []
        self.resource_furnitures = []

        self.selected_images = []  # 存储用户选择的图片路径列表

    def get_history_images(self):
        history_dir = self.base_dir / "history"
        history_images = []

        if not os.path.exists(history_dir):
            print(f"History目录不存在: {history_dir}")
            return history_images

        for file_name in sorted(os.listdir(history_dir)):
            file_path = os.path.join(history_dir, file_name)
            ext = os.path.splitext(file_name)[1].lower()
            if os.path.isfile(file_path) and ext in {".png", ".jpg", ".jpeg", ".gif", ".bmp"}:
                image_path = f"/history/{file_name}"
                history_images.append({
                    "id": os.path.splitext(file_name)[0],
                    "imagePaths": image_path,
                    "styles": "示例风格",
                    "colors": "示例视角",
                    "other": "示例要求",
                    "timestamp": "test-timestamp"
                })
        self.history_images = history_images
        return history_images
    
    def get_resource_categories(self):
        imgs_dir = os.path.join(self.base_dir, "imgs")
        categories = []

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
                        if file.lower().endswith((".png", ".jpg", ".jpeg", ".gif", ".bmp")):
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
    
    def select_image(self, image_id):
        self.selected_images.append(image_id)

if __name__ == "__main__":
    res_manager = ResourceManager()
    print(f"资源图片: {res_manager.get_resource_categories()}")