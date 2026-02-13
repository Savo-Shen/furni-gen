from src.core.res_manager import ResourceManager
from src.core.image_gen import ImageGenerator

def edit_live_photo():
    imageGenerator = ImageGenerator()

    imagePaths = [
        "res/history/20260212_002045.png",
        "res/imgs/马桶/马桶2.png"
    ]

    imageGenerator.edit_live_photo(imagePaths)

def main():
    imageGenerator = ImageGenerator()

    imagePaths = [
        "res/imgs/花洒（沐浴）/花洒2.jpg",
        "res/imgs/马桶/马桶1.png",
        "res/imgs/洗手台/洗脸盆1.webp"
    ]

    configs = {
        "style": "法式奶油风",
        "lighting": "纯白无影灯"
    }

    result_path = imageGenerator.build_live_photo(imagePaths, configs)
    print(f"生成的图片路径: {result_path}")

if __name__ == "__main__":
    main()
    # edit_live_photo()
