import { Button, Image, Text, View } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import BottomNav from '@/components/bottom-nav'
import { deleteResourceImages, uploadResourceImage } from '@/api'
import { fetchResources, resetResources, selectImage } from '@/features/resourcesSlice'
import type { AppDispatch, RootState } from '@/store'
import './index.scss'

export default function ResourcesPage() {
  const envClass = process.env.TARO_ENV === 'h5' ? 'env-h5' : 'env-mini'
  const dispatch = useDispatch<AppDispatch>()
  const { categories, selectedImages, status } = useSelector((state: RootState) => state.resources)
  const [isDeleteMode, setIsDeleteMode] = useState(false)
  const [pendingDeleteIds, setPendingDeleteIds] = useState<string[]>([])

  useDidShow(() => {
    dispatch(fetchResources())
  })

  const handleUploadToCategory = async (categoryName: string) => {
    try {
      const chosen = await Taro.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
      })
      const filePath = chosen.tempFilePaths?.[0]
      if (!filePath) return

      Taro.showLoading({ title: '上传中...' })
      await uploadResourceImage(categoryName, filePath)
      Taro.hideLoading()
      Taro.showToast({ title: '上传成功', icon: 'success' })
      dispatch(fetchResources())
    } catch (e) {
      Taro.hideLoading()
      if (e && typeof e === 'object' && 'errMsg' in e && String(e.errMsg).includes('cancel')) {
        return
      }
      Taro.showToast({ title: '上传失败', icon: 'none' })
    }
  }

  const pendingDeleteSet = useMemo(() => new Set(pendingDeleteIds), [pendingDeleteIds])

  const toggleDeleteMode = () => {
    const nextMode = !isDeleteMode
    setIsDeleteMode(nextMode)
    if (!nextMode) {
      setPendingDeleteIds([])
    }
  }

  const togglePendingDelete = (imageId: string) => {
    setPendingDeleteIds((prev) => (
      prev.includes(imageId) ? prev.filter(id => id !== imageId) : [...prev, imageId]
    ))
  }

  const handleBatchDelete = async () => {
    if (pendingDeleteIds.length === 0) {
      Taro.showToast({ title: '请先选择要删除的图片', icon: 'none' })
      return
    }

    const modal = await Taro.showModal({
      title: '删除确认',
      content: `确认删除选中的 ${pendingDeleteIds.length} 张图片吗？删除后不可恢复。`,
      confirmText: '删除',
      confirmColor: '#d84f4f',
    })
    if (!modal.confirm) return

    try {
      Taro.showLoading({ title: '删除中...' })
      await deleteResourceImages(pendingDeleteIds)
      Taro.hideLoading()
      Taro.showToast({ title: '批量删除成功', icon: 'success' })
      dispatch(fetchResources())
      setPendingDeleteIds([])
      setIsDeleteMode(false)
    } catch {
      Taro.hideLoading()
      Taro.showToast({ title: '删除失败', icon: 'none' })
    }
  }

  return (
    <View className={`resources-page ${envClass}`}>
      <View className={`phone-shell ${envClass}`}>
        <View className='head-row'>
          <Text className='title'>Imgs 家具管理</Text>
          <Text className='sub'>{status === 'loading' ? '加载中...' : `已选 ${selectedImages.length} 件`}</Text>
        </View>

        <Button className='clear-btn' onClick={() => dispatch(resetResources())}>清空当前选择</Button>
        <View className='mode-row'>
          <Button className={`mode-btn ${isDeleteMode ? 'active' : ''}`} onClick={toggleDeleteMode}>
            {isDeleteMode ? '退出删除模式' : '进入删除模式'}
          </Button>
          {isDeleteMode && (
            <Button className='batch-delete-btn' onClick={handleBatchDelete}>
              删除已选（{pendingDeleteIds.length}）
            </Button>
          )}
        </View>

        {categories.map(category => (
          <View key={category.id} className='panel'>
            <Text className='category-title'>{category.name}</Text>
            <View className='resource-grid'>
              {category.furnitures.map(furniture => (
                <View
                  key={furniture.id}
                  className={`resource-card ${selectedImages.some(item => item.id === furniture.id) ? 'selected' : ''} ${pendingDeleteSet.has(furniture.id) ? 'pending-delete' : ''}`}
                  onClick={() => {
                    if (isDeleteMode) {
                      togglePendingDelete(furniture.id)
                    } else {
                      dispatch(selectImage({ imageId: furniture.id }))
                    }
                  }}
                >
                  {isDeleteMode && (
                    <View className='delete-mode-badge'>
                      {pendingDeleteSet.has(furniture.id) ? '✓' : '○'}
                    </View>
                  )}
                  <Image
                    src={furniture.image}
                    className='resource-image'
                    mode='aspectFit'
                  />
                </View>
              ))}
              {!isDeleteMode && (
                <View className='resource-card add-card' onClick={() => handleUploadToCategory(category.name)}>
                  <Text className='add-plus'>+</Text>
                  <Text className='add-text'>上传到该分类</Text>
                </View>
              )}
            </View>
          </View>
        ))}
      </View>

      <BottomNav current='resources' />
    </View>
  )
}
