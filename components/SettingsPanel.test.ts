import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SettingsPanel from './SettingsPanel.vue'
import { createTestingPinia } from '@pinia/testing'
import { useGameStore } from '~/stores/useGameStore'

describe('SettingsPanel.vue', () => {
  let pinia: any
  let store: any

  beforeEach(() => {
    pinia = createTestingPinia({
      createSpy: vi.fn,
      initialState: {
        game: {
          config: { rows: 9, cols: 9, mines: 10 }
        }
      }
    })
    store = useGameStore()
  })

  it('initializes with store config', () => {
    const wrapper = mount(SettingsPanel, {
      global: { plugins: [pinia] }
    })
    
    expect(wrapper.find('.value').text()).toBe('9')
    expect(wrapper.find('.mines-value').text()).toBe('10')
  })

  it('applies preset when clicked', async () => {
    const wrapper = mount(SettingsPanel, {
      global: { plugins: [pinia] }
    })

    const mediumPreset = wrapper.findAll('.preset-card')[1] // Medium
    await mediumPreset.trigger('click')

    expect(store.updateConfig).toHaveBeenCalledWith({
      rows: 16,
      cols: 16,
      mines: 40
    })
  })

  it('validates mines when manually changed', async () => {
    const wrapper = mount(SettingsPanel, {
      global: { plugins: [pinia] }
    })

    const inputs = wrapper.findAll('input[type="range"]')
    const rowInput = inputs[0]
    const colInput = inputs[1]
    const mineInput = inputs[2]

    // Set rows/cols to 5x5 (max 24 mines)
    await rowInput.setValue(5)
    await colInput.setValue(5)
    
    // Set mines to 50
    await mineInput.setValue(50)
    
    // Click apply
    await wrapper.find('.apply-button').trigger('click')

    expect(store.updateConfig).toHaveBeenCalledWith({
      rows: 5,
      cols: 5,
      mines: 24 // Should be capped at rows*cols - 1
    })
  })

  it('marks current preset as active', async () => {
    const wrapper = mount(SettingsPanel, {
      global: { plugins: [pinia] }
    })

    const presets = wrapper.findAll('.preset-card')
    expect(presets[0].classes()).toContain('active') // Default 9x9x10 is 'Simple'
  })
})
