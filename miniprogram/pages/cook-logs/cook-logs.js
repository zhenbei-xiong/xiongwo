const { addCookLog, getCookLogs, getAllRecipes } = require('../../utils/db')
const { getRandomMascot } = require('../../utils/mascot')

Page({
  data: {
    logs: [],
    showForm: false,
    mascotSrc: '',

    // 菜谱选择
    allRecipes: [],
    recipeNames: ['不关联菜谱'],
    selectedRecipeIdx: 0,
    selectedRecipeName: '',
    editingRecipe: null,

    // 表单
    formIngredients: [],
    newIngName: '',
    newIngAmount: '',
    remark: ''
  },

  onShow() {
    this.setData({ mascotSrc: getRandomMascot() })
    this.loadData()
  },

  async loadData() {
    try {
      const [logs, recipes] = await Promise.all([
        getCookLogs({ pageSize: 50 }),
        getAllRecipes()
      ])
      this.setData({
        logs: logs.map(log => ({
          ...log,
          timeText: this.formatTime(log.createdTime)
        })),
        allRecipes: recipes,
        recipeNames: ['不关联菜谱'].concat(recipes.map(r => r.name))
      })
    } catch (err) {
      console.error('加载失败', err)
    }
  },

  formatTime(date) {
    if (!date) return ''
    const d = new Date(date)
    const pad = n => n.toString().padStart(2, '0')
    return `${d.getMonth() + 1}月${d.getDate()}日 ${pad(d.getHours())}:${pad(d.getMinutes())}`
  },

  // 选择菜谱
  onPickRecipe(e) {
    const idx = parseInt(e.detail.value)
    this.setData({ selectedRecipeIdx: idx, selectedRecipeName: idx > 0 ? this.data.recipeNames[idx] : '' })
  },

  // 打开记录表单
  showRecordForm() {
    const { selectedRecipeIdx, allRecipes } = this.data
    if (selectedRecipeIdx > 0) {
      const recipe = allRecipes[selectedRecipeIdx - 1]
      if (recipe) {
        this.setData({
          editingRecipe: recipe,
          formIngredients: recipe.ingredients.map(ing => ({
            ingredientId: ing.ingredientId,
            name: ing.name || '',
            amount: ing.amount || 0,
            unit: ing.unit || 'g'
          })),
          showForm: true
        })
        return
      }
    }
    this.setData({ editingRecipe: null, formIngredients: [], showForm: true })
  },

  // 快速消耗（不关联菜谱）
  showQuickConsume() {
    this.setData({
      editingRecipe: null,
      formIngredients: [],
      selectedRecipeName: '',
      showForm: true
    })
  },

  closeForm() {
    this.setData({
      showForm: false,
      editingRecipe: null,
      formIngredients: [],
      newIngName: '',
      newIngAmount: '',
      remark: ''
    })
  },

  onIngAmount(e) {
    const idx = parseInt(e.currentTarget.dataset.index)
    const val = parseFloat(e.detail.value) || 0
    const ings = [...this.data.formIngredients]
    ings[idx].amount = val
    this.setData({ formIngredients: ings })
  },

  removeFormIng(e) {
    const idx = parseInt(e.currentTarget.dataset.index)
    const ings = [...this.data.formIngredients]
    ings.splice(idx, 1)
    this.setData({ formIngredients: ings })
  },

  onNewIngName(e) { this.setData({ newIngName: e.detail.value }) },
  onNewIngAmount(e) { this.setData({ newIngAmount: e.detail.value }) },
  onRemark(e) { this.setData({ remark: e.detail.value }) },

  addFormIng() {
    const name = this.data.newIngName.trim()
    const amount = parseFloat(this.data.newIngAmount) || 0
    if (!name || amount <= 0) {
      wx.showToast({ title: '请填写食材名和用量', icon: 'none' })
      return
    }
    const ings = [...this.data.formIngredients]
    ings.push({ name, amount, unit: 'g' })
    this.setData({
      formIngredients: ings,
      newIngName: '',
      newIngAmount: ''
    })
  },

  async submitCookLog() {
    const { editingRecipe, formIngredients, remark } = this.data
    const validIngs = formIngredients.filter(i => i.name && i.amount > 0)
    if (validIngs.length === 0) {
      wx.showToast({ title: '请至少添加一种消耗的食材', icon: 'none' })
      return
    }

    wx.showLoading({ title: '记录中…' })
    try {
      const result = await addCookLog({
        recipeId: editingRecipe?._id || '',
        recipeName: editingRecipe?.name || '',
        ingredients: validIngs,
        remark
      })
      wx.hideLoading()
      if (result.success) {
        wx.showToast({ title: `已记录，消耗 ${result.ingredientCount} 种食材`, icon: 'success' })
        this.closeForm()
        this.loadData()
      } else {
        wx.showToast({ title: result.message || '记录失败', icon: 'none' })
      }
    } catch (err) {
      wx.hideLoading()
      wx.showToast({ title: '记录失败', icon: 'none' })
    }
  }
})
