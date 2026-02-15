from pydantic import BaseModel, Field


class SelectedOptions(BaseModel):
    style: str = Field(min_length=1)
    lighting: str = Field(min_length=1)


class EditableSelectedOptions(BaseModel):
    style: str | None = Field(default=None, min_length=1)
    lighting: str | None = Field(default=None, min_length=1)


class GenerateLivePhotoRequest(BaseModel):
    selectedImages: list[str] = Field(min_length=1)
    selectedOptions: SelectedOptions


class EditHistoryPhotoRequest(BaseModel):
    historyImageId: str = Field(min_length=1)
    selectedImages: list[str] = Field(min_length=1)
    selectedOptions: EditableSelectedOptions | None = None


class DeleteResourceRequest(BaseModel):
    imageId: str = Field(min_length=1)


class DeleteResourceBatchRequest(BaseModel):
    imageIds: list[str] = Field(min_length=1)


class TaskCreateResponse(BaseModel):
    task_id: str
