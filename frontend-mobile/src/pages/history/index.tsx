import { Button, Image, Text, View } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useDispatch, useSelector } from 'react-redux'
import BottomNav from '@/components/bottom-nav'
import { fetchHistory, selectHistoryImage } from '@/features/historySlice'
import type { AppDispatch, RootState } from '@/store'
import { previewImage } from '@/utils/image-preview'
import './index.scss'

export default function HistoryPage() {
  const envClass = process.env.TARO_ENV === 'h5' ? 'env-h5' : 'env-mini'
  const dispatch = useDispatch<AppDispatch>()
  const { items, selectedHistoryId, status } = useSelector((state: RootState) => state.history)

  useDidShow(() => {
    dispatch(fetchHistory())
  })

  return (
    <View className={`history-page ${envClass}`}>
      <View className={`phone-shell ${envClass}`}>
        <View className='head-row'>
          <Text className='title'>历史方案</Text>
          <Text className='sub'>{status === 'loading' ? '加载中...' : `共 ${items.length} 条记录`}</Text>
        </View>

        <View className='history-list'>
          {items.map(item => (
            <View key={item.id} className={`history-card ${selectedHistoryId === item.id ? 'active' : ''}`}>
              <Image
                src={item.imagePath}
                className='history-image'
                mode='aspectFit'
                onClick={() => previewImage(item.imagePath, items.map(history => history.imagePath))}
              />
              <View className='history-info'>
                <Text className='history-style'>{item.styles || item.selectedOptions?.style || '未记录风格'}</Text>
                <Text className='history-text'>{item.prompt || '无 prompt 记录'}</Text>
                <Text className='history-time'>{item.timestamp || item.id}</Text>
              </View>
              <Button
                className='select-btn'
                onClick={() => {
                  dispatch(selectHistoryImage(item.id))
                  Taro.redirectTo({ url: '/pages/generate/index' })
                }}
              >
                作为编辑基准
              </Button>
            </View>
          ))}
        </View>
      </View>

      <BottomNav current='history' />
    </View>
  )
}
