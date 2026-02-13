import os 
from openai import OpenAI
from dotenv import load_dotenv

class QwenClient:
    def __init__(self):
        self.load_env()
        self.client = OpenAI(
            api_key=os.getenv("DASHSCOPE_API_KEY"),
            base_url=os.getenv("DASHSCOPE_URL")
        )
        self.model=os.getenv("model")

    def load_env(self):
        # 1. 获取当前脚本 (test.py) 的绝对路径
        current_dir = os.path.dirname(os.path.abspath(__file__))

        # 2. 计算项目主目录路径 (即 test.py 的上一级目录)
        project_root = os.path.dirname(current_dir)

        # 3. 拼接 .env 文件的完整路径
        env_path = os.path.join(project_root, '.env')

        # 4. 加载 .env 文件
        load_dotenv(dotenv_path=env_path)

    def create_chat_completion(self, image_url: str = "https://dashscope.oss-cn-beijing.aliyuncs.com/images/dog_and_girl.jpeg", prompt: str = "这是什么"):
        print(f"正在使用模型 {self.model} 进行图文对话生成...")
        messages=[{
            "role": "user",
            "content": [
                {
                    "type": "image_url",
                    "image_url": {"url": image_url}
                },
                {
                    "type": "text", 
                    "text": prompt
                },
            ]
        }]
        completion = self.client.chat.completions.create(
            model=self.model,
            messages=messages
        )
        print("图文对话生成完成。")
        return completion.choices[0].message.content

if __name__ == "__main__":

    image_url = "https://pub-9b36f9f58a1045b2854222363572a838.r2.dev/QB022/1;grey/NC00001.jpg"
    prompt = "请帮我用一句话描述这张图片的内容。"

    qwen_client = QwenClient()
    response = qwen_client.create_chat_completion(image_url=image_url, prompt=prompt)
    print(response)