from pathlib import Path
from datetime import datetime

from src.utils.gemini_client import GeminiClient


class ImageGenerator:
    def __init__(self, aspect_ratio="5:4", resolution="2K"):
        self.gemini_client = GeminiClient()

        self.aspect_ratio = aspect_ratio
        self.resolution = resolution

    def build_prompt(self, configs):
        return f"根据现有家具图片，生成一个{configs["style"]}的浴室布局设计效果图，光线以{configs["lighting"]}为主"

    def build_edit_prompt(self, configs=None):
        base_prompt = "根据现有的实景图，将其中的部分家具修改为图片提供的家具，其他所有细节保持不变。"
        if not configs:
            return base_prompt

        style = configs.get("style")
        lighting = configs.get("lighting")
        extra = []
        if style:
            extra.append(f"风格偏向{style}")
        if lighting:
            extra.append(f"光线偏向{lighting}")
        if not extra:
            return base_prompt
        return base_prompt + " " + "，".join(extra) + "。"

    def build_live_photo(self, imagePaths, configs):
        print("生成浴室布局设计效果图...")

        if not imagePaths or not configs:
            raise ValueError("图片路径和配置不能为空")

        prompt = self.build_prompt(configs)

        image, usedTime = self.gemini_client.generate_photo(
            image_paths=imagePaths,
            prompt=prompt,
            aspect_ratio=self.aspect_ratio,
            resolution=self.resolution
        )

        return self.save_image(image), usedTime, prompt

    def edit_live_photo(self, imagePaths, configs=None):
        print("编辑实景图，替换家具、风格等...")

        if not imagePaths:
            raise ValueError("图片路径不能为空")

        prompt = self.build_edit_prompt(configs)

        image, usedTime = self.gemini_client.generate_photo(
            image_paths=imagePaths,
            prompt=prompt,
            aspect_ratio=self.aspect_ratio,
            resolution=self.resolution
        )

        return self.save_image(image), usedTime, prompt

    def save_image(self, image):
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        output_path = "history/" + f"{timestamp}.png"
        image.save(Path(__file__).resolve().parent.parent.parent / "res" / f"{output_path}" )
        print(f"生成的图片已保存到: {"res/" + output_path}")
        return output_path
