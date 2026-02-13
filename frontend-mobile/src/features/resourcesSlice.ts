import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { getResources } from '@/api'
import { BASE_URL } from '@/config';

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  description: string;
  image: string;
}

export interface Category {
  id: string;
  name: string;
  products: Product[];
}

interface ResourcesState {
  categories: Category[]; 
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null | undefined;
}

const initialState: ResourcesState = {
  categories: [],
  status: 'idle',
  error: null,
}

export const fetchResources = createAsyncThunk(
  'resources/fetchResources',
  async () => {
    const response = await getResources()
    return response as Category[]
  }
)

export const resourcesSlice = createSlice({
  name: 'resources',
  initialState,
  reducers: {
    resetResources: (state) => {
      state.categories = [];
      state.status = 'idle';
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchResources.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchResources.fulfilled, (state, action) => {
        state.status = 'succeeded'
        action.payload.forEach(products => {
          products.products.forEach(product => {
            product.image = BASE_URL + product.image;
          });
        });
        state.categories = action.payload
      })
      .addCase(fetchResources.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
  },
})

export const { resetResources } = resourcesSlice.actions;
export default resourcesSlice.reducer