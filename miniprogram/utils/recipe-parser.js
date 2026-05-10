// 菜谱文本解析器 — 本地版（从 cloudfunctions/recipeImport 提取）
const SAUCE_NAMES = [
  '剁椒鲜辣汁', '蒜香红油麻辣汁', '泡椒酸辣汁', '豆瓣酱香汁',
  '孜然烧烤辣汁', '豉油姜辣汁', '藤椒麻香汁'
]

function parseAmount(text) {
  text = text.trim()
  if (text.startsWith('半') || text.startsWith('半个')) {
    return { amount: 0.5, unit: text.replace(/^半(个)?/, '') || '个', raw: text }
  }
  const match = text.match(/^([\d.]+)\s*([a-zA-Z一-龥]*)$/)
  if (match) {
    const num = parseFloat(match[1])
    let unit = match[2] || 'g'
    if (unit === '克') unit = 'g'
    if (unit === '千克' || unit === '公斤') { unit = 'g'; return { amount: num * 1000, unit, raw: text } }
    return { amount: num, unit, raw: text }
  }
  const cnNum = { '一': 1, '两': 2, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10 }
  if (cnNum[text[0]]) return { amount: cnNum[text[0]], unit: text.slice(1) || '个', raw: text }
  return null
}

function parseIngredientLine(line) {
  line = line.replace(/^[-•·\s]+/, '').trim()
  line = line.replace(/[：:]\s*/, ' ')
  const amountMatch = line.match(/([\d.]+)\s*([a-zA-Z一-龥]*)$/)
  if (amountMatch) {
    const num = parseFloat(amountMatch[1])
    const unit = amountMatch[2] || 'g'
    const name = line.slice(0, amountMatch.index).trim()
    if (name && num > 0) {
      return { name, amount: num, unit: unit === '克' ? 'g' : unit }
    }
  }
  if (/^半/.test(line)) {
    const rest = line.replace(/^半/, '')
    return { name: rest, amount: 0.5, unit: '个' }
  }
  return null
}

function parseRecipeText(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l)
  if (lines.length === 0) return { error: '文本为空' }

  const result = { name: '', ingredients: [], cookTime: 0, sauceName: '', steps: '', warnings: [] }

  const labeledFields = {}
  const labelPatterns = [
    { key: 'name', re: /^(?:菜名|名称|食谱名|菜品)[：:]\s*(.+)/ },
    { key: 'time', re: /^(?:时间|烹饪时间|蒸制时间|用时)[：:]\s*(\d+)\s*分/ },
    { key: 'sauce', re: /^(?:酱汁|调料|蘸料)[：:]\s*(.+)/ },
    { key: 'steps', re: /^(?:步骤|做法|制作方法)[：:]\s*(.+)/ }
  ]

  const remaining = []
  for (const line of lines) {
    let matched = false
    for (const pat of labelPatterns) {
      const m = line.match(pat.re)
      if (m) { labeledFields[pat.key] = m[1]; matched = true; break }
    }
    if (!matched) remaining.push(line)
  }

  let ingredientLines = []
  for (const line of remaining) {
    if (/^(?:食材|用料|原料|配料|主料|辅料)[：:]/.test(line)) {
      const m = line.match(/^(?:食材|用料|原料|配料|主料|辅料)[：:]\s*(.+)/)
      if (m) ingredientLines.push(...m[1].split(/[，,、]/).map(s => s.trim()).filter(s => s))
    }
  }

  const nonIngredientLines = []
  for (const line of remaining) {
    if (/^(?:食材|用料|原料|配料|主料|辅料)[：:]/.test(line)) continue
    const amount = parseAmount(line)
    if (amount) {
      const nameEnd = amount.raw.search(/[\d半]/)
      const name = nameEnd > 0 ? amount.raw.slice(0, nameEnd).trim() : amount.raw
      if (name && !/^\d/.test(name)) {
        ingredientLines.push(line)
      } else {
        nonIngredientLines.push(line)
      }
    } else {
      nonIngredientLines.push(line)
    }
  }

  for (const line of ingredientLines) {
    const parsed = parseIngredientLine(line)
    if (parsed) {
      result.ingredients.push(parsed)
    } else {
      result.warnings.push(`未能解析: "${line}"`)
    }
  }

  result.name = labeledFields.name || nonIngredientLines[0] || ''
  result.name = result.name.replace(/[（(].*?[）)]/g, '').replace(/[#\*]/g, '').trim()

  if (labeledFields.time) {
    result.cookTime = parseInt(labeledFields.time)
  } else {
    for (const line of lines) {
      const tm = line.match(/(\d+)\s*分/)
      if (tm) { result.cookTime = parseInt(tm[1]); break }
    }
  }

  if (labeledFields.sauce) {
    result.sauceName = labeledFields.sauce
  } else {
    for (const name of SAUCE_NAMES) {
      if (text.includes(name)) { result.sauceName = name; break }
    }
  }
  if (!result.sauceName) result.sauceName = '剁椒鲜辣汁'

  result.steps = labeledFields.steps || nonIngredientLines.slice(1).join('；') || ''

  if (!result.name) return { error: '无法识别菜名' }
  if (result.ingredients.length === 0) return { error: '未识别到食材' }

  return result
}

function parseJSONImport(jsonText) {
  try {
    const data = JSON.parse(jsonText)
    const recipes = Array.isArray(data) ? data : (data.recipes || [data])
    const results = []
    for (const r of recipes) {
      if (!r.name || !r.ingredients || !Array.isArray(r.ingredients)) {
        results.push({ error: '格式不完整，需要 name 和 ingredients 数组', raw: r })
        continue
      }
      const ingredients = r.ingredients.map(i => {
        if (typeof i === 'string') {
          const parsed = parseIngredientLine(i)
          return parsed || { name: i, amount: 1, unit: '个' }
        }
        return { name: i.name || i.ingredient || '', amount: i.amount || 1, unit: i.unit || 'g' }
      })
      results.push({
        name: r.name,
        cookTime: r.cookTime || r.time || 10,
        sauceName: r.sauceName || r.sauce || '剁椒鲜辣汁',
        ingredients,
        steps: r.steps || r.method || ''
      })
    }
    return results
  } catch (e) {
    return { error: 'JSON 格式错误: ' + e.message }
  }
}

module.exports = { parseRecipeText, parseJSONImport }
