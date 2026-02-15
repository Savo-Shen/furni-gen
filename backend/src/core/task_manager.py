from __future__ import annotations

from datetime import datetime
from threading import Lock
from typing import Any
from uuid import uuid4


class TaskManager:
    def __init__(self):
        self._tasks: dict[str, dict[str, Any]] = {}
        self._lock = Lock()

    def create_task(self, mode: str, payload: dict[str, Any]):
        task_id = str(uuid4())
        now = datetime.now().isoformat(timespec="seconds")
        task = {
            "task_id": task_id,
            "mode": mode,
            "status": "queued",
            "progress": 0,
            "message": "任务已创建",
            "payload": payload,
            "result": None,
            "error": None,
            "created_at": now,
            "updated_at": now,
        }
        with self._lock:
            self._tasks[task_id] = task
        return task_id

    def get_task(self, task_id: str):
        with self._lock:
            task = self._tasks.get(task_id)
            return dict(task) if task else None

    def update_task(
        self,
        task_id: str,
        *,
        status: str | None = None,
        progress: int | None = None,
        message: str | None = None,
        result: Any = None,
        error: str | None = None,
    ):
        with self._lock:
            task = self._tasks.get(task_id)
            if not task:
                return

            if status is not None:
                task["status"] = status
            if progress is not None:
                task["progress"] = max(0, min(100, int(progress)))
            if message is not None:
                task["message"] = message
            if result is not None:
                task["result"] = result
            if error is not None:
                task["error"] = error
            task["updated_at"] = datetime.now().isoformat(timespec="seconds")

    def complete_task(self, task_id: str, result: Any, message: str = "任务完成"):
        self.update_task(
            task_id,
            status="succeeded",
            progress=100,
            message=message,
            result=result,
            error=None,
        )

    def fail_task(self, task_id: str, error: str, message: str = "任务失败"):
        self.update_task(
            task_id,
            status="failed",
            message=message,
            error=error,
        )
