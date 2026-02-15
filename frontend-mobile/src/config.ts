const isDev = process.env.NODE_ENV === 'development'

const envApiBaseUrl = process.env.TARO_APP_API_BASE_URL?.trim()

export const BASE_URL = envApiBaseUrl
  || (isDev ? 'http://127.0.0.1:8000' : 'https://api.your-production-site.com')

export const IMAGE_BASE_URL = BASE_URL
