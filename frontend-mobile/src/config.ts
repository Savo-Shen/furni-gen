// src/config.ts
const isDev = process.env.NODE_ENV === 'development';

export const BASE_URL = isDev 
  ? 'http://127.0.0.1:8000' 
  : 'https://api.your-production-site.com';

// 图片基础路径（如果后端返回的是 /imgs/...）
export const IMAGE_BASE_URL = BASE_URL;