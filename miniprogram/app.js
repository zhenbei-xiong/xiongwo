// 顶层 require — 避免在 onLaunch 中 require 导致的问题
var sampleData = null
try {
  sampleData = require('./utils/sample-data')
} catch (e) {
  console.error('sample-data 加载失败:', e)
}

var PREFIX = 'diet_'

function genId() {
  return 'i' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8)
}

function safeGet(key) {
  try { return wx.getStorageSync(key) } catch (e) { return null }
}
function safeSet(key, val) {
  try { wx.setStorageSync(key, val); return true } catch (e) { console.error('storage set error:', e); return false }
}

function initSampleData() {
  if (!sampleData) {
    console.warn('sampleData 未加载，跳过初始化')
    return
  }
  if (safeGet(PREFIX + 'initialized')) return

  var SAMPLE_SAUCES = sampleData.SAMPLE_SAUCES
  var SAMPLE_INGREDIENTS = sampleData.SAMPLE_INGREDIENTS
  var SAMPLE_RECIPES = sampleData.SAMPLE_RECIPES

  // 写入酱汁
  var sauces = SAMPLE_SAUCES.map(function (s) {
    return { _id: genId(), name: s.name, ingredients: s.ingredients }
  })
  if (!safeSet(PREFIX + 'sauces', sauces)) return

  // 写入食材
  var ingredients = SAMPLE_INGREDIENTS.map(function (i) {
    return { _id: genId(), name: i.name, category: i.category, defaultUnit: i.defaultUnit, notes: '' }
  })
  if (!safeSet(PREFIX + 'ingredients', ingredients)) return

  // 映射
  var sauceMap = {}
  sauces.forEach(function (s) { sauceMap[s.name] = s._id })
  var ingMap = {}
  ingredients.forEach(function (i) { ingMap[i.name] = i._id })

  // 写入菜谱
  var recipes = []
  for (var idx = 0; idx < SAMPLE_RECIPES.length; idx++) {
    var r = SAMPLE_RECIPES[idx]
    var sauceName = SAMPLE_SAUCES[r.sauceIndex] ? SAMPLE_SAUCES[r.sauceIndex].name : ''
    var sauceId = sauceMap[sauceName]
    if (!sauceId) continue

    var recipeIngredients = []
    for (var j = 0; j < r.ingredients.length; j++) {
      var ing = r.ingredients[j]
      var iid = ingMap[ing.name]
      if (iid) recipeIngredients.push({ ingredientId: iid, amount: ing.amount })
    }
    if (recipeIngredients.length === 0) continue

    recipes.push({
      _id: genId(),
      name: r.name,
      cookTime: r.cookTime,
      sauceId: sauceId,
      ingredients: recipeIngredients,
      steps: r.steps
    })
  }

  safeSet(PREFIX + 'recipes', recipes)
  if (!safeGet(PREFIX + 'inventory')) safeSet(PREFIX + 'inventory', [])
  if (!safeGet(PREFIX + 'stock_logs')) safeSet(PREFIX + 'stock_logs', [])
  if (!safeGet(PREFIX + 'push_logs')) safeSet(PREFIX + 'push_logs', [])

  safeSet(PREFIX + 'initialized', true)
  console.log('样例数据初始化完成: 酱汁' + sauces.length + ' 食材' + ingredients.length + ' 菜谱' + recipes.length)
}

App({
  onLaunch: function () {
    try {
      initSampleData()
    } catch (e) {
      console.error('初始化失败:', e)
    }
  }
})
