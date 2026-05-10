// 7 款固定酱汁
const SAUCES = [
  {
    name: '剁椒鲜辣汁',
    ingredients: ['剁椒2勺', '蒜末1勺', '生抽1勺', '蚝油1勺', '白糖少许', '清水2勺', '淀粉少许']
  },
  {
    name: '蒜香红油麻辣汁',
    ingredients: ['蒜末2勺', '辣椒红油2勺', '花椒粉半勺', '生抽1勺', '醋半勺', '白糖少许', '芝麻1勺']
  },
  {
    name: '泡椒酸辣汁',
    ingredients: ['泡椒碎2勺', '泡椒水1勺', '蒜末1勺', '生抽1勺', '醋1勺', '白糖少许']
  },
  {
    name: '豆瓣酱香汁',
    ingredients: ['豆瓣酱1勺半', '蒜末1勺', '生抽1勺', '蚝油半勺', '白糖少许', '清水2勺', '淀粉少许']
  },
  {
    name: '孜然烧烤辣汁',
    ingredients: ['孜然粉1勺', '辣椒粉1勺', '蒜末1勺', '生抽1勺', '蚝油1勺', '白糖少许', '芝麻1勺']
  },
  {
    name: '豉油姜辣汁',
    ingredients: ['豆豉1勺', '姜末1勺', '蒜末1勺', '蒸鱼豉油2勺', '辣椒圈少许']
  },
  {
    name: '藤椒麻香汁',
    ingredients: ['藤椒油1勺', '蒜末1勺', '生抽1勺', '蚝油半勺', '白糖少许', '青红椒圈少许']
  }
]

// 食材分类
const CATEGORIES = {
  grain: '谷薯面点',
  vegetable: '蔬菜',
  meat: '肉蛋水产',
  bean: '豆制品',
  dairy: '奶类'
}

// 禁忌食材
const EXCLUDED_INGREDIENTS = ['白萝卜', '挂面', '香干']

// 酱汁名称列表（方便下拉选择）
const SAUCE_NAMES = SAUCES.map(s => s.name)

module.exports = { SAUCES, CATEGORIES, EXCLUDED_INGREDIENTS, SAUCE_NAMES }
