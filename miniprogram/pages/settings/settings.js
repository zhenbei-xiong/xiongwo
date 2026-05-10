const { EXCLUDED_INGREDIENTS } = require('../../utils/constants')
const { getRandomMascot } = require('../../utils/mascot')

Page({
  data: {
    subscribed: false,
    weeklyBudget: 330,
    excluded: EXCLUDED_INGREDIENTS,
    preferredMeat: ['牛肉', '虾', '鱼', '鸡', '瘦肉'],
    initialized: false,
    mascotSrc: ''
  },

  onShow() {
    this.setData({ mascotSrc: getRandomMascot() })
    const budget = wx.getStorageSync('weeklyBudget')
    if (budget) this.setData({ weeklyBudget: budget })
    const init = wx.getStorageSync('diet_initialized')
    this.setData({ initialized: !!init })
  },

  toggleSubscribe(e) {
    const v = e.detail.value
    this.setData({ subscribed: v })
    wx.setStorageSync('subscribed', v)
    if (v) {
      wx.requestSubscribeMessage({
        tmplIds: [],
        success: () => wx.showToast({ title: '订阅成功', icon: 'success' }),
        fail: () => {
          this.setData({ subscribed: false })
          wx.setStorageSync('subscribed', false)
          wx.showToast({ title: '需在系统设置中开启通知', icon: 'none' })
        }
      })
    }
  },

  goImport() { wx.navigateTo({ url: '/pages/recipe-import/recipe-import' }) },

  onBudgetChange(e) {
    const val = parseFloat(e.detail.value) || 0
    this.setData({ weeklyBudget: val })
    wx.setStorageSync('weeklyBudget', val)
  },

  resetData() {
    wx.showModal({
      title: '重置数据',
      content: '将清除所有数据并重新初始化样例，此操作不可撤销。',
      success: (res) => {
        if (!res.confirm) return
        wx.clearStorageSync()
        // 重新触发初始化
        const app = getApp()
        wx.setStorageSync('_reinit', true)
        wx.showToast({ title: '已重置，请重启小程序', icon: 'success' })
      }
    })
  }
})
