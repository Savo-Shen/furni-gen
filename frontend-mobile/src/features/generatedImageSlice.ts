import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { generateLivePhoto } from '@/api'

export const generateImage = createAsyncThunk(
  'generatedImage/generateImage',
  async ({ imagePaths, configs }: { imagePaths: string[], configs: any }) => {
    const response = await generateLivePhoto(imagePaths, configs)
    return response
  }
)

interface GeneratedImageState {
  imageUrl: string | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null | undefined
}

const initialState: GeneratedImageState = {
  imageUrl: null,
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
        state.imageUrl = action.payload.image_url
      })
      .addCase(generateImage.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
  },
})

export default generatedImageSlice.reducer
