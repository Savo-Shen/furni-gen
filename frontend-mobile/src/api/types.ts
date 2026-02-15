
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

export interface TaskCreateResponse {
  task_id: string
}

export interface TaskStatusResponse {
  task_id: string
  mode: 'generate' | 'edit' | string
  status: 'queued' | 'running' | 'succeeded' | 'failed'
  progress: number
  message: string
  result: GenerateLivePhotoResponse | null
  error: string | null
  created_at: string
  updated_at: string
}

export interface UploadResourceResponse {
  category: string
  file_name: string
  image_path: string
}

export interface DeleteResourceResponse {
  deleted: boolean
  imageId: string
}

export interface DeleteResourceBatchResponse {
  deleted: boolean
  count: number
  imageIds: string[]
}

export interface HistoryItem {
  id: string
  imagePath: string
  imagePaths?: string
  styles?: string
  lighting?: string
  colors?: string
  other?: string
  prompt?: string
  selectedOptions?: {
    style?: string
    lighting?: string
  }
  usedTime?: number
  timestamp?: string
  createdAt?: string
  mode?: 'generate' | 'edit' | string
  sourceHistoryId?: string | null
}