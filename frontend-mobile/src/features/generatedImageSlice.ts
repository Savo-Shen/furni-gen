import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { generateLivePhoto } from '@/api'

export const generateImage = createAsyncThunk(
  'generatedImage/generateImage',
  async ({ selectedImages, selectedOptions }: 
    { 
      selectedImages: string[], 
      selectedOptions: {style: string | null, lighting: string | null} 
    }) => {
    const response = await generateLivePhoto(selectedImages, selectedOptions)
    return response
  }
)

interface GeneratedImageState {
  imageUrl: string | null
  usedTime?: number
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null | undefined
}

const initialState: GeneratedImageState = {
  imageUrl: null,
  usedTime: undefined,
  status: 'idle',
  error: null,
}

export const generatedImageSlice = createSlice({
  name: 'generatedImage',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(generateImage.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(generateImage.fulfilled, (state, action) => {
        state.status = 'succeeded'
        if (action.payload.error) {
          state.status = 'failed'
          state.error = action.payload.error
        } else {
          state.imageUrl = action.payload.image_url
          state.usedTime = action.payload.used_time
        }
      })
      .addCase(generateImage.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
  },
})

export default generatedImageSlice.reducer
