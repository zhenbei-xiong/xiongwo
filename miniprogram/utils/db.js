// 本地存储引擎 — 替代云开发数据库
// 所有数据存储在手机本地，无需云服务
const STORE_PREFIX = 'diet_'

function genId() {
  return 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8)
}

// -- 集合操作 -------------------------------------------------------
function col(name) {
  const key = STORE_PREFIX + name
  return {
    _key: key,

    // 获取全部数据
    get() {
      const data = wx.getStorageSync(key) || []
      return Promise.resolve({ data: [...data] })
    },

    // 按 ID 获取单条
    doc(id) {
      const data = wx.getStorageSync(key) || []
      const item = data.find(x => x._id === id) || null
      return Promise.resolve({ data: item })
    },

    // 条件查询（简单版：支持 where 单字段相等和比较）
    where(condition) {
      const data = wx.getStorageSync(key) || []
      let filtered = [...data]
      // 不在此处过滤，由链式调用处理
      return {
        _key: key,
        _filtered: filtered,
        _condition: condition,

        get() {
          const data = wx.getStorageSync(key) || []
          let result = [...data]
          result = this._applyWhere(result, this._condition)
          return Promise.resolve({ data: result })
        },

        count() {
          const data = wx.getStorageSync(key) || []
          let result = [...data]
          result = this._applyWhere(result, this._condition)
          return Promise.resolve({ total: result.length })
        },

        limit(n) {
          return this
        },

        orderBy(field, dir) {
          const data = wx.getStorageSync(key) || []
          let result = [...data]
          result = this._applyWhere(result, this._condition)
          result.sort((a, b) => {
            const va = a[field], vb = b[field]
            if (va < vb) return dir === 'desc' ? 1 : -1
            if (va > vb) return dir === 'desc' ? -1 : 1
            return 0
          })
          // 应用 limit 如果有的话
          return {
            get() { return Promise.resolve({ data: result }) },
            limit(n) {
              return {
                get() { return Promise.resolve({ data: result.slice(0, n) }) },
                count() { return Promise.resolve({ total: result.length }) }
              }
            },
            count() { return Promise.resolve({ total: result.length }) }
          }
        },

        _applyWhere(arr, cond) {
          return arr.filter(item => {
            for (const [k, v] of Object.entries(cond)) {
              if (v && typeof v === 'object' && v._gt !== undefined) {
                if (!(item[k] > v._gt)) return false
              } else if (v && typeof v === 'object' && v._gte !== undefined) {
                if (!(item[k] >= v._gte)) return false
              } else if (v && typeof v === 'object' && v._lt !== undefined) {
                if (!(item[k] < v._lt)) return false
              } else if (v && typeof v === 'object' && v._lte !== undefined) {
                if (!(item[k] <= v._lte)) return false
              } else if (v && typeof v === 'object' && v._in !== undefined) {
                if (!v._in.includes(item[k])) return false
              } else {
                if (item[k] !== v) return false
              }
            }
            return true
          })
        }
      }
    },

    // 新增记录
    add({ data }) {
      const all = wx.getStorageSync(key) || []
      const doc = { _id: genId(), ...data }
      all.push(doc)
      wx.setStorageSync(key, all)
      return Promise.resolve({ _id: doc._id })
    },

    // 更新记录
    update({ data }) {
      // 用于 doc().update()，需要先拿到 _id
      return {
        byId: (id) => {
          const all = wx.getStorageSync(key) || []
          const idx = all.findIndex(x => x._id === id)
          if (idx >= 0) {
            // 处理 inc 操作
            for (const [k, v] of Object.entries(data)) {
              if (v && typeof v === 'object' && v._inc !== undefined) {
                all[idx][k] = (all[idx][k] || 0) + v._inc
              } else {
                all[idx][k] = v
              }
            }
            wx.setStorageSync(key, all)
          }
          return Promise.resolve({ updated: idx >= 0 ? 1 : 0 })
        }
      }
    }
  }
}

// -- 命令辅助 -------------------------------------------------------
const _ = {
  gt(v) { return { _gt: v } },
  gte(v) { return { _gte: v } },
  lt(v) { return { _lt: v } },
  lte(v) { return { _lte: v } },
  in(arr) { return { _in: arr } },
  inc(v) { return { _inc: v } }
}

// -- 工具函数 -------------------------------------------------------
function now() { return new Date().toISOString() }

async function getAll(colName) {
  const res = await col(colName).get()
  return res.data
}

// -- 业务函数 -------------------------------------------------------

// 获取库存 Map
async function getInventoryMap() {
  const data = await getAll('inventory')
  const map = {}
  data.filter(i => i.currentAmount > 0).forEach(item => {
    map[item.ingredientId] = {
      currentAmount: item.currentAmount,
      updateTime: item.updateTime,
      _id: item._id
    }
  })
  return map
}

// 获取库存列表（带食材名和分类）
async function getInventoryList() {
  const [invData, ingData] = await Promise.all([
    getAll('inventory'),
    getAll('ingredients')
  ])
  const ingMap = {}
  ingData.forEach(i => { ingMap[i._id] = i })

  return invData
    .filter(item => item.currentAmount > 0)
    .map(item => ({
      ...item,
      name: ingMap[item.ingredientId]?.name || '未知',
      category: ingMap[item.ingredientId]?.category || '',
      unit: ingMap[item.ingredientId]?.defaultUnit || 'g'
    }))
}

// 获取所有菜谱（带酱汁名）
async function getAllRecipes() {
  const [recipeData, sauceData] = await Promise.all([
    getAll('recipes'),
    getAll('sauces')
  ])
  const sauceMap = {}
  sauceData.forEach(s => { sauceMap[s._id] = s })

  return recipeData.map(r => ({
    ...r,
    sauceName: sauceMap[r.sauceId]?.name || ''
  }))
}

// 获取菜谱详情（含食材名、酱汁详情）
async function getRecipeDetail(recipeId) {
  const [recipeData, ingData, sauceData] = await Promise.all([
    getAll('recipes'),
    getAll('ingredients'),
    getAll('sauces')
  ])
  const r = recipeData.find(x => x._id === recipeId)
  if (!r) return null

  const ingMap = {}
  ingData.forEach(i => { ingMap[i._id] = i })

  r.ingredients = r.ingredients.map(item => ({
    ...item,
    name: ingMap[item.ingredientId]?.name || '未知',
    unit: ingMap[item.ingredientId]?.defaultUnit || 'g'
  }))
  r.sauceDetail = sauceData.find(s => s._id === r.sauceId) || null

  return r
}

// 匹配可做菜谱
async function matchCookableRecipes() {
  const stockMap = await getInventoryMap()
  const recipes = await getAllRecipes()

  const cookable = []
  const almost = []

  recipes.forEach(recipe => {
    let allSatisfied = true
    let totalConsume = 0
    const missing = []

    recipe.ingredients.forEach(item => {
      const stock = stockMap[item.ingredientId]?.currentAmount || 0
      totalConsume += item.amount
      if (stock < item.amount) {
        allSatisfied = false
        missing.push({ ...item, have: stock, need: item.amount })
      }
    })

    if (allSatisfied) {
      cookable.push({ ...recipe, totalConsume, ingredientCount: recipe.ingredients.length })
    } else if (missing.length <= 2) {
      almost.push({ ...recipe, missing, ingredientCount: recipe.ingredients.length })
    }
  })

  cookable.sort((a, b) => b.totalConsume - a.totalConsume)
  almost.sort((a, b) => a.missing.length - b.missing.length)

  return { cookable, almost }
}

// 快速匹配（返回可直接消费的结果）
async function matchRecipesLocal() {
  const { cookable, almost } = await matchCookableRecipes()
  return { cookable, almost, empty: cookable.length === 0 }
}

// 消耗菜谱 — 扣减库存 + 写流水
async function consumeRecipeLocal(recipeId) {
  const recipeData = await getAll('recipes')
  const recipe = recipeData.find(r => r._id === recipeId)
  if (!recipe) return { success: false, message: '菜谱不存在' }

  // 防负数校验
  const invData = await getAll('inventory')
  const invMap = {}
  invData.forEach(item => { invMap[item.ingredientId] = item })

  const shortage = []
  recipe.ingredients.forEach(item => {
    const stock = invMap[item.ingredientId]?.currentAmount || 0
    if (stock < item.amount) {
      shortage.push({ ingredientId: item.ingredientId, need: item.amount, have: stock })
    }
  })
  if (shortage.length > 0) {
    return { success: false, message: '部分食材库存不足，请刷新后重试', shortage }
  }

  // 逐项扣减 + 流水
  const ts = now()
  const results = []
  let invAll = [...invData]
  let logsAll = wx.getStorageSync(STORE_PREFIX + 'stock_logs') || []

  for (const item of recipe.ingredients) {
    const idx = invAll.findIndex(x => x.ingredientId === item.ingredientId)
    if (idx >= 0) {
      invAll[idx].currentAmount -= item.amount
      invAll[idx].updateTime = ts
    }

    logsAll.push({
      _id: genId(),
      ingredientId: item.ingredientId,
      changeAmount: -item.amount,
      type: 'out',
      relatedRecipeId: recipeId,
      remark: '',
      createdTime: ts
    })

    results.push({ ingredientId: item.ingredientId, deducted: item.amount })
  }

  wx.setStorageSync(STORE_PREFIX + 'inventory', invAll)
  wx.setStorageSync(STORE_PREFIX + 'stock_logs', logsAll)

  return { success: true, recipeName: recipe.name, results }
}

// 食材入库/手动调整
async function stockInLocal(items) {
  if (!items || !items.length) return { success: false, message: '请提供食材' }

  let ingAll = wx.getStorageSync(STORE_PREFIX + 'ingredients') || []
  let invAll = wx.getStorageSync(STORE_PREFIX + 'inventory') || []
  let logsAll = wx.getStorageSync(STORE_PREFIX + 'stock_logs') || []
  const ts = now()
  const results = []

  for (const item of items) {
    let ingredientId = item.ingredientId

    // 新建食材
    if (!ingredientId && item.name) {
      const exist = ingAll.find(i => i.name === item.name)
      if (exist) {
        ingredientId = exist._id
      } else {
        ingredientId = genId()
        ingAll.push({
          _id: ingredientId,
          name: item.name,
          category: item.category || '其他',
          defaultUnit: item.defaultUnit || 'g',
          notes: ''
        })
      }
    }

    if (!ingredientId) {
      results.push({ ...item, error: '无法确定食材 ID' })
      continue
    }

    const amount = item.amount || 0
    if (amount === 0) {
      results.push({ ...item, error: '数量不能为 0' })
      continue
    }

    const logType = amount > 0 ? 'in' : 'out'
    const invIdx = invAll.findIndex(x => x.ingredientId === ingredientId)

    if (invIdx >= 0) {
      if (amount < 0 && invAll[invIdx].currentAmount + amount < 0) {
        results.push({ ...item, error: `库存不足，当前剩余 ${invAll[invIdx].currentAmount}` })
        continue
      }
      const newAmount = invAll[invIdx].currentAmount + amount
      invAll[invIdx].currentAmount = newAmount <= 0 ? 0 : newAmount
      invAll[invIdx].updateTime = ts
    } else {
      if (amount < 0) {
        results.push({ ...item, error: '无库存记录，无法扣减' })
        continue
      }
      invAll.push({
        _id: genId(),
        ingredientId,
        currentAmount: amount,
        updateTime: ts
      })
    }

    logsAll.push({
      _id: genId(),
      ingredientId,
      changeAmount: amount,
      type: logType,
      relatedRecipeId: '',
      remark: item.remark || '',
      createdTime: ts
    })

    results.push({ ingredientId, amount, success: true })
  }

  wx.setStorageSync(STORE_PREFIX + 'ingredients', ingAll)
  wx.setStorageSync(STORE_PREFIX + 'inventory', invAll)
  wx.setStorageSync(STORE_PREFIX + 'stock_logs', logsAll)

  return { success: true, results }
}

// 获取库存流水
async function getStockLogsLocal({ type, startTime, endTime, pageSize = 30 } = {}) {
  let logs = wx.getStorageSync(STORE_PREFIX + 'stock_logs') || []

  if (type) logs = logs.filter(l => l.type === type)
  if (startTime) logs = logs.filter(l => l.createdTime >= startTime)
  if (endTime) logs = logs.filter(l => l.createdTime <= endTime + 'T23:59:59.999Z')

  logs.sort((a, b) => b.createdTime.localeCompare(a.createdTime))
  const total = logs.length
  logs = logs.slice(0, pageSize)

  // 补食材名和菜谱名
  const ingData = wx.getStorageSync(STORE_PREFIX + 'ingredients') || []
  const recipeData = wx.getStorageSync(STORE_PREFIX + 'recipes') || []
  const ingMap = {}, recipeMap = {}
  ingData.forEach(i => { ingMap[i._id] = i })
  recipeData.forEach(r => { recipeMap[r._id] = r })

  return logs.map(log => ({
    ...log,
    ingredientName: ingMap[log.ingredientId]?.name || '未知',
    recipeName: recipeMap[log.relatedRecipeId]?.name || ''
  }))
}

// 菜谱导入（本地版）
async function recipeImportLocal({ mode, text, previewOnly }) {
  // 复用云函数的解析逻辑，但在本地执行
  const { parseRecipeText, parseJSONImport } = require('./recipe-parser')
  const sauceData = wx.getStorageSync(STORE_PREFIX + 'sauces') || []
  const sauceMap = {}
  sauceData.forEach(s => { sauceMap[s.name] = s })

  let parsed = []
  if (mode === 'json') {
    const result = parseJSONImport(text)
    if (result.error) return { success: false, message: result.error }
    parsed = result
  } else {
    const blocks = text.split(/[\n]*[-]{3,}[\n]*|[\n]*[=]{3,}[\n]*/)
    for (const block of blocks) {
      if (!block.trim()) continue
      const result = parseRecipeText(block)
      if (result.error) {
        parsed.push({ error: result.error, block: block.slice(0, 80) })
      } else {
        parsed.push(result)
      }
    }
  }

  for (const p of parsed) {
    if (p.error) continue
    const matched = sauceMap[p.sauceName]
    if (matched) {
      p.sauceId = matched._id
    } else {
      p.warnings = p.warnings || []
      p.warnings.push(`酱汁"${p.sauceName}"未找到，使用默认`)
      p.sauceId = sauceData[0]?._id || ''
      p.sauceName = sauceData[0]?.name || ''
    }
  }

  if (previewOnly) return { success: true, preview: true, recipes: parsed }

  // 实际导入
  let ingAll = wx.getStorageSync(STORE_PREFIX + 'ingredients') || []
  let recipeAll = wx.getStorageSync(STORE_PREFIX + 'recipes') || []
  const ingMap = {}
  ingAll.forEach(i => { ingMap[i.name] = i })

  const imported = [], errors = []

  for (const r of parsed) {
    if (r.error) { errors.push(r); continue }
    try {
      const ingredientIds = []
      for (const ing of r.ingredients) {
        let ingId
        if (ingMap[ing.name]) {
          ingId = ingMap[ing.name]._id
        } else {
          ingId = genId()
          const cat = guessCategory(ing.name)
          ingAll.push({ _id: ingId, name: ing.name, category: cat, defaultUnit: ing.unit || 'g', notes: '导入自动创建' })
          ingMap[ing.name] = { _id: ingId }
        }
        ingredientIds.push({ ingredientId: ingId, amount: ing.amount })
      }

      recipeAll.push({
        _id: genId(),
        name: r.name,
        cookTime: r.cookTime || 10,
        sauceId: r.sauceId,
        ingredients: ingredientIds,
        steps: r.steps || ''
      })
      imported.push({ name: r.name, ingredientCount: ingredientIds.length })
    } catch (err) {
      errors.push({ name: r.name, error: err.message })
    }
  }

  wx.setStorageSync(STORE_PREFIX + 'ingredients', ingAll)
  wx.setStorageSync(STORE_PREFIX + 'recipes', recipeAll)

  return { success: true, imported: imported.length, errors: errors.length > 0 ? errors : undefined, details: imported }
}

function guessCategory(name) {
  const map = {
    '谷薯面点': ['面', '粉', '米', '馒头', '包子', '饺子', '烧麦', '饼', '薯', '土豆', '玉米', '南瓜', '红薯', '紫薯', '山药', '芋头'],
    '蔬菜': ['菜', '菇', '菌', '椒', '茄', '瓜', '笋', '芹', '葱', '姜', '蒜', '韭', '菠', '葵', '豆角'],
    '肉蛋水产': ['肉', '鸡', '鸭', '牛', '羊', '猪', '鱼', '虾', '蟹', '蛋', '丸', '排', '翅', '腿'],
    '豆制品': ['豆腐', '腐竹', '豆皮', '香干', '千张'],
    '奶类': ['奶', '酸奶', '芝士', '黄油']
  }
  for (const [cat, keys] of Object.entries(map)) {
    if (keys.some(k => name.includes(k))) return cat
  }
  return '其他'
}

async function getMonthlyConsumption() {
  const cookLogs = wx.getStorageSync(STORE_PREFIX + 'cook_logs') || []
  const ingAll = wx.getStorageSync(STORE_PREFIX + 'ingredients') || []
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

  const agg = {}
  cookLogs.forEach(log => {
    if (log.createdTime < monthStart) return
    ;(log.ingredients || []).forEach(item => {
      const key = item.ingredientId || item.name
      if (!agg[key]) {
        agg[key] = { name: item.name, amount: 0, unit: item.unit || 'g' }
      }
      agg[key].amount += item.amount || 0
    })
  })

  return Object.values(agg).sort((a, b) => b.amount - a.amount)
}

module.exports = {
  col, _, genId, now, getAll,
  getInventoryMap, getInventoryList, getAllRecipes, getRecipeDetail,
  matchCookableRecipes, matchRecipesLocal, consumeRecipeLocal,
  stockInLocal, getStockLogsLocal, recipeImportLocal, bulkImportRecipes,
  addCookLog, getCookLogs, getMonthlyConsumption
}

// ====== 做菜记录 ======

async function addCookLog({ recipeId, recipeName, ingredients, remark }) {
  if (!ingredients || !ingredients.length) {
    return { success: false, message: '请添加消耗的食材' }
  }

  let invAll = wx.getStorageSync(STORE_PREFIX + 'inventory') || []
  const ingAll = wx.getStorageSync(STORE_PREFIX + 'ingredients') || []
  let stockLogs = wx.getStorageSync(STORE_PREFIX + 'stock_logs') || []
  let cookLogs = wx.getStorageSync(STORE_PREFIX + 'cook_logs') || []
  const ts = now()
  const invMap = {}
  invAll.forEach(i => { invMap[i.ingredientId] = i })

  const cookLogId = genId()
  const logIngredients = []

  for (const item of ingredients) {
    let ingId = item.ingredientId
    if (!ingId && item.name) {
      const match = ingAll.find(i => i.name === item.name)
      ingId = match ? match._id : genId()
      if (!match) {
        ingAll.push({ _id: ingId, name: item.name, category: guessCategory(item.name), defaultUnit: item.unit || 'g', notes: '做菜记录自动创建' })
      }
    }
    if (!ingId) continue

    // 扣减库存
    const invIdx = invAll.findIndex(i => i.ingredientId === ingId)
    if (invIdx >= 0) {
      invAll[invIdx].currentAmount = Math.max(0, (invAll[invIdx].currentAmount || 0) - (item.amount || 0))
      invAll[invIdx].updateTime = ts
    }

    // 库存流水
    stockLogs.push({
      _id: genId(),
      ingredientId: ingId,
      changeAmount: -(item.amount || 0),
      type: 'out',
      relatedCookLogId: cookLogId,
      remark: recipeName || remark || '手动消耗',
      createdTime: ts
    })

    logIngredients.push({
      ingredientId: ingId,
      name: item.name || (ingAll.find(i => i._id === ingId)?.name || ''),
      amount: item.amount || 0,
      unit: item.unit || 'g'
    })
  }

  // 烹饪记录
  cookLogs.push({
    _id: cookLogId,
    recipeId: recipeId || '',
    recipeName: recipeName || '',
    ingredients: logIngredients,
    remark: remark || '',
    createdTime: ts
  })

  wx.setStorageSync(STORE_PREFIX + 'inventory', invAll)
  wx.setStorageSync(STORE_PREFIX + 'ingredients', ingAll)
  wx.setStorageSync(STORE_PREFIX + 'stock_logs', stockLogs)
  wx.setStorageSync(STORE_PREFIX + 'cook_logs', cookLogs)

  return { success: true, cookLogId, ingredientCount: logIngredients.length }
}

async function getCookLogs({ pageSize = 30 } = {}) {
  let logs = wx.getStorageSync(STORE_PREFIX + 'cook_logs') || []
  logs.sort((a, b) => (b.createdTime || '').localeCompare(a.createdTime || ''))
  if (pageSize) logs = logs.slice(0, pageSize)
  return logs
}

async function bulkImportRecipes(recipes) {
  const sauceData = wx.getStorageSync(STORE_PREFIX + 'sauces') || []
  const defaultSauceId = sauceData[0]?._id || ''
  const defaultSauceName = sauceData[0]?.name || '通用'

  let ingAll = wx.getStorageSync(STORE_PREFIX + 'ingredients') || []
  let recipeAll = wx.getStorageSync(STORE_PREFIX + 'recipes') || []
  const ingMap = {}
  ingAll.forEach(i => { ingMap[i.name] = i })

  // Filter out existing recipes by name
  const existingNames = new Set(recipeAll.map(r => r.name))
  const newRecipes = recipes.filter(r => !existingNames.has(r.name))

  if (newRecipes.length === 0) {
    return { success: true, imported: 0, message: '所有菜谱已存在，无需导入' }
  }

  let imported = 0, createdIngs = 0, errors = []

  for (const r of newRecipes) {
    try {
      const ingredientIds = []
      if (r.ingredients && Array.isArray(r.ingredients)) {
        for (const ing of r.ingredients) {
          let ingId
          if (ingMap[ing.name]) {
            ingId = ingMap[ing.name]._id
          } else {
            ingId = genId()
            const cat = guessCategory(ing.name)
            ingAll.push({ _id: ingId, name: ing.name, category: cat, defaultUnit: ing.unit || 'g', notes: '批量导入' })
            ingMap[ing.name] = { _id: ingId }
            createdIngs++
          }
          ingredientIds.push({ ingredientId: ingId, amount: ing.amount })
        }
      } else if (r.ingredients_text) {
        // Parse ingredient text using the existing parser
        const { parseIngredientLine } = require('./recipe-parser')
        const text = r.ingredients_text
        // Split by common separators
        const parts = text.split(/[；;，,。、\s]+/)
        for (const part of parts) {
          if (!part.trim()) continue
          const parsed = parseIngredientLine(part.trim())
          if (parsed && parsed.name && parsed.amount !== undefined) {
            let ingId
            if (ingMap[parsed.name]) {
              ingId = ingMap[parsed.name]._id
            } else {
              ingId = genId()
              const cat = guessCategory(parsed.name)
              ingAll.push({ _id: ingId, name: parsed.name, category: cat, defaultUnit: parsed.unit || 'g', notes: '批量导入' })
              ingMap[parsed.name] = { _id: ingId }
              createdIngs++
            }
            ingredientIds.push({ ingredientId: ingId, amount: parsed.amount })
          }
        }
      }

      recipeAll.push({
        _id: genId(),
        name: r.name,
        cookTime: r.cookTime || 20,
        sauceId: r.sauceId || defaultSauceId,
        sauceName: r.sauceName || defaultSauceName,
        ingredients: ingredientIds,
        steps: r.steps || ''
      })
      imported++
    } catch (err) {
      errors.push({ name: r.name, error: err.message })
    }
  }

  wx.setStorageSync(STORE_PREFIX + 'ingredients', ingAll)
  wx.setStorageSync(STORE_PREFIX + 'recipes', recipeAll)

  return {
    success: true,
    imported,
    createdIngs,
    skipped: recipes.length - newRecipes.length,
    errors: errors.length > 0 ? errors : undefined
  }
}
