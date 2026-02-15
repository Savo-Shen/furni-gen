import json
from pathlib import Path

from src.core.res_manager import ResourceManager


def test_get_resource_categories(tmp_path: Path):
    base_dir = tmp_path / "res"
    chair_dir = base_dir / "imgs" / "椅子"
    chair_dir.mkdir(parents=True, exist_ok=True)
    (chair_dir / "椅子1.png").write_bytes(b"png")
    (chair_dir / "readme.txt").write_text("ignore me", encoding="utf-8")

    manager = ResourceManager(base_dir=str(base_dir))
    categories = manager.get_resource_categories()

    assert len(categories) == 1
    assert categories[0]["id"] == "cat_椅子"
    assert len(categories[0]["furnitures"]) == 1
    assert categories[0]["furnitures"][0]["image"] == "/imgs/椅子/椅子1.png"


def test_get_history_images(tmp_path: Path):
    base_dir = tmp_path / "res"
    history_dir = base_dir / "history"
    history_dir.mkdir(parents=True, exist_ok=True)
    (history_dir / "20260101_000000.png").write_bytes(b"png")
    (history_dir / "note.md").write_text("ignore me", encoding="utf-8")
    (history_dir / "20260101_000000.json").write_text(
        json.dumps(
            {
                "prompt": "test prompt",
                "selectedOptions": {"style": "法式奶油风", "lighting": "纯白无影灯"},
                "usedTime": 1.25,
                "createdAt": "2026-01-01T00:00:00",
                "timestamp": "20260101_000000",
            },
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )

    manager = ResourceManager(base_dir=str(base_dir))
    history = manager.get_history_images()

    assert len(history) == 1
    assert history[0]["id"] == "20260101_000000"
    assert history[0]["imagePaths"] == "/history/20260101_000000.png"
    assert history[0]["prompt"] == "test prompt"
    assert history[0]["selectedOptions"]["style"] == "法式奶油风"
    assert history[0]["usedTime"] == 1.25


def test_record_history(tmp_path: Path):
    base_dir = tmp_path / "res"
    manager = ResourceManager(base_dir=str(base_dir))

    manager.record_history(
        image_output_path="history/20260101_123000.png",
        selected_options={"style": "现代简约", "lighting": "自然光"},
        prompt="根据现有家具图片生成方案",
        used_time=2.5,
    )

    metadata_path = base_dir / "history" / "20260101_123000.json"
    assert metadata_path.exists()

    content = json.loads(metadata_path.read_text(encoding="utf-8"))
    assert content["id"] == "20260101_123000"
    assert content["selectedOptions"]["style"] == "现代简约"
    assert content["usedTime"] == 2.5


def test_save_uploaded_resource_sequential_naming(tmp_path: Path):
    base_dir = tmp_path / "res"
    manager = ResourceManager(base_dir=str(base_dir))

    first = manager.save_uploaded_resource("马桶", "a.png", b"img")
    second = manager.save_uploaded_resource("马桶", "b.jpg", b"img")

    assert first["file_name"] == "马桶_0001.png"
    assert second["file_name"] == "马桶_0002.jpg"
