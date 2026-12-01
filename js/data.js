/* ============================================================
   智食 · 知识库数据
   - INGREDIENT_ALIASES : 食材别名词典（语义归一化）
   - COMMON_INGREDIENTS : 常见食材快捷标签
   - TASTE_OPTIONS / GOAL_OPTIONS : 偏好选项
   - RECIPES : 食谱知识库（35 道家常菜）
   ============================================================ */

// 食材别名 -> 标准名
const INGREDIENT_ALIASES = {
  '番茄': '西红柿', '圣女果': '西红柿', 'tomato': '西红柿', '西红柿': '西红柿',
  '鸡胸肉': '鸡肉', '鸡腿肉': '鸡肉', '鸡胸': '鸡肉', 'chicken': '鸡肉', '鸡肉': '鸡肉',
  '马铃薯': '土豆', 'potato': '土豆', '土豆': '土豆',
  '花椰菜': '西兰花', '绿花菜': '西兰花', '西兰花': '西兰花',
  '平菇': '香菇', '冬菇': '香菇', '香菇': '香菇',
  '虾仁': '虾', '大虾': '虾', '虾': '虾',
  '里脊肉': '猪肉', '瘦肉': '猪肉', '排骨': '猪肉', '猪肉': '猪肉',
  '牛腩': '牛肉', '牛里脊': '牛肉', '肥牛': '牛肉', '牛肉': '牛肉',
  '鲈鱼': '鱼肉', '鱼片': '鱼肉', '鱼肉': '鱼肉',
  '鳄梨': '牛油果', '牛油果': '牛油果',
  '甘薯': '红薯', '地瓜': '红薯', '红薯': '红薯',
  '玉米棒': '玉米', '玉米': '玉米',
  '包菜': '白菜', '圆白菜': '白菜', '白菜': '白菜',
  '粉丝': '粉丝', '龙口粉丝': '粉丝',
  '圣女': '西红柿', '小番茄': '西红柿',
  '蛋白': '鸡蛋', '蛋': '鸡蛋', '鸡蛋': '鸡蛋',
  '面': '面条', '挂面': '面条', '面条': '面条',
  '米': '米饭', '大米饭': '米饭', '米饭': '米饭'
};

// 用于归一化：去空格、去量词前缀、别名映射
function normalizeIngredient(raw) {
  if (!raw) return '';
  let s = String(raw).trim().toLowerCase().replace(/\s+/g, '');
  s = s.replace(/^(半个|一个|一根|一把|一些|适量|少许|一斤|半斤|两份?|两个?|三两?\d*)/, '');
  if (INGREDIENT_ALIASES[s]) return INGREDIENT_ALIASES[s];
  // 包含匹配：如"两个鸡蛋" -> 鸡蛋
  for (const key of Object.keys(INGREDIENT_ALIASES)) {
    if (key.length >= 2 && s.includes(key)) return INGREDIENT_ALIASES[key];
  }
  return s;
}

const COMMON_INGREDIENTS = [
  '鸡蛋', '西红柿', '米饭', '面条', '鸡肉', '猪肉', '牛肉', '虾',
  '豆腐', '土豆', '青椒', '胡萝卜', '西兰花', '香菇', '黄瓜', '茄子',
  '白菜', '菠菜', '韭菜', '玉米', '红薯', '南瓜', '豆角', '木耳',
  '大蒜', '葱', '牛奶', '燕麦', '香蕉', '苹果', '酸奶'
];

const TASTE_OPTIONS = [
  { id: 'any', label: '不限', emoji: '🍀' },
  { id: '家常', label: '家常', emoji: '🏠' },
  { id: '咸鲜', label: '咸鲜', emoji: '🧂' },
  { id: '酸辣', label: '酸辣', emoji: '🌶️' },
  { id: '清淡', label: '清淡', emoji: '🍃' },
  { id: '香辣', label: '香辣', emoji: '🔥' },
  { id: '甜口', label: '甜口', emoji: '🍯' }
];

const GOAL_OPTIONS = [
  { id: 'any', label: '均衡饮食', emoji: '⚖️' },
  { id: '减脂', label: '减脂塑形', emoji: '🏃' },
  { id: '增肌', label: '增肌补充', emoji: '💪' },
  { id: '素食', label: '素食友好', emoji: '🌱' },
  { id: '快手', label: '快手简单', emoji: '⚡' }
];

/* 食谱数据结构说明：
   id, name, emoji, cover(渐变背景), ingredients(主料 [{name, amount}]),
   staples(常备调料，不参与匹配), taste[], goals[], time(分钟),
   difficulty(简单/中等/较难), nutrition{kcal, protein, carb, fat}, steps[], tip
*/
const RECIPES = [
  {
    id: 'r01', name: '番茄炒蛋', emoji: '🍅', cover: 'linear-gradient(135deg,#ffe7d1,#ffd0b0)',
    ingredients: [{name:'西红柿',amount:'2个'},{name:'鸡蛋',amount:'3个'}],
    staples: [{name:'葱花',amount:'少许'},{name:'白糖',amount:'1小勺'}],
    taste: ['家常','咸鲜'], goals: ['均衡','快手','素食'], time: 10, difficulty: '简单',
    nutrition: {kcal: 228, protein: 14, carb: 12, fat: 14},
    steps: ['鸡蛋加少许盐打散，热锅凉油炒至凝固盛出。','西红柿切块，下锅炒出沙汁，加少许白糖提鲜。','倒回鸡蛋翻炒均匀，撒葱花出锅。'],
    tip: '想要汤汁浓郁，可在番茄下锅时加一小勺盐，帮助出汁。'
  },
  {
    id: 'r02', name: '酸辣土豆丝', emoji: '🥔', cover: 'linear-gradient(135deg,#fff1d6,#ffe3a8)',
    ingredients: [{name:'土豆',amount:'2个'},{name:'干辣椒',amount:'3个'},{name:'大蒜',amount:'2瓣'}],
    staples: [{name:'白醋',amount:'1勺'},{name:'花椒',amount:'少许'}],
    taste: ['酸辣','香辣'], goals: ['均衡','快手','素食'], time: 15, difficulty: '简单',
    nutrition: {kcal: 186, protein: 4, carb: 32, fat: 5},
    steps: ['土豆切细丝，清水冲洗掉淀粉后沥干。','热油爆香花椒与干辣椒，下蒜片。','倒入土豆丝大火快炒，沿锅边淋白醋，炒至断生即可。'],
    tip: '土豆丝泡水后更脆爽，炒制时间不要超过 3 分钟。'
  },
  {
    id: 'r03', name: '蒜蓉西兰花', emoji: '🥦', cover: 'linear-gradient(135deg,#e2f6e5,#c6ecd0)',
    ingredients: [{name:'西兰花',amount:'1颗'},{name:'大蒜',amount:'4瓣'}],
    staples: [{name:'蚝油',amount:'1勺'}],
    taste: ['清淡','咸鲜'], goals: ['减脂','素食','快手'], time: 10, difficulty: '简单',
    nutrition: {kcal: 118, protein: 7, carb: 12, fat: 5},
    steps: ['西兰花掰小朵，沸水加盐焯 1 分钟捞出。','热油爆香蒜末，倒入西兰花翻炒。','加蚝油和少许盐调味即可。'],
    tip: '焯水时间控制在 1 分钟内，能保持翠绿与脆嫩口感。'
  },
  {
    id: 'r04', name: '宫保鸡丁', emoji: '🍗', cover: 'linear-gradient(135deg,#ffe3d0,#ffc59e)',
    ingredients: [{name:'鸡肉',amount:'300g'},{name:'花生',amount:'50g'},{name:'干辣椒',amount:'4个'},{name:'葱',amount:'1根'}],
    staples: [{name:'豆瓣酱',amount:'1勺'},{name:'醋',amount:'1勺'},{name:'白糖',amount:'1勺'}],
    taste: ['酸辣','香辣','咸鲜'], goals: ['均衡','增肌'], time: 25, difficulty: '中等',
    nutrition: {kcal: 420, protein: 32, carb: 18, fat: 25},
    steps: ['鸡肉切丁，加料酒、生抽、淀粉抓匀腌 15 分钟。','调碗汁：生抽、醋、糖、淀粉、水混合。','热油下鸡丁滑炒至变色，加干辣椒、豆瓣酱炒香。','倒入碗汁收汁，撒花生和葱段翻匀。'],
    tip: '最后放花生才能保持酥脆口感。'
  },
  {
    id: 'r05', name: '麻婆豆腐', emoji: '🌶️', cover: 'linear-gradient(135deg,#ffe0d0,#ffb99f)',
    ingredients: [{name:'豆腐',amount:'1盒'},{name:'猪肉',amount:'100g'},{name:'大蒜',amount:'2瓣'}],
    staples: [{name:'豆瓣酱',amount:'1.5勺'},{name:'花椒粉',amount:'少许'}],
    taste: ['香辣','咸鲜'], goals: ['均衡'], time: 20, difficulty: '中等',
    nutrition: {kcal: 285, protein: 20, carb: 10, fat: 19},
    steps: ['豆腐切块，沸盐水焯 1 分钟去豆腥。','肉末炒散，加豆瓣酱和蒜末炒出红油。','加水煮开，下豆腐轻推，小火烧 3 分钟。','水淀粉勾芡，撒花椒粉与葱花。'],
    tip: '勾芡分两次进行，汤汁才能牢牢裹在豆腐上。'
  },
  {
    id: 'r06', name: '西红柿鸡蛋面', emoji: '🍜', cover: 'linear-gradient(135deg,#ffe9cf,#ffcfae)',
    ingredients: [{name:'西红柿',amount:'2个'},{name:'鸡蛋',amount:'2个'},{name:'面条',amount:'150g'}],
    staples: [{name:'葱花',amount:'少许'}],
    taste: ['家常','清淡','咸鲜'], goals: ['均衡','快手'], time: 15, difficulty: '简单',
    nutrition: {kcal: 385, protein: 16, carb: 58, fat: 10},
    steps: ['番茄切块炒出汁，加水煮开成汤底。','另起锅煎蛋，或直接将蛋液淋入汤中成蛋花。','下面条煮熟，调盐和生抽，撒葱花。'],
    tip: '煮面更筋道的诀窍：面条八分熟关火焖 1 分钟再捞出。'
  },
  {
    id: 'r07', name: '黄金蛋炒饭', emoji: '🍚', cover: 'linear-gradient(135deg,#fff2d8,#ffe1a0)',
    ingredients: [{name:'米饭',amount:'2碗'},{name:'鸡蛋',amount:'2个'},{name:'胡萝卜',amount:'半根'},{name:'玉米',amount:'半根'}],
    staples: [{name:'葱花',amount:'少许'}],
    taste: ['家常','咸鲜'], goals: ['均衡','快手'], time: 15, difficulty: '简单',
    nutrition: {kcal: 445, protein: 14, carb: 68, fat: 14},
    steps: ['隔夜米饭用手抓散，胡萝卜和玉米切粒。','蛋液炒散盛出，下蔬菜粒炒熟。','倒入米饭大火翻炒，加盐和生抽，倒回鸡蛋翻匀。'],
    tip: '隔夜饭水分少，炒出来粒粒分明。'
  },
  {
    id: 'r08', name: '香菇滑鸡', emoji: '🍄', cover: 'linear-gradient(135deg,#f0e5d5,#dcc5a5)',
    ingredients: [{name:'鸡肉',amount:'350g'},{name:'香菇',amount:'8朵'},{name:'姜',amount:'3片'}],
    staples: [{name:'蚝油',amount:'1勺'},{name:'生抽',amount:'1勺'}],
    taste: ['家常','咸鲜','清淡'], goals: ['增肌','均衡'], time: 25, difficulty: '中等',
    nutrition: {kcal: 320, protein: 34, carb: 8, fat: 17},
    steps: ['鸡肉切块，加生抽、蚝油、淀粉腌制 20 分钟。','香菇泡发切片，姜切丝。','热油爆香姜丝，下鸡块煎至两面金黄。','加香菇和少许水，盖盖焖 8 分钟收汁。'],
    tip: '泡香菇的水过滤后加入锅中，鲜味更足。'
  },
  {
    id: 'r09', name: '清蒸鲈鱼', emoji: '🐟', cover: 'linear-gradient(135deg,#e6f3f5,#c8e6ec)',
    ingredients: [{name:'鱼肉',amount:'1条'},{name:'葱',amount:'2根'},{name:'姜',amount:'4片'}],
    staples: [{name:'蒸鱼豉油',amount:'2勺'}],
    taste: ['清淡','咸鲜'], goals: ['减脂','增肌','均衡'], time: 20, difficulty: '中等',
    nutrition: {kcal: 210, protein: 36, carb: 2, fat: 6},
    steps: ['鱼身两侧划刀，铺姜片葱段，水开后上锅蒸 8 分钟。','倒掉盘中腥水，去掉旧葱姜，重新铺新葱丝。','淋蒸鱼豉油，浇一勺热油激香。'],
    tip: '蒸鱼时间按鱼厚度调整，一般每 500g 蒸 8~10 分钟。'
  },
  {
    id: 'r10', name: '干煸豆角', emoji: '🫛', cover: 'linear-gradient(135deg,#e8f3d8,#d0e7ac)',
    ingredients: [{name:'豆角',amount:'300g'},{name:'猪肉',amount:'80g'},{name:'干辣椒',amount:'3个'}],
    staples: [{name:'生抽',amount:'1勺'}],
    taste: ['香辣','咸鲜'], goals: ['均衡'], time: 20, difficulty: '中等',
    nutrition: {kcal: 245, protein: 12, carb: 18, fat: 15},
    steps: ['豆角去筋掰段，油温六成热炸至虎皮状捞出。','肉末炒散，加干辣椒爆香。','倒回豆角，加生抽和盐大火翻炒均匀。'],
    tip: '豆角一定要彻底熟透，避免生的皂苷引起不适。'
  },
  {
    id: 'r11', name: '地三鲜', emoji: '🍆', cover: 'linear-gradient(135deg,#eee3f5,#d7c3ec)',
    ingredients: [{name:'土豆',amount:'1个'},{name:'茄子',amount:'1根'},{name:'青椒',amount:'1个'}],
    staples: [{name:'蚝油',amount:'1勺'},{name:'生抽',amount:'1勺'}],
    taste: ['家常','咸鲜'], goals: ['素食','均衡'], time: 25, difficulty: '中等',
    nutrition: {kcal: 310, protein: 5, carb: 38, fat: 16},
    steps: ['土豆切滚刀块，茄子切块撒盐腌 10 分钟挤水。','分别将土豆和茄子煎/炸至金黄。','爆香蒜末，下青椒和所有材料，加调味料快速翻炒。'],
    tip: '茄子提前杀水能大幅减少吸油量。'
  },
  {
    id: 'r12', name: '凉拌黄瓜', emoji: '🥒', cover: 'linear-gradient(135deg,#e4f5dd,#c4e8b8)',
    ingredients: [{name:'黄瓜',amount:'2根'},{name:'大蒜',amount:'3瓣'}],
    staples: [{name:'醋',amount:'2勺'},{name:'香油',amount:'几滴'}],
    taste: ['酸辣','清淡'], goals: ['减脂','素食','快手'], time: 8, difficulty: '简单',
    nutrition: {kcal: 72, protein: 2, carb: 8, fat: 4},
    steps: ['黄瓜拍裂后切段，加盐腌 5 分钟倒掉水分。','蒜末、醋、生抽、香油调成汁。','将料汁淋在黄瓜上拌匀，冷藏后更佳。'],
    tip: '拍黄瓜比切的更入味，断面粗糙挂汁能力强。'
  },
  {
    id: 'r13', name: '韭菜炒蛋', emoji: '🥚', cover: 'linear-gradient(135deg,#eaf3dd,#d2e8b6)',
    ingredients: [{name:'韭菜',amount:'1把'},{name:'鸡蛋',amount:'3个'}],
    staples: [{name:'盐',amount:'适量'}],
    taste: ['家常','咸鲜','清淡'], goals: ['素食','快手','均衡'], time: 10, difficulty: '简单',
    nutrition: {kcal: 205, protein: 14, carb: 7, fat: 14},
    steps: ['韭菜洗净切段，鸡蛋打散。','蛋液炒至凝固盛出。','下韭菜大火快炒 30 秒，倒回鸡蛋，加盐翻匀。'],
    tip: '韭菜下锅后不要久炒，断生即可保持鲜香。'
  },
  {
    id: 'r14', name: '虾仁滑蛋', emoji: '🍤', cover: 'linear-gradient(135deg,#ffe9df,#ffd0bb)',
    ingredients: [{name:'虾',amount:'200g'},{name:'鸡蛋',amount:'3个'},{name:'葱',amount:'1根'}],
    staples: [{name:'牛奶',amount:'1勺'}],
    taste: ['清淡','家常','咸鲜'], goals: ['增肌','减脂','快手'], time: 12, difficulty: '简单',
    nutrition: {kcal: 265, protein: 30, carb: 5, fat: 13},
    steps: ['虾仁去虾线，加料酒和盐腌制。','蛋液加一勺牛奶和盐搅匀。','虾仁滑炒变色后倒入蛋液，小火推炒至半凝固出锅。'],
    tip: '加牛奶能让蛋液更嫩滑，小火慢推是关键。'
  },
  {
    id: 'r15', name: '香煎鸡胸肉', emoji: '💪', cover: 'linear-gradient(135deg,#f2ecdc,#e3d5b5)',
    ingredients: [{name:'鸡肉',amount:'250g'},{name:'西兰花',amount:'150g'},{name:'大蒜',amount:'2瓣'}],
    staples: [{name:'黑胡椒',amount:'适量'}],
    taste: ['清淡','咸鲜'], goals: ['减脂','增肌'], time: 20, difficulty: '简单',
    nutrition: {kcal: 295, protein: 42, carb: 8, fat: 11},
    steps: ['鸡胸肉片成厚片，用盐、黑胡椒、蒜末腌 15 分钟。','平底锅少油，中火每面煎 3~4 分钟。','西兰花焯熟摆盘，切片装盘。'],
    tip: '煎好后静置 3 分钟再切，肉汁不会流失。'
  },
  {
    id: 'r16', name: '菠菜蛋花汤', emoji: '🥣', cover: 'linear-gradient(135deg,#e6f2df,#cbe5bf)',
    ingredients: [{name:'菠菜',amount:'200g'},{name:'鸡蛋',amount:'2个'}],
    staples: [{name:'香油',amount:'几滴'}],
    taste: ['清淡','咸鲜'], goals: ['减脂','素食','快手'], time: 10, difficulty: '简单',
    nutrition: {kcal: 125, protein: 11, carb: 6, fat: 7},
    steps: ['菠菜洗净焯水去草酸。','水开后淋入蛋液形成蛋花。','下菠菜，加盐调味，滴香油出锅。'],
    tip: '菠菜焯水 30 秒即可，可去除大部分草酸。'
  },
  {
    id: 'r17', name: '冬瓜排骨汤', emoji: '🍲', cover: 'linear-gradient(135deg,#eaf2e8,#d0e3cb)',
    ingredients: [{name:'猪肉',amount:'400g'},{name:'冬瓜',amount:'400g'},{name:'姜',amount:'3片'}],
    staples: [{name:'料酒',amount:'1勺'}],
    taste: ['清淡','咸鲜'], goals: ['均衡','减脂'], time: 50, difficulty: '简单',
    nutrition: {kcal: 260, protein: 24, carb: 8, fat: 15},
    steps: ['排骨冷水下锅焯水，撇去浮沫捞出。','排骨加姜片料酒炖 30 分钟。','下冬瓜块再煮 10 分钟，加盐调味。'],
    tip: '冷水焯水能更好逼出血水，汤色清澈。'
  },
  {
    id: 'r18', name: '玉米排骨汤', emoji: '🌽', cover: 'linear-gradient(135deg,#fff2cf,#ffe19a)',
    ingredients: [{name:'猪肉',amount:'400g'},{name:'玉米',amount:'2根'},{name:'胡萝卜',amount:'1根'}],
    staples: [{name:'姜',amount:'3片'}],
    taste: ['清淡','家常'], goals: ['均衡','增肌'], time: 50, difficulty: '简单',
    nutrition: {kcal: 340, protein: 26, carb: 32, fat: 14},
    steps: ['排骨焯水洗净。','玉米切段、胡萝卜切块。','所有材料加姜片和水，大火烧开转小火炖 40 分钟，加盐即可。'],
    tip: '玉米的天然甜味会让汤底更鲜甜，无需加味精。'
  },
  {
    id: 'r19', name: '南瓜小米粥', emoji: '🎃', cover: 'linear-gradient(135deg,#ffeace,#ffd397)',
    ingredients: [{name:'南瓜',amount:'300g'},{name:'米饭',amount:'1碗'}],
    staples: [{name:'清水',amount:'适量'}],
    taste: ['甜口','清淡'], goals: ['素食','均衡','减脂'], time: 30, difficulty: '简单',
    nutrition: {kcal: 195, protein: 4, carb: 42, fat: 2},
    steps: ['南瓜去皮切小块。','锅中加水烧开，下米饭和南瓜。','小火熬 20 分钟至南瓜软烂、粥体浓稠。'],
    tip: '南瓜本身有甜味，无需额外加糖。'
  },
  {
    id: 'r20', name: '蒜蓉粉丝虾', emoji: '🦐', cover: 'linear-gradient(135deg,#ffe6dc,#ffc8b3)',
    ingredients: [{name:'虾',amount:'300g'},{name:'粉丝',amount:'1把'},{name:'大蒜',amount:'6瓣'}],
    staples: [{name:'蒸鱼豉油',amount:'2勺'}],
    taste: ['咸鲜','家常'], goals: ['增肌','均衡'], time: 20, difficulty: '中等',
    nutrition: {kcal: 330, protein: 32, carb: 35, fat: 8},
    steps: ['粉丝泡软铺盘底，虾开背去虾线摆上。','蒜末炒香铺在虾上。','水开蒸 6 分钟，淋蒸鱼豉油，热油激香。'],
    tip: '虾开背不仅入味，蒸好后造型也更好看。'
  },
  {
    id: 'r21', name: '京酱肉丝', emoji: '🥬', cover: 'linear-gradient(135deg,#f8e3d4,#e8c4a8)',
    ingredients: [{name:'猪肉',amount:'250g'},{name:'葱',amount:'2根'},{name:'豆腐',amount:'150g'}],
    staples: [{name:'甜面酱',amount:'2勺'},{name:'白糖',amount:'1勺'}],
    taste: ['咸鲜','甜口','家常'], goals: ['均衡','增肌'], time: 25, difficulty: '中等',
    nutrition: {kcal: 355, protein: 26, carb: 20, fat: 19},
    steps: ['猪肉切丝，加料酒、淀粉腌制。','甜面酱加糖和水调匀，炒至浓稠。','下肉丝翻炒裹匀酱汁，配葱丝和豆皮食用。'],
    tip: '甜面酱一定要小火慢炒，火大容易发苦。'
  },
  {
    id: 'r22', name: '木耳炒山药', emoji: '🥔', cover: 'linear-gradient(135deg,#f2ebdc,#ddd0b0)',
    ingredients: [{name:'木耳',amount:'150g'},{name:'胡萝卜',amount:'半根'},{name:'大蒜',amount:'2瓣'}],
    staples: [{name:'蚝油',amount:'1勺'}],
    taste: ['清淡','咸鲜'], goals: ['素食','减脂','均衡'], time: 15, difficulty: '简单',
    nutrition: {kcal: 142, protein: 4, carb: 24, fat: 4},
    steps: ['木耳泡发洗净，山药切片泡水防氧化。','蒜片爆香，下木耳和胡萝卜翻炒。','加山药片大火快炒，蚝油调味。'],
    tip: '山药切片后泡盐水可防止变黑。'
  },
  {
    id: 'r23', name: '燕麦牛奶碗', emoji: '🥛', cover: 'linear-gradient(135deg,#f5ede0,#e6d5b8)',
    ingredients: [{name:'燕麦',amount:'60g'},{name:'牛奶',amount:'250ml'},{name:'香蕉',amount:'1根'}],
    staples: [],
    taste: ['甜口','清淡'], goals: ['减脂','增肌','快手'], time: 8, difficulty: '简单',
    nutrition: {kcal: 315, protein: 12, carb: 52, fat: 7},
    steps: ['燕麦加牛奶，微波炉加热 2 分钟或小火煮 5 分钟。','香蕉切片铺在燕麦上。','按口味撒坚果或蜂蜜。'],
    tip: '前一晚冷藏浸泡燕麦，第二天就是隔夜燕麦杯。'
  },
  {
    id: 'r24', name: '酸奶水果杯', emoji: '🍨', cover: 'linear-gradient(135deg,#fdeaf0,#f5d0dd)',
    ingredients: [{name:'酸奶',amount:'200g'},{name:'香蕉',amount:'1根'},{name:'苹果',amount:'1个'}],
    staples: [],
    taste: ['甜口','清淡'], goals: ['减脂','素食','快手'], time: 5, difficulty: '简单',
    nutrition: {kcal: 205, protein: 8, carb: 38, fat: 3},
    steps: ['水果洗净切成小丁。','杯中铺一层酸奶，一层水果。','重复叠加，顶部可撒燕麦或坚果。'],
    tip: '用希腊酸奶蛋白质更高，饱腹感更强。'
  },
  {
    id: 'r25', name: '番茄牛腩', emoji: '🥘', cover: 'linear-gradient(135deg,#ffe2d0,#ffbfa0)',
    ingredients: [{name:'牛肉',amount:'500g'},{name:'西红柿',amount:'3个'},{name:'洋葱',amount:'1个'},{name:'胡萝卜',amount:'1根'}],
    staples: [{name:'姜',amount:'4片'},{name:'番茄酱',amount:'1勺'}],
    taste: ['家常','咸鲜','酸辣'], goals: ['增肌','均衡'], time: 70, difficulty: '较难',
    nutrition: {kcal: 485, protein: 42, carb: 18, fat: 27},
    steps: ['牛腩切块冷水焯水。','番茄去皮切块炒出汁，加番茄酱。','下牛腩翻炒，加开水没过食材，小火炖 50 分钟。','加胡萝卜和洋葱再炖 15 分钟，收汁调味。'],
    tip: '西红柿划十字烫水后轻松去皮，口感更好。'
  },
  {
    id: 'r26', name: '家常豆腐', emoji: '🍲', cover: 'linear-gradient(135deg,#f7ecd8,#e6d0a8)',
    ingredients: [{name:'豆腐',amount:'1盒'},{name:'青椒',amount:'1个'},{name:'胡萝卜',amount:'半根'}],
    staples: [{name:'豆瓣酱',amount:'1勺'},{name:'蚝油',amount:'1勺'}],
    taste: ['家常','咸鲜'], goals: ['素食','均衡'], time: 20, difficulty: '中等',
    nutrition: {kcal: 235, protein: 16, carb: 14, fat: 13},
    steps: ['豆腐切三角片，煎至两面金黄。','青椒胡萝卜切片。','爆香豆瓣酱，下蔬菜和豆腐，加蚝油焖 3 分钟。'],
    tip: '煎豆腐时不要频繁翻动，一面定型再翻面。'
  },
  {
    id: 'r27', name: '葱油拌面', emoji: '🍝', cover: 'linear-gradient(135deg,#f6eed9,#e3d3aa)',
    ingredients: [{name:'面条',amount:'150g'},{name:'葱',amount:'4根'}],
    staples: [{name:'生抽',amount:'2勺'},{name:'白糖',amount:'1勺'}],
    taste: ['咸鲜','家常'], goals: ['素食','快手'], time: 12, difficulty: '简单',
    nutrition: {kcal: 375, protein: 10, carb: 62, fat: 10},
    steps: ['葱切段，冷油下锅小火炸至焦黄。','捞出葱段，锅中葱油加生抽和糖煮开。','面条煮熟过凉水，拌入葱油酱汁。'],
    tip: '葱要小火慢炸，火大容易发黑发苦。'
  },
  {
    id: 'r28', name: '青椒肉丝', emoji: '🫑', cover: 'linear-gradient(135deg,#e9f1dc,#cfe3b2)',
    ingredients: [{name:'猪肉',amount:'200g'},{name:'青椒',amount:'2个'},{name:'胡萝卜',amount:'半根'}],
    staples: [{name:'生抽',amount:'1勺'},{name:'淀粉',amount:'1勺'}],
    taste: ['家常','咸鲜'], goals: ['均衡','增肌','快手'], time: 18, difficulty: '简单',
    nutrition: {kcal: 290, protein: 24, carb: 12, fat: 17},
    steps: ['猪肉切丝，加生抽淀粉腌制 10 分钟。','青椒胡萝卜切丝。','热油滑炒肉丝变色盛出，下蔬菜炒断生，倒回肉丝调味。'],
    tip: '肉丝腌制时加一点油，下锅更滑嫩不粘连。'
  },
  {
    id: 'r29', name: '香菇青菜', emoji: '🥬', cover: 'linear-gradient(135deg,#e6f2e0,#c8e2bc)',
    ingredients: [{name:'白菜',amount:'300g'},{name:'香菇',amount:'6朵'},{name:'大蒜',amount:'2瓣'}],
    staples: [{name:'蚝油',amount:'1勺'}],
    taste: ['清淡','咸鲜'], goals: ['素食','减脂','快手'], time: 12, difficulty: '简单',
    nutrition: {kcal: 108, protein: 5, carb: 14, fat: 4},
    steps: ['青菜洗净切段，香菇切片。','蒜片爆香，先下香菇炒软。','下青菜大火快炒，蚝油调味即可。'],
    tip: '先炒香菇能释放鲜味，再下青菜不易出水。'
  },
  {
    id: 'r30', name: '金针菇肥牛', emoji: '🥩', cover: 'linear-gradient(135deg,#ffe4d9,#ffc4ad)',
    ingredients: [{name:'牛肉',amount:'250g'},{name:'金针菇',amount:'200g'},{name:'洋葱',amount:'半个'}],
    staples: [{name:'生抽',amount:'1勺'},{name:'蚝油',amount:'1勺'}],
    taste: ['咸鲜','家常'], goals: ['增肌','快手'], time: 15, difficulty: '简单',
    nutrition: {kcal: 345, protein: 32, carb: 10, fat: 20},
    steps: ['金针菇去根洗净，洋葱切丝。','热油炒洋葱至软，下肥牛片翻炒变色。','加金针菇和调味料，翻炒 2 分钟出锅。'],
    tip: '肥牛片无需久炒，变色即熟，保持嫩滑。'
  },
  {
    id: 'r31', name: '红薯蒸饭', emoji: '🍠', cover: 'linear-gradient(135deg,#ffead5,#ffd0a5)',
    ingredients: [{name:'红薯',amount:'2个'},{name:'米饭',amount:'1碗'}],
    staples: [],
    taste: ['甜口','清淡'], goals: ['素食','减脂','均衡'], time: 30, difficulty: '简单',
    nutrition: {kcal: 265, protein: 5, carb: 58, fat: 2},
    steps: ['红薯去皮切小块。','米饭淘好后铺上红薯块。','按正常煮饭程序蒸熟，拌匀即可。'],
    tip: '红薯切小块更容易熟透，也可加少量糯米提升口感。'
  },
  {
    id: 'r32', name: '三文鱼牛油果沙拉', emoji: '🥗', cover: 'linear-gradient(135deg,#e7f2dc,#cfe6bd)',
    ingredients: [{name:'三文鱼',amount:'200g'},{name:'牛油果',amount:'1个'},{name:'西红柿',amount:'1个'},{name:'生菜',amount:'100g'}],
    staples: [{name:'柠檬汁',amount:'1勺'}],
    taste: ['清淡','酸辣'], goals: ['减脂','增肌'], time: 15, difficulty: '简单',
    nutrition: {kcal: 390, protein: 28, carb: 14, fat: 26},
    steps: ['三文鱼切丁，用柠檬汁和黑胡椒腌 10 分钟。','牛油果西红柿切块，生菜撕片。','所有材料混合，淋橄榄油和柠檬汁。'],
    tip: '三文鱼可煎至表面焦香再拌，口感更丰富。'
  },
  {
    id: 'r33', name: '皮蛋豆腐', emoji: '🥚', cover: 'linear-gradient(135deg,#f3ebdd,#ddd0b6)',
    ingredients: [{name:'豆腐',amount:'1盒'},{name:'皮蛋',amount:'2个'},{name:'葱',amount:'1根'}],
    staples: [{name:'生抽',amount:'2勺'},{name:'香油',amount:'几滴'}],
    taste: ['清淡','咸鲜'], goals: ['素食','快手'], time: 8, difficulty: '简单',
    nutrition: {kcal: 185, protein: 13, carb: 6, fat: 12},
    steps: ['豆腐倒扣切块摆盘。','皮蛋切瓣铺在豆腐上。','淋生抽香油，撒葱花。'],
    tip: '内酯豆腐口感最嫩滑，冷藏后食用更佳。'
  },
  {
    id: 'r34', name: '胡萝卜炒鸡蛋', emoji: '🥕', cover: 'linear-gradient(135deg,#ffedd8,#ffd4a3)',
    ingredients: [{name:'胡萝卜',amount:'2根'},{name:'鸡蛋',amount:'3个'}],
    staples: [{name:'葱花',amount:'少许'}],
    taste: ['家常','清淡','甜口'], goals: ['素食','快手','均衡'], time: 12, difficulty: '简单',
    nutrition: {kcal: 215, protein: 13, carb: 14, fat: 13},
    steps: ['胡萝卜切细丝，鸡蛋打散。','蛋液炒散盛出。','胡萝卜丝炒软，倒回鸡蛋，加盐调味。'],
    tip: '胡萝卜用油炒更利于胡萝卜素吸收。'
  },
  {
    id: 'r35', name: '白菜炖豆腐', emoji: '🥬', cover: 'linear-gradient(135deg,#edf2e3,#d8e6c3)',
    ingredients: [{name:'白菜',amount:'300g'},{name:'豆腐',amount:'1盒'},{name:'香菇',amount:'4朵'}],
    staples: [{name:'蚝油',amount:'1勺'}],
    taste: ['清淡','家常','咸鲜'], goals: ['素食','减脂','均衡'], time: 20, difficulty: '简单',
    nutrition: {kcal: 168, protein: 12, carb: 14, fat: 8},
    steps: ['白菜切段，豆腐切块，香菇切片。','香菇爆香，下白菜炒软。','加水和豆腐，炖 8 分钟，蚝油调味。'],
    tip: '白菜帮和叶分开下锅，帮先炒叶后放，口感层次更好。'
  }
];

// 食材营养参考表（每 100g 可食部），用于创意食谱的营养估算
const NUTRITION_DB = {
  '鸡蛋': {kcal:144, protein:13, carb:1, fat:9}, '西红柿': {kcal:18, protein:1, carb:4, fat:0},
  '米饭': {kcal:116, protein:3, carb:26, fat:0}, '面条': {kcal:138, protein:5, carb:28, fat:1},
  '鸡肉': {kcal:133, protein:24, carb:0, fat:4}, '猪肉': {kcal:210, protein:20, carb:0, fat:14},
  '牛肉': {kcal:180, protein:26, carb:0, fat:8}, '虾': {kcal:99, protein:24, carb:0, fat:1},
  '豆腐': {kcal:81, protein:8, carb:2, fat:5}, '土豆': {kcal:81, protein:2, carb:18, fat:0},
  '青椒': {kcal:22, protein:1, carb:5, fat:0}, '胡萝卜': {kcal:39, protein:1, carb:9, fat:0},
  '西兰花': {kcal:34, protein:3, carb:7, fat:0}, '香菇': {kcal:26, protein:2, carb:5, fat:0},
  '黄瓜': {kcal:16, protein:1, carb:3, fat:0}, '茄子': {kcal:21, protein:1, carb:5, fat:0},
  '白菜': {kcal:17, protein:1, carb:3, fat:0}, '菠菜': {kcal:24, protein:3, carb:4, fat:0},
  '韭菜': {kcal:26, protein:2, carb:5, fat:0}, '玉米': {kcal:112, protein:4, carb:22, fat:1},
  '红薯': {kcal:86, protein:2, carb:20, fat:0}, '南瓜': {kcal:23, protein:1, carb:5, fat:0},
  '豆角': {kcal:31, protein:2, carb:6, fat:0}, '木耳': {kcal:27, protein:1, carb:6, fat:0},
  '牛奶': {kcal:54, protein:3, carb:5, fat:3}, '燕麦': {kcal:389, protein:17, carb:66, fat:7},
  '香蕉': {kcal:89, protein:1, carb:23, fat:0}, '苹果': {kcal:52, protein:0, carb:14, fat:0},
  '酸奶': {kcal:72, protein:3, carb:10, fat:2}
};
