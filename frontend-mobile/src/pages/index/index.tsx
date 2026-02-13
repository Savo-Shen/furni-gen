import { View, Text, Button, Image } from '@tarojs/components'
import { useLoad } from '@tarojs/taro'
import { useSelector, useDispatch } from 'react-redux'
import type { RootState, AppDispatch } from '../../store'
import { fetchDesignOptions } from '../../features/designOptionsSlice'
import { fetchResources } from '../../features/resourcesSlice'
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

  const { options, status: designOptionsStatus } = useSelector((state: RootState) => state.designOptions)
  const { categories, status: resourcesStatus } = useSelector((state: RootState) => state.resources)
  const { imageUrl, status: imageStatus } = useSelector((state: RootState) => state.generatedImage)

  const handleGenerate = () => {
    // Mock data for now
    const imagePaths: string[] = []
    const configs = {}
    dispatch(generateImage({ imagePaths, configs }))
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
                <Text className='item-value'>{options.styles?.join(', ') || '暂无数据'}</Text>
                <Text className='item-label'>材质:</Text>
                <Text className='item-value'>{options.lighting?.join(', ') || '暂无数据'}</Text>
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
                    
                    <View className='product-grid'>
                      {cat.products.length > 0 ? (
                        cat.products.map(product => (
                          <View key={product.id} className='product-card'>
                            <Image src={product.image} className='product-img' />
                            <Text className='product-name'>{product.name}</Text>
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
          disabled={imageStatus === 'loading'}
        >
          {imageStatus === 'loading' ? '正在生成...' : '开始生成图片'}
        </Button>
      </View>

      {/* 生成结果展示 */}
      <View className='card-section image-result-section'>
        <Text className='section-title'>生成结果</Text>
        <View className='content-box image-display-box'>
          <StatusDisplay status={imageStatus} />
          {imageStatus === 'succeeded' && imageUrl ? (
            <Image src={imageUrl} mode='aspectFit' className='generated-image' />
          ) : imageStatus === 'failed' ? (
            <Text className='error-message'>图片生成失败，请重试。</Text>
          ) : (
            <Text className='placeholder-text'>等待生成结果</Text>
          )}
        </View>
      </View>
    </View>
  )
}
