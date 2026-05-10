const { getInventoryList, stockInLocal, getMonthlyConsumption } = require('../../utils/db')
const { getRandomMascot } = require('../../utils/mascot')

Page({
  data: { grouped: [], monthlyConsumption: [], mascotSrc: '' },

  onShow() {
    this.setData({ mascotSrc: getRandomMascot() })
    this.loadData()
  },

  onPullDownRefresh() {
    this.loadData().then(() => wx.stopPullDownRefresh())
  },

  async loadData() {
    try {
      const [list, monthly] = await Promise.all([
        getInventoryList(),
        getMonthlyConsumption()
      ])
      const items = list.map(item => ({
        ...item,
        updateTimeText: this.formatTime(item.updateTime)
      }))

      const groups = {}
      items.forEach(item => {
        const cat = item.category || '其他'
        if (!groups[cat]) groups[cat] = { category: cat, items: [] }
        groups[cat].items.push(item)
      })

      const order = ['谷薯面点', '蔬菜', '肉蛋水产', '豆制品', '奶类']
      const grouped = order
        .filter(k => groups[k])
        .map(k => groups[k])
        .concat(Object.values(groups).filter(g => !order.includes(g.category)))

      this.setData({ grouped, monthlyConsumption: monthly })
    } catch (err) {
      console.error('加载失败', err)
    }
  },

  formatTime(date) {
    if (!date) return ''
    const d = new Date(date)
    const m = (d.getMonth() + 1).toString().padStart(2, '0')
    const day = d.getDate().toString().padStart(2, '0')
    return `${m}-${day}`
  },

  showAdjust(e) {
    const { id, name, amount } = e.currentTarget.dataset
    wx.showActionSheet({
      itemList: ['手动消耗', '手动增加', '设为耗尽'],
      success: (res) => {
        if (res.tapIndex === 2) {
          this.confirmAdjust(id, name, -amount)
        } else {
          wx.showModal({
            title: res.tapIndex === 0 ? '手动消耗' : '手动增加',
            editable: true,
            placeholderText: '输入数量',
            success: (modalRes) => {
              if (!modalRes.confirm) return
              const val = parseFloat(modalRes.content)
              if (isNaN(val) || val <= 0) {
                wx.showToast({ title: '请输入有效数量', icon: 'none' })
                return
              }
              this.confirmAdjust(id, name, res.tapIndex === 0 ? -val : val)
            }
          })
        }
      }
    })
  },

  async confirmAdjust(ingredientId, name, changeAmount) {
    wx.showLoading({ title: '处理中…' })
    try {
      const result = await stockInLocal([{
        ingredientId,
        amount: changeAmount,
        remark: `手动调整: ${name}`
      }])
      wx.hideLoading()
      if (result.success) {
        wx.showToast({ title: '已更新', icon: 'success' })
        this.loadData()
      } else {
        wx.showToast({ title: result.results?.[0]?.error || '更新失败', icon: 'none' })
      }
    } catch (err) {
      wx.hideLoading()
      wx.showToast({ title: '操作失败', icon: 'none' })
    }
  }
})
