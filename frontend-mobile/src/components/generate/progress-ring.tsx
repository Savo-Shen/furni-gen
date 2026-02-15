import { Text, View } from '@tarojs/components'
import './progress-ring.scss'

interface ProgressRingProps {
  progress: number
  message: string
  visible: boolean
}

export default function ProgressRing({ progress, message, visible }: ProgressRingProps) {
  if (!visible) return null

  return (
    <View className='progress-overlay'>
      <View
        className='progress-ring'
        style={{
          background: `conic-gradient(#d4af37 ${progress}%, rgb(255 255 255 / 14%) ${progress}% 100%)`,
        }}
      >
        <View className='progress-inner'>
          <Text className='progress-percent'>{progress}%</Text>
          <Text className='progress-message'>{message || '处理中...'}</Text>
        </View>
      </View>
    </View>
  )
}
