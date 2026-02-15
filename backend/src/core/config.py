import yaml
import os
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List

# 基础路径定义
BASE_DIR = Path(__file__).resolve().parent.parent.parent

class DesignOptions(BaseModel):
    styles: List[str]
    lighting: List[str]

class AppConfig(BaseModel):
    design_options: DesignOptions
    aspect_ratio: str = Field(default="5:4")
    resolution: str = Field(default="2K")
    base_url: str = Field(default="http://localhost:8000/")

def load_app_config() -> AppConfig:
    config_path = BASE_DIR / "config" / "settings.yaml"
    
    if not config_path.exists():
        raise FileNotFoundError(f"配置文件未找到: {config_path}")
        
    with open(config_path, "r", encoding="utf-8") as f:
        data = yaml.safe_load(f)
        app_config = AppConfig(**data)

    env_base_url = os.getenv("APP_BASE_URL", "").strip()
    if env_base_url:
        app_config.base_url = env_base_url if env_base_url.endswith("/") else f"{env_base_url}/"

    return app_config

# 全局配置实例
config = load_app_config()
