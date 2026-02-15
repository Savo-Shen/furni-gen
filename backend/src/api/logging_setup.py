import logging
import os


class Suppress200AccessLogFilter(logging.Filter):
    def filter(self, record: logging.LogRecord) -> bool:
        message = record.getMessage()
        return " 200 " not in message


def configure_logging():
    hide_200 = os.getenv("HIDE_200_ACCESS_LOG", "true").strip().lower() in {"1", "true", "yes", "on"}
    if not hide_200:
        return

    access_logger = logging.getLogger("uvicorn.access")
    if any(isinstance(item, Suppress200AccessLogFilter) for item in access_logger.filters):
        return
    access_logger.addFilter(Suppress200AccessLogFilter())
