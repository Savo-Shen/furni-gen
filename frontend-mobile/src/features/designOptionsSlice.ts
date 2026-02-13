import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { getDesignOptions } from '@/api'
import { styles } from '@tarojs/shared/dist/template'

export const fetchDesignOptions = createAsyncThunk(
  'designOptions/fetchDesignOptions',
  async () => {
    const response = await getDesignOptions()
    return response
  }
)

interface DesignOptionsState {
  options: {
    styles: string[]
    lighting: string[]
  }
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null | undefined
}

const initialState: DesignOptionsState = {
  options: {
    styles: [],
    lighting: [],
  },
  status: 'idle',
  error: null,
}

export const designOptionsSlice = createSlice({
  name: 'designOptions',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDesignOptions.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchDesignOptions.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.options = action.payload
      })
      .addCase(fetchDesignOptions.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
  },
})

export default designOptionsSlice.reducer
