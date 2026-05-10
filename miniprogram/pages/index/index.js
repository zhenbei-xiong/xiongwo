const { matchRecipesLocal, consumeRecipeLocal } = require('../../utils/db')
const { getRandomMascot } = require('../../utils/mascot')

Page({
  data: {
    cookable: [],
    almost: [],
    combo: [],
    comboTime: 0,
    loading: true,
    mascotSrc: ''
  },

  onShow() {
    this.setData({ mascotSrc: getRandomMascot() })
    this.loadData()
  },

  onPullDownRefresh() {
    this.loadData().then(() => wx.stopPullDownRefresh())
  },

  async loadData() {
    this.setData({ loading: true })
    try {
      const matchResult = await matchRecipesLocal()

      const combo = this.buildCombo(matchResult.cookable || [])

      this.setData({
        cookable: matchResult.cookable || [],
        almost: (matchResult.almost || []).slice(0, 5),
        combo,
        comboTime: combo.reduce((s, c) => s + c.cookTime, 0),
        loading: false
      })
    } catch (err) {
      console.error('加载失败', err)
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  },

  buildCombo(cookable) {
    const meat = cookable.find(r => r.name.includes('肉') || r.name.includes('虾') || r.name.includes('鱼') || r.name.includes('鸡'))
    const veg = cookable.find(r => r.name.includes('菜') || r.name.includes('菇') || r.name.includes('瓜') || r.name.includes('椒') || r.name.includes('茄') || r.name.includes('豆'))
    const staple = cookable.find(r => r.name.includes('馒头') || r.name.includes('水饺') || r.name.includes('包子') || r.name.includes('薯') || r.name.includes('土豆') || r.name.includes('玉米') || r.name.includes('南瓜'))
    return [meat, veg, staple].filter(Boolean)
  },

  goDetail(e) {
    wx.navigateTo({ url: `/pages/recipe-detail/recipe-detail?id=${e.currentTarget.dataset.id}` })
  },

  async doConsume(e) {
    const recipeId = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认制作',
      content: '确认已制作这道菜？将自动扣除对应食材库存。',
      success: async (res) => {
        if (!res.confirm) return
        wx.showLoading({ title: '处理中…' })
        try {
          const result = await consumeRecipeLocal(recipeId)
          wx.hideLoading()
          if (result.success) {
            wx.showToast({ title: '已记录，库存已扣减', icon: 'success' })
            this.loadData()
          } else {
            wx.showToast({ title: result.message || '操作失败', icon: 'none' })
          }
        } catch (err) {
          wx.hideLoading()
          wx.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    })
  }
})
