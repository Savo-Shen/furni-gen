import { Text, View } from '@tarojs/components'
import './mode-switch.scss'

interface ModeSwitchProps {
  value: 'generate' | 'edit'
  onChange: (value: 'generate' | 'edit') => void
}

export default function ModeSwitch({ value, onChange }: ModeSwitchProps) {
  return (
    <View>
      <View className='gen-mode-switch'>
        <View
          className={`gen-mode-chip ${value === 'generate' ? 'active' : ''}`}
          onClick={() => onChange('generate')}
        >
          生成新图
        </View>
        <View
          className={`gen-mode-chip ${value === 'edit' ? 'active' : ''}`}
          onClick={() => onChange('edit')}
        >
          修改历史图
        </View>
      </View>
      <Text className='gen-mode-tip'>
        {value === 'generate' ? '从零生成新方案' : '基于历史图进行修改'}
      </Text>
    </View>
  )
}
