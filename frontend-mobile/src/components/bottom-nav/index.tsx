import { Text, View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import './index.scss'

export type NavKey = 'home' | 'generate' | 'resources' | 'history' | 'profile'

interface BottomNavProps {
  current: NavKey
}

const navItems: Array<{ key: NavKey; label: string; path: string }> = [
  { key: 'home', label: '首页', path: '/pages/index/index' },
  { key: 'generate', label: '生成', path: '/pages/generate/index' },
  { key: 'resources', label: '家具', path: '/pages/resources/index' },
  { key: 'history', label: '历史', path: '/pages/history/index' },
  { key: 'profile', label: '我的', path: '/pages/profile/index' },
]

export default function BottomNav({ current }: BottomNavProps) {
  const envClass = process.env.TARO_ENV === 'h5' ? 'env-h5' : 'env-mini'

  const handleNavigate = (path: string, key: NavKey) => {
    if (key === current) return
    Taro.redirectTo({ url: path })
  }

  return (
    <View className={`bottom-nav ${envClass}`}>
      {navItems.map(item => (
        <View
          key={item.key}
          className={`bottom-nav-item ${item.key === current ? 'active' : ''}`}
          onClick={() => handleNavigate(item.path, item.key)}
        >
          <Text>{item.label}</Text>
        </View>
      ))}
    </View>
  )
}
