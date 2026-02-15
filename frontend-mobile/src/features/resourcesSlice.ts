import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { getResources } from '@/api'
import { BASE_URL } from '@/config';

export interface Furniture {
  id: string;
  name: string;
  furnitureID: string;
  description: string;
  image: string;
}

export interface Category {
  id: string;
  name: string;
  furnitures: Furniture[];
}

interface ResourcesState {
  categories: Category[]; 
  selectedImages: Furniture[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null | undefined;
}

const initialState: ResourcesState = {
  categories: [],
  selectedImages: [],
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
      state.selectedImages = [];
      state.status = 'idle';
    },
    selectImage: (state, action) => {
      const { imageId } = action.payload;
      
      state.categories.forEach(category => {
        category.furnitures.forEach(furniture => {
          if (furniture.id === imageId) {
            const index = state.selectedImages.findIndex(img => img.id === imageId);
            if (index >= 0) {
              // 删除从index开始的1个元素，即删除选中的图片
              state.selectedImages.splice(index, 1);
            } else {
              state.selectedImages.push(furniture);
            }
          }
        });
      });
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchResources.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchResources.fulfilled, (state, action) => {
        state.status = 'succeeded'
        action.payload.forEach(categorys => {
          categorys.furnitures.forEach(furniture => {
            furniture.image = BASE_URL + furniture.image;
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

export const { resetResources, selectImage } = resourcesSlice.actions;
export default resourcesSlice.reducer