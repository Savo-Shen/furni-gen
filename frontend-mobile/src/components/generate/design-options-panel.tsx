import { Text, View } from '@tarojs/components'
import './design-options-panel.scss'

interface DesignOptionsPanelProps {
  styles: string[]
  lighting: string[]
  selectedStyle: string | null
  selectedLighting: string | null
  onSelectStyle: (style: string) => void
  onSelectLighting: (lighting: string) => void
}

export default function DesignOptionsPanel({
  styles,
  lighting,
  selectedStyle,
  selectedLighting,
  onSelectStyle,
  onSelectLighting,
}: DesignOptionsPanelProps) {
  return (
    <View className='design-panel'>
      <Text className='design-title'>设计风格</Text>
      <View className='design-chip-wrap'>
        {styles.map(style => (
          <View
            key={style}
            className={`design-chip ${selectedStyle === style ? 'active' : ''}`}
            onClick={() => onSelectStyle(style)}
          >
            {style}
          </View>
        ))}
      </View>

      <Text className='design-title light-title'>光线氛围</Text>
      <View className='design-chip-wrap'>
        {lighting.map(item => (
          <View
            key={item}
            className={`design-chip ${selectedLighting === item ? 'active' : ''}`}
            onClick={() => onSelectLighting(item)}
          >
            {item}
          </View>
        ))}
      </View>
    </View>
  )
}
