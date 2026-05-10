const { recipeImportLocal, bulkImportRecipes } = require('../../utils/db')
var BULK_RECIPES = require('../../utils/bulk-recipes.js')

Page({
  data: {
    mode: 'text',
    textContent: '',
    parsed: [],
    importCount: 0,
    bulkCount: BULK_RECIPES.length,
    bulkLoading: false,
    bulkResult: ''
  },

  switchMode(e) {
    this.setData({ mode: e.currentTarget.dataset.mode, parsed: [], textContent: '' })
  },

  onTextInput(e) { this.setData({ textContent: e.detail.value }) },

  clearText() { this.setData({ textContent: '', parsed: [], importCount: 0 }) },

  async previewOnly() {
    const { mode, textContent } = this.data
    if (!textContent.trim()) { wx.showToast({ title: '请先粘贴内容', icon: 'none' }); return }

    wx.showLoading({ title: '解析中…' })
    try {
      const result = await recipeImportLocal({ mode, text: textContent, previewOnly: true })
      wx.hideLoading()
      if (result.success) {
        const recipes = result.recipes || []
        const count = recipes.filter(r => !r.error).length
        this.setData({ parsed: recipes, importCount: count })
        wx.showToast({ title: count > 0 ? `识别到 ${count} 道菜谱` : '未能识别到有效菜谱', icon: count > 0 ? 'success' : 'none' })
      } else {
        wx.showToast({ title: result.message || '解析失败', icon: 'none' })
      }
    } catch (err) {
      wx.hideLoading()
      wx.showToast({ title: '解析失败', icon: 'none' })
    }
  },

  async doImport() {
    if (this.data.importCount === 0) { wx.showToast({ title: '没有可导入的菜谱', icon: 'none' }); return }

    wx.showModal({
      title: '确认导入',
      content: `将导入 ${this.data.importCount} 道菜谱，新食材会自动创建。`,
      success: async (res) => {
        if (!res.confirm) return
        wx.showLoading({ title: '导入中…' })
        try {
          const result = await recipeImportLocal({
            mode: this.data.mode,
            text: this.data.textContent,
            previewOnly: false
          })
          wx.hideLoading()
          if (result.success) {
            let msg = `成功导入 ${result.imported} 道菜谱`
            if (result.errors?.length) msg += `，${result.errors.length} 道失败`
            wx.showModal({
              title: '导入完成',
              content: msg,
              showCancel: false,
              success: () => this.setData({ textContent: '', parsed: [], importCount: 0 })
            })
          } else {
            wx.showToast({ title: result.message || '导入失败', icon: 'none' })
          }
        } catch (err) {
          wx.hideLoading()
          wx.showToast({ title: '导入失败', icon: 'none' })
        }
      }
    })
  },

  async doBulkImport() {
    if (BULK_RECIPES.length === 0) {
      wx.showToast({ title: '内置菜谱库加载失败', icon: 'none' })
      return
    }
    wx.showModal({
      title: '一键导入',
      content: `将导入 ${BULK_RECIPES.length} 道内置菜谱，新食材会自动创建。已存在的菜谱会跳过。`,
      success: async (res) => {
        if (!res.confirm) return
        this.setData({ bulkLoading: true, bulkResult: '' })
        wx.showLoading({ title: '正在导入…' })
        try {
          const result = await bulkImportRecipes(BULK_RECIPES)
          wx.hideLoading()
          let msg = `成功导入 ${result.imported} 道菜谱，新增 ${result.createdIngs} 种食材`
          if (result.skipped) msg += `，跳过 ${result.skipped} 道已存在`
          if (result.errors && result.errors.length) msg += `，${result.errors.length} 道失败`
          this.setData({ bulkLoading: false, bulkResult: msg })
          wx.showToast({ title: '导入完成', icon: 'success' })
        } catch (err) {
          wx.hideLoading()
          this.setData({ bulkLoading: false, bulkResult: '导入失败，请重试' })
          wx.showToast({ title: '导入失败', icon: 'none' })
        }
      }
    })
  }
})
