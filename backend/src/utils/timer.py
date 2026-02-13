import time
import functools

def timer(label="执行任务"):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            start = time.perf_counter()
            result = func(*args, **kwargs)
            end = time.perf_counter()
            print(f"[{label}] {func.__name__} 耗时: {end - start:.2f}s")
            return result
        return wrapper
    return decorator
