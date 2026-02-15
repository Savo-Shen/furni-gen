import { Text, View } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useDispatch, useSelector } from 'react-redux'
import BottomNav from '@/components/bottom-nav'
import { fetchHistory } from '@/features/historySlice'
import { fetchResources } from '@/features/resourcesSlice'
import type { AppDispatch, RootState } from '@/store'
import './index.scss'

export default function HomePage() {
  const envClass = process.env.TARO_ENV === 'h5' ? 'env-h5' : 'env-mini'
  const dispatch = useDispatch<AppDispatch>()
  const selectedCount = useSelector((state: RootState) => state.resources.selectedImages.length)
  const historyCount = useSelector((state: RootState) => state.history.items.length)

  useDidShow(() => {
    dispatch(fetchResources())
    dispatch(fetchHistory())
  })

  return (
    <View className={`home-page ${envClass}`}>
      <View className={`phone-shell ${envClass}`}>
        <View className='hero'>
          <Text className='hero-kicker'>Premium Collective 2026</Text>
          <Text className='hero-title'>LuxeBath AI</Text>
          <Text className='hero-subtitle'>高端卫浴 · 智能生成 · 历史复刻</Text>
        </View>

        <View className='stat-row'>
          <View className='stat-card'>
            <Text className='stat-label'>已选家具</Text>
            <Text className='stat-value'>{selectedCount}</Text>
          </View>
          <View className='stat-card'>
            <Text className='stat-label'>历史方案</Text>
            <Text className='stat-value'>{historyCount}</Text>
          </View>
        </View>

        <View className='menu-list'>
          <View className='menu-card' onClick={() => Taro.redirectTo({ url: '/pages/generate/index' })}>
            <Text className='menu-title'>开始生成设计</Text>
            <Text className='menu-desc'>选择风格和光线，一键生成新方案</Text>
          </View>
          <View className='menu-card' onClick={() => Taro.redirectTo({ url: '/pages/resources/index' })}>
            <Text className='menu-title'>Imgs 家具管理</Text>
            <Text className='menu-desc'>管理并选择要用于生成的家具素材</Text>
          </View>
          <View className='menu-card' onClick={() => Taro.redirectTo({ url: '/pages/history/index' })}>
            <Text className='menu-title'>历史方案库</Text>
            <Text className='menu-desc'>查看历史生成记录并挑选复刻基准图</Text>
          </View>
          <View className='menu-card' onClick={() => Taro.redirectTo({ url: '/pages/profile/index' })}>
            <Text className='menu-title'>个人中心</Text>
            <Text className='menu-desc'>查看使用统计与后续版本能力入口</Text>
          </View>
        </View>
      </View>

      <BottomNav current='home' />
    </View>
  )
}
