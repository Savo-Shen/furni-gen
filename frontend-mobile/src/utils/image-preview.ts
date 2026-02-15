import Taro from '@tarojs/taro'

export const previewImage = async (current: string, urls?: string[]) => {
  if (!current) return

  try {
    await Taro.previewImage({
      current,
      urls: urls && urls.length > 0 ? urls : [current],
    })
  } catch (e) {
    if (e && typeof e === 'object' && 'errMsg' in e && String(e.errMsg).includes('cancel')) {
      return
    }
    Taro.showToast({ title: '预览失败', icon: 'none' })
  }
}
