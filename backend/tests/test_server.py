from fastapi.testclient import TestClient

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

    def fake_build_live_photo(image_paths, selected_options):
        assert image_paths == ["res/imgs/马桶/马桶1.png"]
        assert selected_options["style"] == "法式奶油风"
        assert selected_options["lighting"] == "纯白无影灯"
        return "history/20260101_000000.png", 1.23

    monkeypatch.setattr(server_module.imageGenerator, "build_live_photo", fake_build_live_photo)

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
