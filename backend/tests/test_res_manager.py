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

    manager = ResourceManager(base_dir=str(base_dir))
    history = manager.get_history_images()

    assert len(history) == 1
    assert history[0]["id"] == "20260101_000000"
    assert history[0]["imagePaths"] == "/history/20260101_000000.png"
