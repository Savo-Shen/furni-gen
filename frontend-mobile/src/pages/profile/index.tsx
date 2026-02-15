import { Text, View } from '@tarojs/components'
import { useSelector } from 'react-redux'
import BottomNav from '@/components/bottom-nav'
import type { RootState } from '@/store'
import './index.scss'

export default function ProfilePage() {
  const envClass = process.env.TARO_ENV === 'h5' ? 'env-h5' : 'env-mini'
  const historyCount = useSelector((state: RootState) => state.history.items.length)
  const selectedCount = useSelector((state: RootState) => state.resources.selectedImages.length)

  return (
    <View className={`profile-page ${envClass}`}>
      <View className={`phone-shell ${envClass}`}>
        <View className='card user-card'>
          <Text className='user-name'>LuxeBath 用户</Text>
          <Text className='user-desc'>高端卫浴空间定制</Text>
        </View>

        <View className='stats'>
          <View className='card stat-card'>
            <Text className='stat-label'>历史方案数</Text>
            <Text className='stat-value'>{historyCount}</Text>
          </View>
          <View className='card stat-card'>
            <Text className='stat-label'>当前已选家具</Text>
            <Text className='stat-value'>{selectedCount}</Text>
          </View>
        </View>

        <View className='card feature-card'>
          <Text className='feature-title'>后续扩展</Text>
          <Text className='feature-item'>1. 收藏夹与方案对比</Text>
          <Text className='feature-item'>2. 预约上门测量与报价</Text>
          <Text className='feature-item'>3. 云端账户同步</Text>
        </View>
      </View>

      <BottomNav current='profile' />
    </View>
  )
}
