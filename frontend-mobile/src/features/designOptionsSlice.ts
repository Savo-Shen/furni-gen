import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { getDesignOptions } from '@/api'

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
  selectedOptions: {
    style: string | null
    lighting: string | null
  }
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null | undefined
}

const initialState: DesignOptionsState = {
  options: {
    styles: [],
    lighting: [],
  },
  selectedOptions: {
    style: null,
    lighting: null,
  },
  status: 'idle',
  error: null,
}

export const designOptionsSlice = createSlice({
  name: 'designOptions',
  initialState,
  // reducers是处理内部的，一般是同步操作
  reducers: {
    selectDesignOption: (state, action) => {
      state.selectedOptions = action.payload
    }
  },
  // extraReducers是处理外部的，一般是异步操作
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

export const { selectDesignOption } = designOptionsSlice.actions
export default designOptionsSlice.reducer
