import { View, Text, Button, Image } from '@tarojs/components'
import { useLoad } from '@tarojs/taro'
import { useSelector, useDispatch } from 'react-redux'
import type { RootState, AppDispatch } from '../../store'
import { fetchDesignOptions, selectDesignOption } from '../../features/designOptionsSlice'
import { fetchResources, selectImage } from '../../features/resourcesSlice'
import { generateImage } from '../../features/generatedImageSlice'
import './index.scss'

// 辅助组件：显示加载/状态信息
const StatusDisplay: React.FC<{ status: string; children?: React.ReactNode }> = ({ status, children }) => {
  switch (status) {
    case 'loading':
      return <Text className='status-text loading'>加载中...</Text>;
    case 'failed':
      return <Text className='status-text error'>加载失败</Text>;
    default:
      return children || null;
  }
};

export default function Index() {
  const dispatch = useDispatch<AppDispatch>()

  useLoad(() => {
    console.log('Page loaded.')
    dispatch(fetchDesignOptions())
    dispatch(fetchResources())
  })

  const { options, selectedOptions, status: designOptionsStatus } = useSelector((state: RootState) => state.designOptions)
  const { categories, selectedImages, status: resourcesStatus } = useSelector((state: RootState) => state.resources)
  const { imageUrl, usedTime, error, status: imageStatus } = useSelector((state: RootState) => state.generatedImage)

  const handleGenerate = () => {
    if (selectedImages.length === 0) {
      alert('请至少选择一张参考图片')
      return
    }
    if (!selectedOptions.style || !selectedOptions.lighting) {
      alert('请完整选择设计偏好')
      return
    }
    if (imageStatus === 'loading') {
      alert('图片正在生成中，请稍候')
      return
    }
    const selectedImagesIds = selectedImages.map(img => img.id);
    dispatch(generateImage({ selectedImages: selectedImagesIds, selectedOptions: selectedOptions }))
  }

  return (
    <View className='index'>
      <View className='header'>
        <Text className='title'>Furni-Gen AI 家具设计</Text>
        <Text className='subtitle'>轻松生成您的理想家具实景图</Text>
      </View>

      <View className='card-section'>
        <Text className='section-title'>1. 选择设计偏好</Text>
        <View className='content-box'>
          <StatusDisplay status={designOptionsStatus}>
            {designOptionsStatus === 'succeeded' && options && (
              <View>
                <Text className='item-label'>风格:</Text>
                <View className='options-list'>
                  {
                  options.styles.map((style) => (
                    <Text 
                      className={`item-value ${selectedOptions.style === style ? 'selected' : ''}`} 
                      key={style}
                      onClick={() => {dispatch(selectDesignOption({ style, lighting: selectedOptions.lighting }))}}
                    >
                      {style}
                    </Text>
                  ))
                  }
                </View>                
                <Text className='item-label'>光线:</Text>
                <View className='options-list'>
                  {
                  options.lighting.map((lighting) => (
                    <Text 
                      className={`item-value ${selectedOptions.lighting === lighting ? 'selected' : ''}`} 
                      key={lighting}
                      onClick={() => {dispatch(selectDesignOption({ style: selectedOptions.style, lighting }))}}
                    >
                      {lighting}
                    </Text>
                  ))
                  }
                </View>   
              </View>
            )}
          </StatusDisplay>
        </View>
      </View>

      {/* 第二步：上传参考资源 */}
      <View className='card-section'>
        <Text className='section-title'>2. 上传参考资源</Text>
        <View className='content-box'>
          <StatusDisplay status={resourcesStatus}>
            {resourcesStatus === 'succeeded' && (
              <View>

                {categories.map(cat => (
                  <View key={cat.id} className='category-section'>
                    <Text className='item-label'>{cat.name}:</Text>
                    <View className='furniture-grid'>
                      {cat.furnitures.length > 0 ? (
                        cat.furnitures.map(furniture => (
                          <View 
                            key={furniture.id} 
                            className={`furniture-card ${selectedImages.some(img => img.id === furniture.id) ? 'selected' : ''}`} 
                            onClick={() => {dispatch(selectImage({ imageId: furniture.id }))}}
                          >
                            <Image src={furniture.image} className='furniture-img' />
                          </View>
                        ))
                      ) : (
                        <Text className='empty-text'>该分类暂无产品</Text>
                      )}
                    </View>
                  </View>
                ))}
              </View>
            )}
          </StatusDisplay>
        </View>
      </View>

      {/* 第三步：生成图片 */}
      <View className='generate-section'>
        <Button
          className='action-button primary-button'
          onClick={handleGenerate}
        >
          {imageStatus === 'loading' ? '正在生成...' : '开始生成图片'}
        </Button>
      </View>

      {/* 生成结果展示 */}
      <View className='card-section image-result-section'>
        <Text className='section-title'>生成结果</Text>
        <Text className='used-time-text'>{usedTime ? `生成耗时: ${usedTime.toFixed(2)}s` : ''}</Text>
        <View className='content-box image-display-box'>
          <StatusDisplay status={imageStatus} />
          {imageStatus === 'succeeded' && imageUrl ? (
            <Image src={imageUrl} mode='aspectFit' className='generated-image' />
          ) : imageStatus === 'failed' ? (
            <Text className='error-message'>图片生成失败，错误信息: {error}</Text>
          ) : (
            <Text className='placeholder-text'>等待生成结果</Text>
          )}
        </View>
      </View>
    </View>
  )
}
