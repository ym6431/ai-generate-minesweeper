/**
 * Composable - 设备检测
 * 
 * 检测当前设备类型（触摸设备 vs 桌面设备）
 * 用于智能切换游戏交互模式
 */

export type DeviceType = 'touch' | 'desktop'

/**
 * 检测是否为触摸设备
 * 
 * 通过检测触摸事件支持和指针设备类型来判断
 */
function detectTouchDevice(): boolean {
  if (typeof window === 'undefined') {
    return false
  }
  
  // 方法1: 检测 touchstart 事件支持
  const isTouchEventSupported = 'ontouchstart' in window || 
    navigator.maxTouchPoints > 0
  
  // 方法2: 检测指针类型（更准确）
  const isPointerTouch = window.matchMedia && 
    window.matchMedia('(pointer: coarse)').matches
  
  return isTouchEventSupported || isPointerTouch
}

export function useDevice() {
  // 使用 ref 保持响应式
  const deviceType = useState<DeviceType>('device-type', () => {
    if (typeof window === 'undefined') {
      return 'desktop' // 服务端默认桌面端
    }
    return detectTouchDevice() ? 'touch' : 'desktop'
  })
  
  // 响应式检测
  const isTouchDevice = computed(() => deviceType.value === 'touch')
  const isDesktop = computed(() => deviceType.value === 'desktop')
  
  /**
   * 重新检测设备类型
   * 用于动态切换场景
   */
  function reDetect(): void {
    deviceType.value = detectTouchDevice() ? 'touch' : 'desktop'
  }
  
  return {
    deviceType,
    isTouchDevice,
    isDesktop,
    reDetect
  }
}
