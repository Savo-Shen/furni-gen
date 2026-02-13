import os
from pathlib import Path
from dotenv import load_dotenv
from google import genai
from google.genai import types
from PIL import Image

from src.utils.timer import timer

class GeminiClient:
    def __init__(self):

        self.project_path = Path(__file__).resolve().parent.parent.parent
        load_dotenv(dotenv_path=self.project_path / '.env')

        self.client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

    @timer(label="生成图片用时")
    def generate_photo(self, image_paths, prompt, aspect_ratio="5:4", resolution="2K"):
        print(f"正在根据提示生成图片: {prompt}")
        
        images = [Image.open(self.project_path / path) for path in image_paths]

        try:
            response = self.client.models.generate_content(
                model="gemini-3-pro-image-preview",
                contents=[prompt] + images,
                config=types.GenerateContentConfig(
                    response_modalities=['TEXT', 'IMAGE'],
                    image_config=types.ImageConfig(
                        aspect_ratio=aspect_ratio,
                        image_size=resolution
                    ),
                )
            )
        except Exception as e:
            print(f"生成图片时出错: {e}")
            raise ValueError(f"图片生成失败，请检查日志获取更多信息。 {e}")

        for part in response.parts:
            if part.text is not None:
                print(part.text)
            elif image := part.as_image():
                return image

if __name__ == "__main__":


    prompt = "An office group photo of these people, they are making funny faces."
    aspect_ratio = "5:4" # "1:1","2:3","3:2","3:4","4:3","4:5","5:4","9:16","16:9","21:9"
    resolution = "2K" # "1K", "2K", "4K"

    imagePaths = [
        'person1.png',
        'person2.png',
        'person3.png',
        'person4.png',
        'person5.png',
    ]

    geminiClient = GeminiClient()
    geminiClient.generate_photo(
        prompt=prompt,
        image_paths=imagePaths,
        aspect_ratio=aspect_ratio,
        resolution=resolution
    )