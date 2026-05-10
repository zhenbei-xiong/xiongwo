// 示例数据 — 用于首次初始化数据库
// 调用云函数 initDatabase 即可写入

const SAMPLE_SAUCES = [
  { name: '剁椒鲜辣汁', ingredients: ['剁椒2勺', '蒜末1勺', '生抽1勺', '蚝油1勺', '白糖少许', '清水2勺', '淀粉少许'] },
  { name: '蒜香红油麻辣汁', ingredients: ['蒜末2勺', '辣椒红油2勺', '花椒粉半勺', '生抽1勺', '醋半勺', '白糖少许', '芝麻1勺'] },
  { name: '泡椒酸辣汁', ingredients: ['泡椒碎2勺', '泡椒水1勺', '蒜末1勺', '生抽1勺', '醋1勺', '白糖少许'] },
  { name: '豆瓣酱香汁', ingredients: ['豆瓣酱1勺半', '蒜末1勺', '生抽1勺', '蚝油半勺', '白糖少许', '清水2勺', '淀粉少许'] },
  { name: '孜然烧烤辣汁', ingredients: ['孜然粉1勺', '辣椒粉1勺', '蒜末1勺', '生抽1勺', '蚝油1勺', '白糖少许', '芝麻1勺'] },
  { name: '豉油姜辣汁', ingredients: ['豆豉1勺', '姜末1勺', '蒜末1勺', '蒸鱼豉油2勺', '辣椒圈少许'] },
  { name: '藤椒麻香汁', ingredients: ['藤椒油1勺', '蒜末1勺', '生抽1勺', '蚝油半勺', '白糖少许', '青红椒圈少许'] }
]

const SAMPLE_INGREDIENTS = [
  // 谷薯面点
  { name: '馒头', category: '谷薯面点', defaultUnit: '个' },
  { name: '速冻水饺', category: '谷薯面点', defaultUnit: '个' },
  { name: '速冻包子', category: '谷薯面点', defaultUnit: '个' },
  { name: '红薯', category: '谷薯面点', defaultUnit: '个' },
  { name: '土豆', category: '谷薯面点', defaultUnit: '个' },
  { name: '玉米', category: '谷薯面点', defaultUnit: '根' },
  { name: '南瓜', category: '谷薯面点', defaultUnit: 'g' },
  { name: '烧麦', category: '谷薯面点', defaultUnit: '个' },
  { name: '大米', category: '谷薯面点', defaultUnit: 'g' },
  // 蔬菜
  { name: '娃娃菜', category: '蔬菜', defaultUnit: '颗' },
  { name: '西兰花', category: '蔬菜', defaultUnit: '颗' },
  { name: '茄子', category: '蔬菜', defaultUnit: '根' },
  { name: '金针菇', category: '蔬菜', defaultUnit: '把' },
  { name: '秋葵', category: '蔬菜', defaultUnit: 'g' },
  { name: '生菜', category: '蔬菜', defaultUnit: '颗' },
  { name: '菠菜', category: '蔬菜', defaultUnit: '把' },
  { name: '韭菜', category: '蔬菜', defaultUnit: '把' },
  { name: '香菇', category: '蔬菜', defaultUnit: '个' },
  { name: '杏鲍菇', category: '蔬菜', defaultUnit: '个' },
  { name: '冬瓜', category: '蔬菜', defaultUnit: 'g' },
  { name: '西葫芦', category: '蔬菜', defaultUnit: '根' },
  { name: '芹菜', category: '蔬菜', defaultUnit: '根' },
  { name: '青椒', category: '蔬菜', defaultUnit: '个' },
  { name: '蒜苗', category: '蔬菜', defaultUnit: '根' },
  { name: '大葱', category: '蔬菜', defaultUnit: '根' },
  { name: '姜', category: '蔬菜', defaultUnit: '块' },
  { name: '蒜', category: '蔬菜', defaultUnit: '头' },
  // 肉蛋水产
  { name: '牛瘦肉', category: '肉蛋水产', defaultUnit: 'g' },
  { name: '虾仁', category: '肉蛋水产', defaultUnit: 'g' },
  { name: '鱼片', category: '肉蛋水产', defaultUnit: 'g' },
  { name: '鸡胸肉', category: '肉蛋水产', defaultUnit: 'g' },
  { name: '猪瘦肉', category: '肉蛋水产', defaultUnit: 'g' },
  { name: '牛肉丸', category: '肉蛋水产', defaultUnit: '个' },
  { name: '鲈鱼', category: '肉蛋水产', defaultUnit: '条' },
  { name: '鸡翅', category: '肉蛋水产', defaultUnit: '个' },
  { name: '鸡蛋', category: '肉蛋水产', defaultUnit: '个' },
  { name: '排骨', category: '肉蛋水产', defaultUnit: 'g' },
  { name: '鱼丸', category: '肉蛋水产', defaultUnit: '个' },
  { name: '鸡腿', category: '肉蛋水产', defaultUnit: '个' },
  // 豆制品
  { name: '嫩豆腐', category: '豆制品', defaultUnit: '块' },
  { name: '老豆腐', category: '豆制品', defaultUnit: '块' },
  { name: '腐竹', category: '豆制品', defaultUnit: 'g' },
  // 奶类
  { name: '酸奶', category: '奶类', defaultUnit: '杯' },
  { name: '纯牛奶', category: '奶类', defaultUnit: '盒' }
]

const SAMPLE_RECIPES = [
  // ===== Day 1 =====
  { name: '清蒸牛肉片', cookTime: 12, sauceIndex: 0, ingredients: [{ name: '牛瘦肉', amount: 200 }], steps: '牛肉切薄片，铺入蒸盘，水开后上锅蒸12分钟，淋酱汁即可。' },
  { name: '蒜蓉蒸娃娃菜', cookTime: 8, sauceIndex: 1, ingredients: [{ name: '娃娃菜', amount: 1 }], steps: '娃娃菜对半切开洗净，摆入盘中，水开后蒸8分钟，淋酱汁。' },
  { name: '蒸馒头', cookTime: 10, sauceIndex: 0, ingredients: [{ name: '馒头', amount: 2 }], steps: '馒头放入蒸屉，水开后蒸10分钟至松软。' },
  // ===== Day 2 =====
  { name: '清蒸虾仁', cookTime: 6, sauceIndex: 2, ingredients: [{ name: '虾仁', amount: 200 }], steps: '虾仁挑去虾线，铺入盘中，水开后蒸6分钟至变色，淋酱汁。' },
  { name: '蒸西兰花', cookTime: 6, sauceIndex: 3, ingredients: [{ name: '西兰花', amount: 1 }], steps: '西兰花掰小朵洗净，铺入蒸盘，水开后蒸6分钟，淋酱汁。' },
  { name: '蒸玉米', cookTime: 15, sauceIndex: 0, ingredients: [{ name: '玉米', amount: 2 }], steps: '玉米去须洗净，放入蒸屉，水开后蒸15分钟。' },
  // ===== Day 3 =====
  { name: '清蒸鱼片', cookTime: 8, sauceIndex: 4, ingredients: [{ name: '鱼片', amount: 200 }], steps: '鱼片均匀铺入蒸盘，水开后上锅蒸8分钟，淋酱汁。' },
  { name: '蒸茄子', cookTime: 10, sauceIndex: 5, ingredients: [{ name: '茄子', amount: 1 }], steps: '茄子切长条，码入盘中，水开后蒸10分钟至软烂，淋酱汁。' },
  { name: '蒸红薯', cookTime: 25, sauceIndex: 0, ingredients: [{ name: '红薯', amount: 2 }], steps: '红薯洗净不去皮，放入蒸屉，水开后蒸25分钟，筷子能轻松插入即可。' },
  // ===== Day 4 =====
  { name: '清蒸鸡胸肉', cookTime: 10, sauceIndex: 6, ingredients: [{ name: '鸡胸肉', amount: 200 }], steps: '鸡胸肉斜切薄片，加少许盐和料酒抓匀，铺入蒸盘，水开后蒸10分钟，淋酱汁。' },
  { name: '蒸金针菇', cookTime: 5, sauceIndex: 0, ingredients: [{ name: '金针菇', amount: 1 }], steps: '金针菇去根洗净撕开，码入盘中，水开后蒸5分钟，淋酱汁。' },
  { name: '速冻水饺', cookTime: 12, sauceIndex: 2, ingredients: [{ name: '速冻水饺', amount: 15 }], steps: '水饺放入蒸屉（垫蒸布防粘），水开后蒸12分钟。' },
  // ===== Day 5 =====
  { name: '清蒸瘦肉片', cookTime: 10, sauceIndex: 1, ingredients: [{ name: '猪瘦肉', amount: 200 }], steps: '猪瘦肉切薄片，加少许料酒抓匀，铺入蒸盘，水开后蒸10分钟，淋酱汁。' },
  { name: '蒸秋葵', cookTime: 5, sauceIndex: 2, ingredients: [{ name: '秋葵', amount: 200 }], steps: '秋葵洗净去蒂，摆入盘中，水开后蒸5分钟，淋酱汁。' },
  { name: '蒸土豆', cookTime: 15, sauceIndex: 0, ingredients: [{ name: '土豆', amount: 2 }], steps: '土豆洗净去皮切块，放入蒸屉，水开后蒸15分钟至绵软。' },
  // ===== Day 6 =====
  { name: '清蒸牛肉丸', cookTime: 10, sauceIndex: 3, ingredients: [{ name: '牛肉丸', amount: 8 }], steps: '牛肉丸放入蒸盘，水开后蒸10分钟至熟透，淋酱汁。' },
  { name: '蒸生菜', cookTime: 3, sauceIndex: 5, ingredients: [{ name: '生菜', amount: 1 }], steps: '生菜洗净掰开，铺入盘中，水开后蒸3分钟，淋酱汁。' },
  { name: '速冻包子', cookTime: 12, sauceIndex: 0, ingredients: [{ name: '速冻包子', amount: 4 }], steps: '包子放入蒸屉，水开后蒸12分钟。' },
  // ===== Day 7 =====
  { name: '清蒸鲈鱼', cookTime: 12, sauceIndex: 4, ingredients: [{ name: '鲈鱼', amount: 1 }], steps: '鲈鱼去鳞去内脏洗净，两面划花刀，鱼身下垫姜片葱段，水开后蒸12分钟，淋酱汁。' },
  { name: '蒸豆腐', cookTime: 8, sauceIndex: 6, ingredients: [{ name: '嫩豆腐', amount: 1 }], steps: '豆腐切厚片码入盘中，水开后蒸8分钟，倒掉盘中水，淋酱汁。' },
  { name: '蒸南瓜', cookTime: 15, sauceIndex: 0, ingredients: [{ name: '南瓜', amount: 300 }], steps: '南瓜去皮去瓤切块，放入蒸屉，水开后蒸15分钟至软烂。' },
  // ===== 额外补充 =====
  { name: '清蒸鸡翅', cookTime: 15, sauceIndex: 0, ingredients: [{ name: '鸡翅', amount: 6 }], steps: '鸡翅划两刀，加盐和料酒腌10分钟，铺入蒸盘，水开后蒸15分钟，淋酱汁。' },
  { name: '蒸菠菜', cookTime: 3, sauceIndex: 1, ingredients: [{ name: '菠菜', amount: 1 }], steps: '菠菜洗净去根，铺入盘中，水开后蒸3分钟，淋酱汁。' },
  { name: '蒸鸡蛋羹', cookTime: 10, sauceIndex: 5, ingredients: [{ name: '鸡蛋', amount: 2 }], steps: '鸡蛋打散加1.5倍温水搅匀，撇去浮沫，盖保鲜膜扎孔，水开后小火蒸10分钟，淋酱汁。' },
  { name: '清蒸排骨', cookTime: 25, sauceIndex: 3, ingredients: [{ name: '排骨', amount: 300 }], steps: '排骨洗净，加盐、料酒、姜片腌15分钟，铺入蒸盘，水开后蒸25分钟，淋酱汁。' },
  { name: '蒸香菇酿虾', cookTime: 10, sauceIndex: 2, ingredients: [{ name: '香菇', amount: 6 }, { name: '虾仁', amount: 150 }], steps: '香菇去蒂，虾仁剁泥填入菇盖，摆入盘中，水开后蒸10分钟，淋酱汁。' },
  { name: '蒸韭菜蛋', cookTime: 8, sauceIndex: 0, ingredients: [{ name: '韭菜', amount: 1 }, { name: '鸡蛋', amount: 3 }], steps: '韭菜切碎与蛋液混合，加盐搅匀，倒入蒸碗，水开后蒸8分钟。' },
  { name: '清蒸鸡腿', cookTime: 18, sauceIndex: 6, ingredients: [{ name: '鸡腿', amount: 2 }], steps: '鸡腿划几刀，加盐和料酒腌15分钟，铺入蒸盘，水开后蒸18分钟，淋酱汁。' },
  { name: '蒸鱼丸', cookTime: 8, sauceIndex: 4, ingredients: [{ name: '鱼丸', amount: 12 }], steps: '鱼丸放入蒸盘，水开后蒸8分钟，淋酱汁。' },
  { name: '蒸杏鲍菇片', cookTime: 5, sauceIndex: 1, ingredients: [{ name: '杏鲍菇', amount: 2 }], steps: '杏鲍菇切厚片，码入盘中，水开后蒸5分钟，淋酱汁。' },
  { name: '蒸腐竹', cookTime: 8, sauceIndex: 5, ingredients: [{ name: '腐竹', amount: 100 }], steps: '腐竹提前泡发至软，切段码入盘中，水开后蒸8分钟，淋酱汁。' },
  { name: '蒸西葫芦', cookTime: 5, sauceIndex: 0, ingredients: [{ name: '西葫芦', amount: 1 }], steps: '西葫芦切片码入盘中，水开后蒸5分钟，淋酱汁。' },
  { name: '蒸烧麦', cookTime: 10, sauceIndex: 2, ingredients: [{ name: '烧麦', amount: 8 }], steps: '烧麦放入蒸屉（速冻无需解冻），水开后蒸10分钟。' },
  { name: '蒸芹菜叶', cookTime: 3, sauceIndex: 6, ingredients: [{ name: '芹菜', amount: 1 }], steps: '芹菜嫩叶洗净铺入盘中，水开后蒸3分钟，淋酱汁。' },
  { name: '蒸冬瓜', cookTime: 8, sauceIndex: 0, ingredients: [{ name: '冬瓜', amount: 300 }], steps: '冬瓜去皮去瓤切厚片，码入盘中，水开后蒸8分钟至透明，淋酱汁。' },
  { name: '蒸青椒酿肉', cookTime: 12, sauceIndex: 3, ingredients: [{ name: '青椒', amount: 3 }, { name: '猪瘦肉', amount: 150 }], steps: '青椒去籽，瘦肉剁泥加盐调味填入，摆入盘中，水开后蒸12分钟，淋酱汁。' },
  { name: '蒸蒜苗牛肉', cookTime: 12, sauceIndex: 0, ingredients: [{ name: '蒜苗', amount: 3 }, { name: '牛瘦肉', amount: 150 }], steps: '牛肉切片，蒜苗切段，一起铺入蒸盘，水开后蒸12分钟，淋酱汁。' },
  { name: '蒸鸡蛋豆腐', cookTime: 10, sauceIndex: 5, ingredients: [{ name: '鸡蛋', amount: 2 }, { name: '嫩豆腐', amount: 1 }], steps: '豆腐切小块铺碗底，蛋液加温水搅匀倒入，盖保鲜膜扎孔，水开后蒸10分钟，淋酱汁。' }
]

module.exports = { SAMPLE_SAUCES, SAMPLE_INGREDIENTS, SAMPLE_RECIPES }
