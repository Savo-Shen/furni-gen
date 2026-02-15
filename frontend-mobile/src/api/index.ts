import Taro from '@tarojs/taro'
import { BASE_URL } from '../config'

import type {
  DesignOptionsResponse,
  GenerateLivePhotoResponse,
  HistoryItem,
  ResourceCategory,
  TaskCreateResponse,
  TaskStatusResponse,
  UploadResourceResponse,
  DeleteResourceResponse,
  DeleteResourceBatchResponse,
} from './types'

export * from './types'

interface ApiResponse<T> {
  code: number
  message: string
  data: T
}


function unwrapApiResponse<T>(payload: unknown): T {
  if (payload && typeof payload === 'object' && 'code' in payload && 'data' in payload) {
    const typedPayload = payload as ApiResponse<T>
    if (typedPayload.code !== 0) {
      throw new Error(typedPayload.message || '请求失败')
    }
    return typedPayload.data
  }

  // Backward compatibility for old plain-response shape
  return payload as T
}

export const getDesignOptions = async (): Promise<DesignOptionsResponse> => {
  const response = await Taro.request({
    url: `${BASE_URL}/api/design_options`,
  })
  return unwrapApiResponse<DesignOptionsResponse>(response.data)
}

export const getResources = async (): Promise<ResourceCategory[]> => {
  const response = await Taro.request({
    url: `${BASE_URL}/api/resource`,
  })
  return unwrapApiResponse<ResourceCategory[]>(response.data)
}

export const getHistory = async (): Promise<HistoryItem[]> => {
  const response = await Taro.request({
    url: `${BASE_URL}/api/history`,
  })
  return unwrapApiResponse<HistoryItem[]>(response.data)
}

export const generateLivePhoto = async (
  selectedImages: string[],
  selectedOptions: { style: string | null; lighting: string | null },
): Promise<GenerateLivePhotoResponse> => {
  const response = await Taro.request({
    url: `${BASE_URL}/api/generate/live_photo`,
    method: 'POST',
    data: {
      selectedImages,
      selectedOptions,
    },
    header: {
      'Content-Type': 'application/json',
    },
  })
  return unwrapApiResponse<GenerateLivePhotoResponse>(response.data)
}

export const editHistoryPhoto = async (
  historyImageId: string,
  selectedImages: string[],
  selectedOptions: { style: string | null; lighting: string | null },
): Promise<GenerateLivePhotoResponse> => {
  const response = await Taro.request({
    url: `${BASE_URL}/api/generate/edit_history_photo`,
    method: 'POST',
    data: {
      historyImageId,
      selectedImages,
      selectedOptions,
    },
    header: {
      'Content-Type': 'application/json',
    },
  })
  return unwrapApiResponse<GenerateLivePhotoResponse>(response.data)
}

export const createGenerateTask = async (
  selectedImages: string[],
  selectedOptions: { style: string | null; lighting: string | null },
): Promise<TaskCreateResponse> => {
  const response = await Taro.request({
    url: `${BASE_URL}/api/task/generate/live_photo`,
    method: 'POST',
    data: { selectedImages, selectedOptions },
    header: {
      'Content-Type': 'application/json',
    },
  })
  return unwrapApiResponse<TaskCreateResponse>(response.data)
}

export const createEditTask = async (
  historyImageId: string,
  selectedImages: string[],
  selectedOptions: { style: string | null; lighting: string | null },
): Promise<TaskCreateResponse> => {
  const response = await Taro.request({
    url: `${BASE_URL}/api/task/generate/edit_history_photo`,
    method: 'POST',
    data: { historyImageId, selectedImages, selectedOptions },
    header: {
      'Content-Type': 'application/json',
    },
  })
  return unwrapApiResponse<TaskCreateResponse>(response.data)
}

export const getTaskStatus = async (taskId: string): Promise<TaskStatusResponse> => {
  const response = await Taro.request({
    url: `${BASE_URL}/api/task/${taskId}`,
  })
  return unwrapApiResponse<TaskStatusResponse>(response.data)
}

export const uploadResourceImage = async (
  category: string,
  filePath: string,
): Promise<UploadResourceResponse> => {
  const response = await Taro.uploadFile({
    url: `${BASE_URL}/api/resource/upload`,
    filePath,
    name: 'file',
    formData: { category },
  })
  const payload = JSON.parse(response.data)
  return unwrapApiResponse<UploadResourceResponse>(payload)
}

export const deleteResourceImage = async (
  imageId: string,
): Promise<DeleteResourceResponse> => {
  const response = await Taro.request({
    url: `${BASE_URL}/api/resource/delete`,
    method: 'POST',
    data: { imageId },
    header: {
      'Content-Type': 'application/json',
    },
  })
  return unwrapApiResponse<DeleteResourceResponse>(response.data)
}

export const deleteResourceImages = async (
  imageIds: string[],
): Promise<DeleteResourceBatchResponse> => {
  const response = await Taro.request({
    url: `${BASE_URL}/api/resource/delete_batch`,
    method: 'POST',
    data: { imageIds },
    header: {
      'Content-Type': 'application/json',
    },
  })
  return unwrapApiResponse<DeleteResourceBatchResponse>(response.data)
}
