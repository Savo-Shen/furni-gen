import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import Taro from '@tarojs/taro'
import {
  createEditTask,
  createGenerateTask,
  getTaskStatus,
  type GenerateLivePhotoResponse,
  type TaskStatusResponse,
} from '@/api'

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))
const ACTIVE_TASK_STORAGE_KEY = 'generated_image_active_task'

type GeneratedMode = 'generate' | 'edit'

interface ActiveTaskCache {
  taskId: string
  mode: GeneratedMode
}

interface GeneratedImageState {
  imageUrl: string | null
  usedTime?: number
  mode: GeneratedMode | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null | undefined
  progress: number
  progressMessage: string
  taskId: string | null
}

const initialState: GeneratedImageState = {
  imageUrl: null,
  usedTime: undefined,
  mode: null,
  status: 'idle',
  error: null,
  progress: 0,
  progressMessage: '待开始',
  taskId: null,
}

const saveActiveTask = (taskId: string, mode: GeneratedMode) => {
  Taro.setStorageSync(ACTIVE_TASK_STORAGE_KEY, { taskId, mode } as ActiveTaskCache)
}

const loadActiveTask = (): ActiveTaskCache | null => {
  const cached = Taro.getStorageSync(ACTIVE_TASK_STORAGE_KEY)
  if (!cached || typeof cached !== 'object') return null
  if (!('taskId' in cached) || !('mode' in cached)) return null
  const taskId = String(cached.taskId || '')
  const mode = cached.mode as GeneratedMode
  if (!taskId || (mode !== 'generate' && mode !== 'edit')) return null
  return { taskId, mode }
}

const clearActiveTask = () => {
  Taro.removeStorageSync(ACTIVE_TASK_STORAGE_KEY)
}

const pollTaskUntilDone = async (
  taskId: string,
  thunkAPI: {
    dispatch: (action: unknown) => void
  },
): Promise<GenerateLivePhotoResponse> => {
  for (let i = 0; i < 360; i += 1) {
    const task = await getTaskStatus(taskId)
    thunkAPI.dispatch(
      generatedImageSlice.actions.setTaskStatus({
        taskId,
        progress: task.progress,
        message: task.message || '处理中',
      }),
    )
    if (task.status === 'succeeded' && task.result) {
      clearActiveTask()
      return task.result as GenerateLivePhotoResponse
    }
    if (task.status === 'failed') {
      clearActiveTask()
      throw new Error(task.error || task.message || '任务失败')
    }
    await sleep(800)
  }

  throw new Error('任务超时，请重试')
}

export const generateImage = createAsyncThunk(
  'generatedImage/generateImage',
  async (
    {
      selectedImages,
      selectedOptions,
    }: {
      selectedImages: string[]
      selectedOptions: { style: string | null; lighting: string | null }
    },
    thunkAPI,
  ) => {
    const createResp = await createGenerateTask(selectedImages, selectedOptions)
    saveActiveTask(createResp.task_id, 'generate')
    thunkAPI.dispatch(
      generatedImageSlice.actions.setTaskStatus({
        taskId: createResp.task_id,
        progress: 0,
        message: '任务已创建',
      }),
    )
    return pollTaskUntilDone(createResp.task_id, thunkAPI)
  },
)

export const editImageFromHistory = createAsyncThunk(
  'generatedImage/editImageFromHistory',
  async (
    {
      historyImageId,
      selectedImages,
      selectedOptions,
    }: {
      historyImageId: string
      selectedImages: string[]
      selectedOptions: { style: string | null; lighting: string | null }
    },
    thunkAPI,
  ) => {
    const createResp = await createEditTask(historyImageId, selectedImages, selectedOptions)
    saveActiveTask(createResp.task_id, 'edit')
    thunkAPI.dispatch(
      generatedImageSlice.actions.setTaskStatus({
        taskId: createResp.task_id,
        progress: 0,
        message: '任务已创建',
      }),
    )
    return pollTaskUntilDone(createResp.task_id, thunkAPI)
  },
)

export const resumeActiveTask = createAsyncThunk(
  'generatedImage/resumeActiveTask',
  async (_, thunkAPI) => {
    const cached = loadActiveTask()
    if (!cached) {
      return null
    }

    thunkAPI.dispatch(
      generatedImageSlice.actions.setTaskRunning({
        mode: cached.mode,
        taskId: cached.taskId,
        message: '正在恢复任务进度',
      }),
    )

    const firstTask: TaskStatusResponse = await getTaskStatus(cached.taskId)
    thunkAPI.dispatch(
      generatedImageSlice.actions.setTaskStatus({
        taskId: cached.taskId,
        progress: firstTask.progress,
        message: firstTask.message || '处理中',
      }),
    )

    if (firstTask.status === 'succeeded' && firstTask.result) {
      clearActiveTask()
      return { mode: cached.mode, result: firstTask.result as GenerateLivePhotoResponse }
    }
    if (firstTask.status === 'failed') {
      clearActiveTask()
      throw new Error(firstTask.error || firstTask.message || '任务失败')
    }

    const result = await pollTaskUntilDone(cached.taskId, thunkAPI)
    return { mode: cached.mode, result }
  },
)

export const generatedImageSlice = createSlice({
  name: 'generatedImage',
  initialState,
  reducers: {
    setTaskRunning: (state, action) => {
      state.status = 'loading'
      state.mode = action.payload.mode
      state.taskId = action.payload.taskId
      state.error = null
      state.progressMessage = action.payload.message || '处理中'
    },
    setTaskStatus: (state, action) => {
      state.taskId = action.payload.taskId
      state.progress = action.payload.progress
      state.progressMessage = action.payload.message
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(generateImage.pending, (state) => {
        state.status = 'loading'
        state.mode = 'generate'
        state.error = null
        state.progress = 0
        state.progressMessage = '准备开始'
      })
      .addCase(generateImage.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.imageUrl = action.payload.image_url
        state.usedTime = action.payload.used_time
        state.progress = 100
        state.progressMessage = '渲染完成'
      })
      .addCase(generateImage.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
        state.progressMessage = '任务失败'
      })

      .addCase(editImageFromHistory.pending, (state) => {
        state.status = 'loading'
        state.mode = 'edit'
        state.error = null
        state.progress = 0
        state.progressMessage = '准备开始'
      })
      .addCase(editImageFromHistory.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.imageUrl = action.payload.image_url
        state.usedTime = action.payload.used_time
        state.progress = 100
        state.progressMessage = '渲染完成'
      })
      .addCase(editImageFromHistory.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
        state.progressMessage = '任务失败'
      })

      .addCase(resumeActiveTask.fulfilled, (state, action) => {
        if (!action.payload) return
        state.status = 'succeeded'
        state.mode = action.payload.mode
        state.error = null
        state.imageUrl = action.payload.result.image_url
        state.usedTime = action.payload.result.used_time
        state.progress = 100
        state.progressMessage = '渲染完成'
      })
      .addCase(resumeActiveTask.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
        state.progressMessage = '任务失败'
      })
  },
})

export default generatedImageSlice.reducer
