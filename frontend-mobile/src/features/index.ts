import { combineReducers } from '@reduxjs/toolkit'
import counterReducer from './counterSlice'
import designOptionsReducer from './designOptionsSlice'
import resourcesReducer from './resourcesSlice'
import generatedImageReducer from './generatedImageSlice'

const rootReducer = combineReducers({
  counter: counterReducer,
  designOptions: designOptionsReducer,
  resources: resourcesReducer,
  generatedImage: generatedImageReducer,
})

export default rootReducer
