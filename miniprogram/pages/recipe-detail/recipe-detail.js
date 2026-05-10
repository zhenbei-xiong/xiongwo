const { getRecipeDetail, getInventoryMap, consumeRecipeLocal } = require('../../utils/db')
const { getRandomMascot } = require('../../utils/mascot')

Page({
  data: { recipe: null, cookable: false, mascotSrc: '' },

  onLoad(options) {
    this.setData({ mascotSrc: getRandomMascot() })
    if (options.id) this.loadDetail(options.id)
  },

  async loadDetail(id) {
    try {
      const [recipe, stockMap] = await Promise.all([
        getRecipeDetail(id),
        getInventoryMap()
      ])
      if (!recipe) {
        wx.showToast({ title: '菜谱不存在', icon: 'none' })
        return
      }
      recipe.ingredients = recipe.ingredients.map(item => {
        const have = stockMap[item.ingredientId]?.currentAmount || 0
        return { ...item, have, enough: have >= item.amount }
      })
      this.setData({ recipe, cookable: recipe.ingredients.every(i => i.enough) })
    } catch (err) {
      console.error('加载失败', err)
    }
  },

  async doConsume() {
    const recipe = this.data.recipe
    if (!recipe) return
    wx.showModal({
      title: '确认制作',
      content: '确认已制作这道菜？将自动扣除对应食材库存。',
      success: async (res) => {
        if (!res.confirm) return
        wx.showLoading({ title: '处理中…' })
        try {
          const result = await consumeRecipeLocal(recipe._id)
          wx.hideLoading()
          if (result.success) {
            wx.showToast({ title: '已记录，库存已扣减', icon: 'success' })
            this.loadDetail(recipe._id)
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
