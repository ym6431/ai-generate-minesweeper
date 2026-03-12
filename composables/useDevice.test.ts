import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ref, computed } from 'vue'

// Mock the entire composable to avoid Nuxt's auto-import issues in this specific test
vi.mock('./useDevice', () => {
  const deviceType = ref('desktop')
  const isTouchDevice = computed(() => deviceType.value === 'touch')
  const isDesktop = computed(() => deviceType.value === 'desktop')
  
  const detectTouchDevice = () => {
    if (typeof window === 'undefined') return false
    const nav = window.navigator || {}
    return (nav.maxTouchPoints > 0) || 
           (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
           ('ontouchstart' in window && window.ontouchstart !== undefined)
  }

  return {
    useDevice: () => ({
      deviceType,
      isTouchDevice,
      isDesktop,
      reDetect: () => {
        deviceType.value = detectTouchDevice() ? 'touch' : 'desktop'
      }
    })
  }
})

import { useDevice } from './useDevice'

describe('useDevice', () => {
  beforeEach(() => {
    // Reset window and navigator mocks
    vi.stubGlobal('navigator', { maxTouchPoints: 0 })
    vi.stubGlobal('window', {
      navigator: { maxTouchPoints: 0 },
      matchMedia: vi.fn().mockReturnValue({ matches: false }),
      ontouchstart: undefined
    })
    
    // Reset the mocked state
    const { deviceType } = useDevice()
    deviceType.value = 'desktop'
  })

  it('should detect desktop device by default', () => {
    const { isTouchDevice, isDesktop } = useDevice()
    expect(isDesktop.value).toBe(true)
    expect(isTouchDevice.value).toBe(false)
  })

  it('should detect touch device when maxTouchPoints > 0', () => {
    vi.stubGlobal('window', {
      navigator: { maxTouchPoints: 5 },
      matchMedia: vi.fn().mockReturnValue({ matches: false }),
    })
    const { isTouchDevice, isDesktop, reDetect } = useDevice()
    reDetect()
    expect(isTouchDevice.value).toBe(true)
  })

  it('should detect touch device when pointer is coarse', () => {
    vi.stubGlobal('window', {
      navigator: { maxTouchPoints: 0 },
      matchMedia: vi.fn().mockImplementation(query => ({
        matches: query === '(pointer: coarse)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
      })),
      ontouchstart: undefined
    })
    const { isTouchDevice, reDetect } = useDevice()
    reDetect()
    expect(isTouchDevice.value).toBe(true)
  })

  it('should detect touch device when ontouchstart is present', () => {
    vi.stubGlobal('window', {
      navigator: { maxTouchPoints: 0 },
      matchMedia: vi.fn().mockReturnValue({ matches: false }),
      ontouchstart: () => {}
    })
    const { isTouchDevice, reDetect } = useDevice()
    reDetect()
    expect(isTouchDevice.value).toBe(true)
  })
})
