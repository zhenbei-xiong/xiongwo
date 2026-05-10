const { col, stockInLocal } = require('../../utils/db')
const { CATEGORIES } = require('../../utils/constants')
const { getRandomMascot } = require('../../utils/mascot')

Page({
  data: {
    selected: [],
    allIngredients: [],
    filteredIngredients: [],
    keyword: '',
    mascotSrc: ''
  },

  onShow() {
    this.setData({ mascotSrc: getRandomMascot() })
    this.loadIngredients()
  },

  async loadIngredients() {
    const res = await col('ingredients').get()
    this.setData({ allIngredients: res.data, filteredIngredients: res.data })
  },

  onSearch(e) {
    const kw = e.detail.value
    this.setData({ keyword: kw })
    const { allIngredients } = this.data
    this.setData({
      filteredIngredients: kw ? allIngredients.filter(i => i.name.includes(kw)) : allIngredients
    })
  },

  selectIngredient(e) {
    const { id, name, unit } = e.currentTarget.dataset
    wx.showModal({
      title: `入库：${name}`,
      editable: true,
      placeholderText: `输入数量（${unit}）`,
      success: (res) => {
        if (!res.confirm) return
        const amount = parseFloat(res.content)
        if (isNaN(amount) || amount <= 0) {
          wx.showToast({ title: '请输入有效数量', icon: 'none' })
          return
        }
        const selected = [...this.data.selected]
        const existIdx = selected.findIndex(s => s.ingredientId === id)
        if (existIdx >= 0) {
          selected[existIdx].amount += amount
        } else {
          selected.push({ ingredientId: id, name, unit, amount })
        }
        this.setData({ selected, keyword: '' })
      }
    })
  },

  removeItem(e) {
    const selected = [...this.data.selected]
    selected.splice(e.currentTarget.dataset.index, 1)
    this.setData({ selected })
  },

  createNew() {
    const name = this.data.keyword.trim()
    if (!name) return
    wx.showActionSheet({
      itemList: Object.values(CATEGORIES),
      success: (res) => {
        const catKey = Object.keys(CATEGORIES)[res.tapIndex]
        const category = CATEGORIES[catKey]
        wx.showModal({
          title: '食材单位',
          editable: true,
          placeholderText: '如：g、个、根',
          success: async (modalRes) => {
            if (!modalRes.confirm) return
            const unit = modalRes.content.trim() || 'g'
            wx.showLoading({ title: '创建中…' })
            try {
              const result = await stockInLocal([{
                name, category, defaultUnit: unit, amount: 0
              }])
              wx.hideLoading()
              if (result.success) {
                wx.showToast({ title: '食材已创建', icon: 'success' })
                this.loadIngredients()
              }
            } catch (err) {
              wx.hideLoading()
              wx.showToast({ title: '创建失败', icon: 'none' })
            }
          }
        })
      }
    })
  },

  async submit() {
    const toStock = this.data.selected.filter(s => s.amount > 0)
    if (toStock.length === 0) {
      wx.showToast({ title: '请设置食材数量', icon: 'none' })
      return
    }
    wx.showLoading({ title: '入库中…' })
    try {
      const result = await stockInLocal(toStock)
      wx.hideLoading()
      if (result.success) {
        wx.showToast({ title: `成功入库 ${toStock.length} 种食材`, icon: 'success' })
        this.setData({ selected: [] })
        setTimeout(() => wx.navigateBack(), 1000)
      } else {
        wx.showToast({ title: result.message || '入库失败', icon: 'none' })
      }
    } catch (err) {
      wx.hideLoading()
      wx.showToast({ title: '入库失败', icon: 'none' })
    }
  }
})
