import { Button, Image, Text, View } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import BottomNav from '@/components/bottom-nav'
import DesignOptionsPanel from '@/components/generate/design-options-panel'
import ModeSwitch from '@/components/generate/mode-switch'
import ProgressRing from '@/components/generate/progress-ring'
import { fetchDesignOptions, selectDesignOption } from '@/features/designOptionsSlice'
import { editImageFromHistory, generateImage, resumeActiveTask } from '@/features/generatedImageSlice'
import { fetchHistory } from '@/features/historySlice'
import { fetchResources } from '@/features/resourcesSlice'
import type { AppDispatch, RootState } from '@/store'
import { previewImage } from '@/utils/image-preview'
import './index.scss'

export default function GeneratePage() {
  const envClass = process.env.TARO_ENV === 'h5' ? 'env-h5' : 'env-mini'
  const dispatch = useDispatch<AppDispatch>()
  const { options, selectedOptions } = useSelector((state: RootState) => state.designOptions)
  const { selectedImages } = useSelector((state: RootState) => state.resources)
  const { items: historyItems, selectedHistoryId } = useSelector((state: RootState) => state.history)
  const {
    imageUrl,
    usedTime,
    mode,
    error,
    status: imageStatus,
    progress,
    progressMessage,
  } = useSelector((state: RootState) => state.generatedImage)
  const [activeFlow, setActiveFlow] = useState<'generate' | 'edit'>('generate')

  const selectedHistoryItem = historyItems.find(item => item.id === selectedHistoryId) || null

  useDidShow(() => {
    dispatch(fetchDesignOptions())
    dispatch(fetchResources())
    dispatch(fetchHistory())
    dispatch(resumeActiveTask())
  })

  const ensureImagesReady = () => {
    if (selectedImages.length === 0) {
      Taro.showToast({ title: '请先在家具页选择素材', icon: 'none' })
      return false
    }
    return true
  }

  const ensureGenerateReady = () => {
    if (!ensureImagesReady()) {
      return false
    }
    if (!selectedOptions.style || !selectedOptions.lighting) {
      Taro.showToast({ title: '请先选择风格和光线', icon: 'none' })
      return false
    }
    return true
  }

  const handleGenerate = async () => {
    if (imageStatus === 'loading' || !ensureGenerateReady()) return
    try {
      await dispatch(
        generateImage({
          selectedImages: selectedImages.map(item => item.id),
          selectedOptions,
        }),
      ).unwrap()
      dispatch(fetchHistory())
    } catch (e) {
      Taro.showToast({ title: e instanceof Error ? e.message : '生成失败', icon: 'none' })
    }
  }

  const handleEditHistory = async () => {
    if (imageStatus === 'loading' || !ensureImagesReady()) return
    if (!selectedHistoryId) {
      Taro.showToast({ title: '请先去历史页选择基准图', icon: 'none' })
      return
    }
    try {
      await dispatch(
        editImageFromHistory({
          historyImageId: selectedHistoryId,
          selectedImages: selectedImages.map(item => item.id),
          selectedOptions,
        }),
      ).unwrap()
      dispatch(fetchHistory())
    } catch (e) {
      Taro.showToast({ title: e instanceof Error ? e.message : '编辑失败', icon: 'none' })
    }
  }

  return (
    <View className={`generate-page ${envClass}`}>
      <View className={`phone-shell ${envClass}`}>
        <DesignOptionsPanel
          styles={options.styles}
          lighting={options.lighting}
          selectedStyle={selectedOptions.style}
          selectedLighting={selectedOptions.lighting}
          onSelectStyle={(style) => dispatch(selectDesignOption({ style, lighting: selectedOptions.lighting }))}
          onSelectLighting={(lighting) => dispatch(selectDesignOption({ style: selectedOptions.style, lighting }))}
        />

        <ModeSwitch value={activeFlow} onChange={setActiveFlow} />

        <View className='panel info-panel'>
          <Text className='info-item'>已选家具：{selectedImages.length} 件</Text>
          <Text className='info-item'>历史基准图：{selectedHistoryItem ? selectedHistoryItem.id : '未选择'}</Text>
          {activeFlow === 'generate' && (
            <Text className='flow-tip'>引导：适合从零生成新方案，不依赖历史图。</Text>
          )}
          {activeFlow === 'edit' && (
            <Text className='flow-tip'>引导：先在历史页选基准图，再结合新家具修改。</Text>
          )}
          {activeFlow === 'edit' && !selectedHistoryId && (
            <Text className='goto-history' onClick={() => Taro.redirectTo({ url: '/pages/history/index' })}>
              去历史页选择基准图
            </Text>
          )}
        </View>

        <View className='result-panel'>
          <View className='result-head'>
            <Text className='result-title'>渲染结果</Text>
            <Text className='result-time'>{usedTime ? `耗时 ${usedTime.toFixed(2)}s` : '等待任务执行'}</Text>
          </View>
          <View className='result-canvas'>
            {imageStatus === 'failed' && <Text className='error-text'>{error || '生成失败'}</Text>}
            {imageStatus !== 'failed' && imageUrl && (
              <Image
                src={imageUrl}
                className='result-image'
                mode='aspectFit'
                onClick={() => previewImage(imageUrl)}
              />
            )}
            {imageStatus === 'idle' && !imageUrl && <Text className='placeholder'>请点击下方按钮开始</Text>}
            <ProgressRing
              visible={imageStatus === 'loading'}
              progress={progress}
              message={progressMessage}
            />
          </View>
        </View>

        <View className='action-row'>
          {activeFlow === 'generate' && (
            <Button className='action-btn action-primary' onClick={handleGenerate}>
              {imageStatus === 'loading' && mode === 'generate' ? '生成中...' : '开始生成新图片'}
            </Button>
          )}
          {activeFlow === 'edit' && (
            <Button className='action-btn action-secondary' onClick={handleEditHistory}>
              {imageStatus === 'loading' && mode === 'edit' ? '修改中...' : '开始修改历史图片'}
            </Button>
          )}
        </View>
      </View>

      <BottomNav current='generate' />
    </View>
  )
}
