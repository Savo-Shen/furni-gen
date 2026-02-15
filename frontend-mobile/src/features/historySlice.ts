import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { BASE_URL } from '@/config'
import { getHistory, type HistoryItem } from '@/api'

interface HistoryState {
  items: HistoryItem[]
  selectedHistoryId: string | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null | undefined
}

const initialState: HistoryState = {
  items: [],
  selectedHistoryId: null,
  status: 'idle',
  error: null,
}

export const fetchHistory = createAsyncThunk('history/fetchHistory', async () => {
  const response = await getHistory()
  return response.map(item => ({
    ...item,
    imagePath: item.imagePath ? BASE_URL + item.imagePath : (item.imagePaths ? BASE_URL + item.imagePaths : ''),
  }))
})

export const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    selectHistoryImage: (state, action) => {
      state.selectedHistoryId = action.payload
    },
    clearHistorySelection: (state) => {
      state.selectedHistoryId = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHistory.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchHistory.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.items = action.payload
        if (state.selectedHistoryId && !state.items.some(item => item.id === state.selectedHistoryId)) {
          state.selectedHistoryId = null
        }
      })
      .addCase(fetchHistory.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
  },
})

export const { selectHistoryImage, clearHistorySelection } = historySlice.actions
export default historySlice.reducer
