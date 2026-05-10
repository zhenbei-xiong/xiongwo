const { getAllRecipes, getInventoryMap } = require('../../utils/db')
const { SAUCE_NAMES } = require('../../utils/constants')
const { getRandomMascot } = require('../../utils/mascot')

Page({
  data: {
    recipes: [],
    allRecipes: [],
    keyword: '',
    filterSauce: '',
    sauceList: SAUCE_NAMES,
    mascotSrc: ''
  },

  onShow() {
    this.setData({ mascotSrc: getRandomMascot() })
    this.loadData()
  },

  async loadData() {
    try {
      const [recipes, stockMap] = await Promise.all([
        getAllRecipes(),
        getInventoryMap()
      ])
      const data = recipes.map(r => ({
        ...r,
        cookable: r.ingredients.every(i => (stockMap[i.ingredientId]?.currentAmount || 0) >= i.amount)
      }))
      this.setData({ recipes: data, allRecipes: data })
      this.filter()
    } catch (err) {
      console.error('加载失败', err)
    }
  },

  onSearch(e) { this.setData({ keyword: e.detail.value }); this.filter() },

  setFilter(e) { this.setData({ filterSauce: e.currentTarget.dataset.key }); this.filter() },

  filter() {
    const { allRecipes, keyword, filterSauce } = this.data
    let recipes = allRecipes
    if (keyword) recipes = recipes.filter(r => r.name.includes(keyword))
    if (filterSauce) recipes = recipes.filter(r => r.sauceName === filterSauce)
    this.setData({ recipes })
  },

  goDetail(e) { wx.navigateTo({ url: `/pages/recipe-detail/recipe-detail?id=${e.currentTarget.dataset.id}` }) }
})
