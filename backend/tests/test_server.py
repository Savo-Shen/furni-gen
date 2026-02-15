from fastapi.testclient import TestClient
import time

import src.server as server_module


client = TestClient(server_module.app)


def test_design_options_response_shape():
    response = client.get("/api/design_options")

    assert response.status_code == 200
    payload = response.json()
    assert payload["code"] == 0
    assert payload["message"] == "ok"
    assert "styles" in payload["data"]
    assert "lighting" in payload["data"]


def test_generate_live_photo_validation_error():
    response = client.post(
        "/api/generate/live_photo",
        json={"selectedImages": ["prod_a"]},
    )

    assert response.status_code == 422
    payload = response.json()
    assert payload["code"] == 422
    assert payload["message"] == "请求参数校验失败"


def test_generate_live_photo_unknown_image_id():
    server_module.resourceManager.resource_furnitures = []

    response = client.post(
        "/api/generate/live_photo",
        json={
            "selectedImages": ["not_exists"],
            "selectedOptions": {"style": "法式奶油风", "lighting": "纯白无影灯"},
        },
    )

    assert response.status_code == 400
    payload = response.json()
    assert payload["code"] == 400


def test_generate_live_photo_success(monkeypatch):
    server_module.resourceManager.resource_furnitures = [
        {"id": "prod_toilet_1", "image": "/imgs/马桶/马桶1.png"}
    ]
    captured_history = {}

    def fake_build_live_photo(image_paths, selected_options):
        assert image_paths == ["res/imgs/马桶/马桶1.png"]
        assert selected_options["style"] == "法式奶油风"
        assert selected_options["lighting"] == "纯白无影灯"
        return "history/20260101_000000.png", 1.23, "测试 prompt"

    def fake_record_history(image_output_path, selected_options, prompt, used_time, mode=None, source_history_id=None):
        captured_history["image_output_path"] = image_output_path
        captured_history["selected_options"] = selected_options
        captured_history["prompt"] = prompt
        captured_history["used_time"] = used_time
        captured_history["mode"] = mode
        captured_history["source_history_id"] = source_history_id

    monkeypatch.setattr(server_module.imageGenerator, "build_live_photo", fake_build_live_photo)
    monkeypatch.setattr(server_module.resourceManager, "record_history", fake_record_history)

    response = client.post(
        "/api/generate/live_photo",
        json={
            "selectedImages": ["prod_toilet_1"],
            "selectedOptions": {"style": "法式奶油风", "lighting": "纯白无影灯"},
        },
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["code"] == 0
    assert payload["data"]["image_url"].endswith("history/20260101_000000.png")
    assert payload["data"]["used_time"] == 1.23
    assert captured_history["prompt"] == "测试 prompt"
    assert captured_history["selected_options"]["style"] == "法式奶油风"
    assert captured_history["mode"] == "generate"


def test_edit_history_photo_validation_error():
    response = client.post(
        "/api/generate/edit_history_photo",
        json={"historyImageId": "abc"},
    )

    assert response.status_code == 422
    payload = response.json()
    assert payload["code"] == 422


def test_edit_history_photo_success(monkeypatch, tmp_path):
    history_dir = server_module.BASE_DIR / "res" / "history"
    history_dir.mkdir(parents=True, exist_ok=True)
    history_file = history_dir / "history_test.png"
    history_file.write_bytes(b"png")

    server_module.resourceManager.resource_furnitures = [
        {"id": "prod_toilet_1", "image": "/imgs/马桶/马桶1.png"}
    ]
    captured_history = {}

    def fake_edit_live_photo(image_paths, selected_options):
        assert image_paths[0] == "res/history/history_test.png"
        assert image_paths[1] == "res/imgs/马桶/马桶1.png"
        assert selected_options["style"] == "法式奶油风"
        return "history/20260101_100000.png", 1.1, "编辑 prompt"

    def fake_record_history(image_output_path, selected_options, prompt, used_time, mode, source_history_id):
        captured_history["image_output_path"] = image_output_path
        captured_history["selected_options"] = selected_options
        captured_history["prompt"] = prompt
        captured_history["used_time"] = used_time
        captured_history["mode"] = mode
        captured_history["source_history_id"] = source_history_id

    monkeypatch.setattr(server_module.imageGenerator, "edit_live_photo", fake_edit_live_photo)
    monkeypatch.setattr(server_module.resourceManager, "record_history", fake_record_history)

    response = client.post(
        "/api/generate/edit_history_photo",
        json={
            "historyImageId": "history_test",
            "selectedImages": ["prod_toilet_1"],
            "selectedOptions": {"style": "法式奶油风", "lighting": "纯白无影灯"},
        },
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["code"] == 0
    assert payload["data"]["image_url"].endswith("history/20260101_100000.png")
    assert captured_history["mode"] == "edit"
    assert captured_history["source_history_id"] == "history_test"

    if history_file.exists():
        history_file.unlink()


def test_upload_resource_image_success(monkeypatch, tmp_path):
    monkeypatch.setattr(server_module.resourceManager, "base_dir", tmp_path / "res")

    response = client.post(
        "/api/resource/upload",
        data={"category": "自定义分类"},
        files={"file": ("original_name.png", b"fake-image-data", "image/png")},
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["code"] == 0
    assert payload["data"]["category"] == "自定义分类"
    assert payload["data"]["image_path"] == "/imgs/自定义分类/自定义分类_0001.png"


def test_upload_resource_image_invalid_extension(monkeypatch, tmp_path):
    monkeypatch.setattr(server_module.resourceManager, "base_dir", tmp_path / "res")

    response = client.post(
        "/api/resource/upload",
        data={"category": "自定义分类"},
        files={"file": ("test.txt", b"text-data", "text/plain")},
    )

    assert response.status_code == 400
    payload = response.json()
    assert payload["code"] == 400


def test_upload_resource_image_without_filename_suffix(monkeypatch, tmp_path):
    monkeypatch.setattr(server_module.resourceManager, "base_dir", tmp_path / "res")

    response = client.post(
        "/api/resource/upload",
        data={"category": "淋浴"},
        files={"file": ("wxfile_temp", b"fake-image-data", "image/jpeg")},
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["code"] == 0
    assert payload["data"]["file_name"] == "淋浴_0001.jpg"


def test_delete_resource_image_success(monkeypatch, tmp_path):
    monkeypatch.setattr(server_module.resourceManager, "base_dir", tmp_path / "res")
    imgs_dir = tmp_path / "res" / "imgs" / "马桶"
    imgs_dir.mkdir(parents=True, exist_ok=True)
    (imgs_dir / "马桶1.png").write_bytes(b"png")

    response = client.post("/api/resource/delete", json={"imageId": "prod_马桶_马桶1"})

    assert response.status_code == 200
    payload = response.json()
    assert payload["code"] == 0
    assert payload["data"]["deleted"] is True


def test_delete_resource_image_not_found():
    response = client.post("/api/resource/delete", json={"imageId": "prod_not_exists"})

    assert response.status_code == 400
    payload = response.json()
    assert payload["code"] == 400


def test_delete_resource_images_success(monkeypatch, tmp_path):
    monkeypatch.setattr(server_module.resourceManager, "base_dir", tmp_path / "res")
    imgs_dir = tmp_path / "res" / "imgs" / "马桶"
    imgs_dir.mkdir(parents=True, exist_ok=True)
    (imgs_dir / "马桶1.png").write_bytes(b"png")
    (imgs_dir / "马桶2.png").write_bytes(b"png")

    response = client.post(
        "/api/resource/delete_batch",
        json={"imageIds": ["prod_马桶_马桶1", "prod_马桶_马桶2"]},
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["code"] == 0
    assert payload["data"]["count"] == 2


def test_create_generate_task_and_poll(monkeypatch):
    server_module.resourceManager.resource_furnitures = [
        {"id": "prod_toilet_1", "image": "/imgs/马桶/马桶1.png"}
    ]

    def fake_build_live_photo(image_paths, selected_options):
        return "history/20260101_000111.png", 1.11, "task prompt"

    monkeypatch.setattr(server_module.imageGenerator, "build_live_photo", fake_build_live_photo)

    response = client.post(
        "/api/task/generate/live_photo",
        json={
            "selectedImages": ["prod_toilet_1"],
            "selectedOptions": {"style": "法式奶油风", "lighting": "纯白无影灯"},
        },
    )
    assert response.status_code == 200
    task_id = response.json()["data"]["task_id"]

    latest = None
    for _ in range(20):
        status_response = client.get(f"/api/task/{task_id}")
        assert status_response.status_code == 200
        latest = status_response.json()["data"]
        if latest["status"] == "succeeded":
            break
        time.sleep(0.05)

    assert latest is not None
    assert latest["status"] == "succeeded"
    assert latest["result"]["image_url"].endswith("history/20260101_000111.png")
