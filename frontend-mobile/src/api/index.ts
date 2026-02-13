import Taro from '@tarojs/taro'
import { BASE_URL } from '../config'

export const getDesignOptions = async () => {
  const response = await Taro.request({
    url: `${BASE_URL}/api/design_options`,
  })
  return response.data
}

export const getResources = async () => {
  const response = await Taro.request({
    url: `${BASE_URL}/api/resource`,
  })
  return response.data
}

export const getHistory = async () => {
  const response = await Taro.request({
    url: `${BASE_URL}/api/history`,
  })
  return response.data
}

export const generateLivePhoto = async (imagePaths: string[], configs: any) => {
  const response = await Taro.request({
    url: `${BASE_URL}/api/generate/live_photo`,
    method: 'POST',
    data: {
      imagePaths,
      configs,
    },
    header: {
      'Content-Type': 'application/json',
    },
  })
  return response.data
}
