import Taro from '@tarojs/taro'
import { BASE_URL } from '../config'

interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

export interface DesignOptionsResponse {
  styles: string[]
  lighting: string[]
}

export interface ResourceItem {
  id: string
  name: string
  categoryId: string
  description: string
  image: string
}

export interface ResourceCategory {
  id: string
  name: string
  furnitures: ResourceItem[]
}

export interface GenerateLivePhotoResponse {
  image_url: string
  used_time: number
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

export const getHistory = async (): Promise<unknown[]> => {
  const response = await Taro.request({
    url: `${BASE_URL}/api/history`,
  })
  return unwrapApiResponse<unknown[]>(response.data)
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
