/* ============================================================
   智食 · 知识库数据
   - INGREDIENT_ALIASES : 食材别名词典（语义归一化）
   - COMMON_INGREDIENTS : 常见食材快捷标签
   - TASTE_OPTIONS / GOAL_OPTIONS : 偏好选项
   - RECIPES : 食谱知识库（300 道家常菜）
   ============================================================ */

// 食材别名 -> 标准名
const INGREDIENT_ALIASES = {
  '番茄': '西红柿', '圣女果': '西红柿', 'tomato': '西红柿', '西红柿': '西红柿',
  '鸡胸肉': '鸡肉', '鸡腿肉': '鸡肉', '鸡胸': '鸡肉', 'chicken': '鸡肉', '鸡肉': '鸡肉',
  '马铃薯': '土豆', 'potato': '土豆', '土豆': '土豆',
  '绿花菜': '西兰花', '西兰花': '西兰花',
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
  '米': '米饭', '大米饭': '米饭', '米饭': '米饭',
  '圆葱': '洋葱', '葱头': '洋葱', '洋葱': '洋葱',
  '生姜': '姜', '老姜': '姜', '姜': '姜',
  '蒜': '大蒜', '大蒜': '大蒜',
  // 注意：花椰菜（菜花）与西兰花是两种不同蔬菜，不可合并为同一标准名
  '菜花': '菜花', '花菜': '菜花', '花椰菜': '菜花',
  '绿豆芽': '豆芽', '黄豆芽': '豆芽', '豆芽': '豆芽',
  '金针': '金针菇', '金针菇': '金针菇',
  '淮山': '山药', '淮山药': '山药', '山药': '山药',
  '藕': '莲藕', '莲藕': '莲藕',
  '凉瓜': '苦瓜', '苦瓜': '苦瓜',
  '水瓜': '丝瓜', '丝瓜': '丝瓜',
  '香芹': '芹菜', '芹菜': '芹菜',
  '油白菜': '生菜', '生菜': '生菜',
  '白萝卜': '白萝卜', '青萝卜': '白萝卜', '萝卜': '白萝卜',
  '红辣椒': '干辣椒', '辣椒干': '干辣椒', '干辣椒': '干辣椒',
  '落花生': '花生', '花生米': '花生', '花生': '花生',
  '鲑鱼': '三文鱼', '三文鱼': '三文鱼',
  '刀鱼': '带鱼', '带鱼': '带鱼',
  '鲜鱿': '鱿鱼', '鱿鱼': '鱿鱼',
  '花蛤': '蛤蜊', '蛤蜊': '蛤蜊',
  '羊排': '羊肉', '羊肉': '羊肉',
  '鸡翅膀': '鸡翅', '鸡翅': '鸡翅',
  '小麦粉': '面粉', '面粉': '面粉',
  '馍': '馒头', '馒头': '馒头',
  '粟米': '小米', '小米': '小米',
  '吐司': '全麦面包', '全麦面包': '全麦面包',
  '橙': '橙子', '甜橙': '橙子', '橙子': '橙子',
  '雪梨': '梨', '鸭梨': '梨', '梨': '梨',
  '士多啤梨': '草莓', '草莓': '草莓',
  '提子': '葡萄', '葡萄': '葡萄',
  '奇异果': '猕猴桃', '猕猴桃': '猕猴桃',
  '菠萝': '菠萝', '凤梨': '菠萝',
  '豆浆': '豆浆', '腐竹': '腐竹',
  '昆布': '海带', '海带': '海带',
  '紫菜': '紫菜', '银耳': '银耳', '杏鲍菇': '杏鲍菇',
  '松花蛋': '皮蛋', '变蛋': '皮蛋', '皮蛋': '皮蛋',
  '火腿': '火腿', '香菜': '香菜', '芫荽': '香菜',
  '芝麻': '芝麻', '红枣': '红枣', '蜂蜜': '蜂蜜', '秋葵': '秋葵',
  '芦笋': '芦笋', '莴笋': '莴笋', '豌豆': '豌豆', '芋头': '芋头',
  '米线': '米线', '米粉': '米粉', '河粉': '河粉', '年糕': '年糕',
  '米粉丝': '米粉', '乾米粉': '米粉', '沙河粉': '河粉', '粉皮': '河粉'
};

// 用于归一化：去空格、去量词前缀、别名映射
// 量词表必须整体匹配，避免把「三文鱼」误切成「文鱼」这类食材首字被吞的问题
const AMOUNT_PREFIXES = [
  '半个', '一个', '一根', '一把', '一碗', '一勺', '一袋', '一盒', '一杯', '一块',
  '一些', '适量', '少许', '一斤', '半斤', '两份', '两个', '两斤',
  '三两', '二两', '四两', '五两', '六两', '七两', '八两', '九两', '十两'
];
const AMOUNT_PREFIX_RE = new RegExp('^(?:' + AMOUNT_PREFIXES.join('|') + ')');

function normalizeIngredient(raw) {
  if (!raw) return '';
  let s = String(raw).trim().toLowerCase().replace(/\s+/g, '');
  // 阿拉伯数字 + 量词，如 "2个鸡蛋" / "300g鸡肉"
  s = s.replace(/^\d+(?:\.\d+)?(?:个|根|把|碗|勺|袋|盒|杯|块|斤|两|克|g|ml|毫升)?/, '');
  s = s.replace(AMOUNT_PREFIX_RE, '');
  if (!s) return '';
  if (INGREDIENT_ALIASES[s]) return INGREDIENT_ALIASES[s];
  // 包含匹配：如"两个鸡蛋" -> 鸡蛋；优先匹配更长的别名，避免短词误伤
  const keys = Object.keys(INGREDIENT_ALIASES).filter(k => k.length >= 2).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    if (s.includes(key)) return INGREDIENT_ALIASES[key];
  }
  return s;
}

// 食材替代词典：[替代食材, 一句话说明]
// 只收录食材库内已有的条目，保证「可换」的食材用户能直接勾选
const INGREDIENT_SUBSTITUTES = {
  // 肉蛋水产
  '猪肉': [['鸡肉', '更低脂'], ['牛肉', '风味更浓']],
  '牛肉': [['羊肉', '口感接近'], ['猪肉', '更易买到']],
  '羊肉': [['牛肉', '腥膻更轻'], ['猪肉', '更家常']],
  '鸡肉': [['鸡翅', '带骨更香'], ['猪肉', '油脂更足']],
  '鸡翅': [['鸡肉', '去骨更省事']],
  '鱼肉': [['三文鱼', '脂肪更高'], ['带鱼', '海鱼风味']],
  '三文鱼': [['鱼肉', '更清淡'], ['带鱼', '成本更低']],
  '带鱼': [['鱼肉', '刺更少'], ['三文鱼', '可直接煎']],
  '虾': [['鱿鱼', '口感弹牙'], ['蛤蜊', '鲜味更足']],
  '鱿鱼': [['虾', '更易熟'], ['蛤蜊', '更适合煮汤']],
  '蛤蜊': [['虾', '可直接炒'], ['鱿鱼', '无需吐沙']],
  '火腿': [['猪肉', '需自行调味'], ['鸡肉', '更低脂']],
  '皮蛋': [['鸡蛋', '可做替代凉菜']],
  '鸡蛋': [['豆腐', '素食替代'], ['皮蛋', '风味更浓']],
  // 豆奶坚果
  '豆腐': [['腐竹', '豆香更浓'], ['鸡蛋', '补充蛋白']],
  '腐竹': [['豆腐', '更易入味']],
  '豆浆': [['牛奶', '奶香更足'], ['酸奶', '质地更稠']],
  '牛奶': [['豆浆', '乳糖不耐可用'], ['酸奶', '需减糖']],
  '酸奶': [['牛奶', '更稀']],
  '花生': [['核桃', '口感更脆'], ['芝麻', '更易碾碎']],
  '核桃': [['花生', '更易买到'], ['芝麻', '用量更省']],
  '芝麻': [['花生', '香气不同'], ['核桃', '适合烘焙']],
  '红枣': [['葡萄', '提供自然甜味']],
  // 主食谷物
  '米饭': [['米粉', '换口感'], ['面条', '更易消化']],
  '面条': [['米粉', '无麸质'], ['米线', '更细滑']],
  '馒头': [['全麦面包', '更低油'], ['米饭', '配菜更百搭']],
  '面粉': [['米粉', '需调整水量']],
  '小米': [['燕麦', '更易煮稠'], ['米饭', '口感更软']],
  '燕麦': [['小米', '更适合煮粥'], ['全麦面包', '免煮']],
  '玉米': [['土豆', '同样顶饱'], ['红薯', '甜度更高']],
  '红薯': [['南瓜', '更软糯'], ['土豆', '更百搭']],
  '南瓜': [['红薯', '甜味接近'], ['土豆', '更易成型']],
  '土豆': [['山药', '口感更粉'], ['红薯', '带天然甜味']],
  '粉丝': [['米粉', '更耐煮'], ['米线', '口感更滑']],
  '米粉': [['米线', '更细'], ['河粉', '更宽']],
  '米线': [['米粉', '更筋道'], ['河粉', '更软滑']],
  '河粉': [['米粉', '更易买'], ['年糕', '更适合炒']],
  '年糕': [['河粉', '更易熟'], ['米粉', '口感更弹']],
  '全麦面包': [['馒头', '更中式'], ['燕麦', '可做粥']],
  // 蔬菜菌菇
  '西红柿': [['柠檬', '可提供酸味']],
  '青椒': [['干辣椒', '只取辣味'], ['洋葱', '甜味更足']],
  '胡萝卜': [['南瓜', '色泽接近']],
  '西兰花': [['菜花', '同科替代']],
  '菜花': [['西兰花', '颜色更深']],
  '香菇': [['杏鲍菇', '口感更厚'], ['金针菇', '更易熟']],
  '杏鲍菇': [['香菇', '香气更浓'], ['金针菇', '更易入味']],
  '金针菇': [['香菇', '鲜味更足'], ['杏鲍菇', '更有嚼劲']],
  '木耳': [['银耳', '口感更软']],
  '银耳': [['木耳', '更脆']],
  '黄瓜': [['丝瓜', '更适合炒'], ['冬瓜', '更适合煮汤']],
  '白菜': [['生菜', '更嫩'], ['菠菜', '更易熟']],
  '菠菜': [['生菜', '草酸更低'], ['白菜', '更耐煮']],
  '生菜': [['白菜', '更适合炒'], ['菠菜', '需焯水']],
  '韭菜': [['葱', '仅取辛香']],
  '芹菜': [['莴笋', '口感更脆']],
  '洋葱': [['葱', '辛香接近']],
  '冬瓜': [['丝瓜', '更清甜'], ['黄瓜', '更适合凉拌']],
  '苦瓜': [['丝瓜', '苦味更轻'], ['冬瓜', '更清淡']],
  '丝瓜': [['冬瓜', '更耐煮'], ['黄瓜', '可凉拌']],
  '白萝卜': [['冬瓜', '更易入味']],
  '山药': [['土豆', '更易买'], ['莲藕', '口感更脆']],
  '莲藕': [['山药', '更软糯'], ['土豆', '更适合炖']],
  '芋头': [['土豆', '更易熟'], ['山药', '口感接近']],
  '豆角': [['豌豆', '更易熟'], ['豆芽', '更快手']],
  '豆芽': [['豆角', '更有嚼劲'], ['豌豆', '更清甜']],
  '豌豆': [['豆角', '更耐炒'], ['豆芽', '更清爽']],
  '秋葵': [['豆角', '口感接近']],
  '芦笋': [['莴笋', '更易买'], ['豆角', '更家常']],
  '莴笋': [['芦笋', '更清香'], ['芹菜', '更脆']],
  '海带': [['紫菜', '更适合煮汤']],
  '紫菜': [['海带', '更有嚼劲']],
  // 调味配菜
  '大蒜': [['姜', '去腥为主'], ['葱', '辛香更柔和']],
  '葱': [['洋葱', '甜辛味'], ['大蒜', '香气更冲']],
  '姜': [['大蒜', '去腥略弱'], ['葱', '更适合凉拌']],
  '干辣椒': [['青椒', '辣度更低']],
  '香菜': [['葱', '气味更温和']],
  '蜂蜜': [['红枣', '需自行调甜']]
};

/**
 * 查询某食材的可替代项
 * @param {string} name 食材名（支持别名与量词）
 * @returns {Array<{name:string, note:string}>}
 */
function getSubstitutes(name) {
  const key = normalizeIngredient(name);
  const list = INGREDIENT_SUBSTITUTES[key];
  if (!list) return [];
  return list.map(pair => ({ name: pair[0], note: pair[1] || '' }));
}

// 常见食材按用途分类存放；COMMON_INGREDIENTS 由分类展开，保持原有 88 种不变
const INGREDIENT_CATEGORIES = [
  {
    name: '主食谷物', icon: '🍚',
    items: ['米饭', '面条', '馒头', '面粉', '小米', '燕麦', '玉米', '红薯', '南瓜', '土豆', '粉丝', '全麦面包', '米粉', '米线', '河粉', '年糕']
  },
  {
    name: '肉蛋水产', icon: '🥩',
    items: ['鸡蛋', '鸡肉', '鸡翅', '猪肉', '牛肉', '羊肉', '鱼肉', '三文鱼', '带鱼', '虾', '鱿鱼', '蛤蜊', '火腿', '皮蛋']
  },
  {
    name: '豆奶坚果', icon: '🥛',
    items: ['豆腐', '腐竹', '豆浆', '牛奶', '酸奶', '花生', '核桃', '芝麻', '红枣']
  },
  {
    name: '蔬菜菌菇', icon: '🥬',
    items: ['西红柿', '青椒', '胡萝卜', '西兰花', '菜花', '香菇', '杏鲍菇', '金针菇', '木耳', '银耳', '黄瓜', '茄子',
      '白菜', '菠菜', '韭菜', '生菜', '芹菜', '洋葱', '冬瓜', '苦瓜', '丝瓜', '白萝卜', '山药', '莲藕', '芋头',
      '豆角', '豆芽', '豌豆', '秋葵', '芦笋', '莴笋', '海带', '紫菜']
  },
  {
    name: '水果', icon: '🍓',
    items: ['香蕉', '苹果', '梨', '橙子', '葡萄', '草莓', '西瓜', '柠檬', '猕猴桃', '菠萝', '牛油果']
  },
  {
    name: '调味配菜', icon: '🧄',
    items: ['大蒜', '葱', '姜', '干辣椒', '香菜', '蜂蜜']
  }
];

const COMMON_INGREDIENTS = INGREDIENT_CATEGORIES.flatMap(cat => cat.items);

const TASTE_OPTIONS = [
  { id: 'any', label: '不限', emoji: '🍀' },
  { id: '家常', label: '家常', emoji: '🏠' },
  { id: '清淡', label: '清淡', emoji: '🍃' },
  { id: '香辣', label: '香辣', emoji: '🔥' }
];

const GOAL_OPTIONS = [
  { id: 'any', label: '均衡', emoji: '⚖️' },
  { id: '减脂', label: '减脂', emoji: '🏃' },
  { id: '增肌', label: '增肌', emoji: '💪' },
  { id: '素食', label: '素食', emoji: '🌱' }
];

/* 食谱数据结构说明：
   id, name, emoji, cover(渐变背景), ingredients(主料 [{name, amount}]),
   staples(常备调料，不参与匹配), taste[], goals[], time(分钟),
   difficulty(简单/中等/较难), nutrition{kcal, protein, carb, fat}, steps[], tip
*/
const RECIPES = [
  {
    "id": "r01",
    "name": "番茄炒蛋",
    "emoji": "🍅",
    "cover": "linear-gradient(135deg,#eef3e2,#d4e4bd)",
    "ingredients": [
      {
        "name": "西红柿",
        "amount": "2个"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [
      {
        "name": "葱花",
        "amount": "少许"
      },
      {
        "name": "白糖",
        "amount": "1小勺"
      }
    ],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手",
      "素食"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 228,
      "protein": 14,
      "carb": 12,
      "fat": 14
    },
    "steps": [
      "鸡蛋加少许盐打散，热锅凉油炒至凝固盛出。",
      "西红柿切块，下锅炒出沙汁，加少许白糖提鲜。",
      "倒回鸡蛋翻炒均匀，撒葱花出锅。"
    ],
    "tip": "想要汤汁浓郁，可在番茄下锅时加一小勺盐，帮助出汁。"
  },
  {
    "id": "r02",
    "name": "酸辣土豆丝",
    "emoji": "🥔",
    "cover": "linear-gradient(135deg,#f7e7ee,#e9cbd9)",
    "ingredients": [
      {
        "name": "土豆",
        "amount": "2个"
      },
      {
        "name": "干辣椒",
        "amount": "3个"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [
      {
        "name": "白醋",
        "amount": "1勺"
      },
      {
        "name": "花椒",
        "amount": "少许"
      }
    ],
    "taste": [
      "酸辣",
      "香辣"
    ],
    "goals": [
      "均衡",
      "快手",
      "素食"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 186,
      "protein": 4,
      "carb": 32,
      "fat": 5
    },
    "steps": [
      "土豆切细丝，清水冲洗掉淀粉后沥干。",
      "热油爆香花椒与干辣椒，下蒜片。",
      "倒入土豆丝大火快炒，沿锅边淋白醋，炒至断生即可。"
    ],
    "tip": "土豆丝泡水后更脆爽，炒制时间不要超过 3 分钟。"
  },
  {
    "id": "r03",
    "name": "蒜蓉西兰花",
    "emoji": "🥦",
    "cover": "linear-gradient(135deg,#edf2dc,#d9e5bd)",
    "ingredients": [
      {
        "name": "西兰花",
        "amount": "1颗"
      },
      {
        "name": "大蒜",
        "amount": "4瓣"
      }
    ],
    "staples": [
      {
        "name": "蚝油",
        "amount": "1勺"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 118,
      "protein": 7,
      "carb": 12,
      "fat": 5
    },
    "steps": [
      "西兰花掰小朵，沸水加盐焯 1 分钟捞出。",
      "热油爆香蒜末，倒入西兰花翻炒。",
      "加蚝油和少许盐调味即可。"
    ],
    "tip": "焯水时间控制在 1 分钟内，能保持翠绿与脆嫩口感。"
  },
  {
    "id": "r04",
    "name": "宫保鸡丁",
    "emoji": "🍗",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "鸡肉",
        "amount": "300g"
      },
      {
        "name": "花生",
        "amount": "50g"
      },
      {
        "name": "干辣椒",
        "amount": "4个"
      },
      {
        "name": "葱",
        "amount": "1根"
      }
    ],
    "staples": [
      {
        "name": "豆瓣酱",
        "amount": "1勺"
      },
      {
        "name": "醋",
        "amount": "1勺"
      },
      {
        "name": "白糖",
        "amount": "1勺"
      }
    ],
    "taste": [
      "酸辣",
      "香辣",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 25,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 420,
      "protein": 32,
      "carb": 18,
      "fat": 25
    },
    "steps": [
      "鸡肉切丁，加料酒、生抽、淀粉抓匀腌 15 分钟。",
      "调碗汁：生抽、醋、糖、淀粉、水混合。",
      "热油下鸡丁滑炒至变色，加干辣椒、豆瓣酱炒香。",
      "倒入碗汁收汁，撒花生和葱段翻匀。"
    ],
    "tip": "最后放花生才能保持酥脆口感。"
  },
  {
    "id": "r05",
    "name": "麻婆豆腐",
    "emoji": "🥓",
    "cover": "linear-gradient(135deg,#edf2dc,#d9e5bd)",
    "ingredients": [
      {
        "name": "豆腐",
        "amount": "1盒"
      },
      {
        "name": "猪肉",
        "amount": "100g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [
      {
        "name": "豆瓣酱",
        "amount": "1.5勺"
      },
      {
        "name": "花椒粉",
        "amount": "少许"
      }
    ],
    "taste": [
      "香辣",
      "咸鲜"
    ],
    "goals": [
      "均衡"
    ],
    "time": 20,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 285,
      "protein": 20,
      "carb": 10,
      "fat": 19
    },
    "steps": [
      "豆腐切块，沸盐水焯 1 分钟去豆腥。",
      "肉末炒散，加豆瓣酱和蒜末炒出红油。",
      "加水煮开，下豆腐轻推，小火烧 3 分钟。",
      "水淀粉勾芡，撒花椒粉与葱花。"
    ],
    "tip": "勾芡分两次进行，汤汁才能牢牢裹在豆腐上。"
  },
  {
    "id": "r06",
    "name": "西红柿鸡蛋面",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "西红柿",
        "amount": "2个"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      },
      {
        "name": "面条",
        "amount": "150g"
      }
    ],
    "staples": [
      {
        "name": "葱花",
        "amount": "少许"
      }
    ],
    "taste": [
      "家常",
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 385,
      "protein": 16,
      "carb": 58,
      "fat": 10
    },
    "steps": [
      "番茄切块炒出汁，加水煮开成汤底。",
      "另起锅煎蛋，或直接将蛋液淋入汤中成蛋花。",
      "下面条煮熟，调盐和生抽，撒葱花。"
    ],
    "tip": "煮面更筋道的诀窍：面条八分熟关火焖 1 分钟再捞出。"
  },
  {
    "id": "r07",
    "name": "黄金蛋炒饭",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#eef3e2,#d4e4bd)",
    "ingredients": [
      {
        "name": "米饭",
        "amount": "2碗"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      },
      {
        "name": "胡萝卜",
        "amount": "半根"
      },
      {
        "name": "玉米",
        "amount": "半根"
      }
    ],
    "staples": [
      {
        "name": "葱花",
        "amount": "少许"
      }
    ],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 445,
      "protein": 14,
      "carb": 68,
      "fat": 14
    },
    "steps": [
      "隔夜米饭用手抓散，胡萝卜和玉米切粒。",
      "蛋液炒散盛出，下蔬菜粒炒熟。",
      "倒入米饭大火翻炒，加盐和生抽，倒回鸡蛋翻匀。"
    ],
    "tip": "隔夜饭水分少，炒出来粒粒分明。"
  },
  {
    "id": "r08",
    "name": "香菇滑鸡",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "鸡肉",
        "amount": "350g"
      },
      {
        "name": "香菇",
        "amount": "8朵"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [
      {
        "name": "蚝油",
        "amount": "1勺"
      },
      {
        "name": "生抽",
        "amount": "1勺"
      }
    ],
    "taste": [
      "家常",
      "咸鲜",
      "清淡"
    ],
    "goals": [
      "增肌",
      "均衡"
    ],
    "time": 25,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 320,
      "protein": 34,
      "carb": 8,
      "fat": 17
    },
    "steps": [
      "鸡肉切块，加生抽、蚝油、淀粉腌制 20 分钟。",
      "香菇泡发切片，姜切丝。",
      "热油爆香姜丝，下鸡块煎至两面金黄。",
      "加香菇和少许水，盖盖焖 8 分钟收汁。"
    ],
    "tip": "泡香菇的水过滤后加入锅中，鲜味更足。"
  },
  {
    "id": "r09",
    "name": "清蒸鲈鱼",
    "emoji": "🐠",
    "cover": "linear-gradient(135deg,#f7ecd8,#e6d0a8)",
    "ingredients": [
      {
        "name": "鱼肉",
        "amount": "1条"
      },
      {
        "name": "葱",
        "amount": "2根"
      },
      {
        "name": "姜",
        "amount": "4片"
      }
    ],
    "staples": [
      {
        "name": "蒸鱼豉油",
        "amount": "2勺"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "增肌",
      "均衡"
    ],
    "time": 20,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 210,
      "protein": 36,
      "carb": 2,
      "fat": 6
    },
    "steps": [
      "鱼身两侧划刀，铺姜片葱段，水开后上锅蒸 8 分钟。",
      "倒掉盘中腥水，去掉旧葱姜，重新铺新葱丝。",
      "淋蒸鱼豉油，浇一勺热油激香。"
    ],
    "tip": "蒸鱼时间按鱼厚度调整，一般每 500g 蒸 8~10 分钟。"
  },
  {
    "id": "r10",
    "name": "干煸豆角",
    "emoji": "🫛",
    "cover": "linear-gradient(135deg,#e9efe6,#d2e0cb)",
    "ingredients": [
      {
        "name": "豆角",
        "amount": "300g"
      },
      {
        "name": "猪肉",
        "amount": "80g"
      },
      {
        "name": "干辣椒",
        "amount": "3个"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "1勺"
      }
    ],
    "taste": [
      "香辣",
      "咸鲜"
    ],
    "goals": [
      "均衡"
    ],
    "time": 20,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 245,
      "protein": 12,
      "carb": 18,
      "fat": 15
    },
    "steps": [
      "豆角去筋掰段，油温六成热炸至虎皮状捞出。",
      "肉末炒散，加干辣椒爆香。",
      "倒回豆角，加生抽和盐大火翻炒均匀。"
    ],
    "tip": "豆角一定要彻底熟透，避免生的皂苷引起不适。"
  },
  {
    "id": "r11",
    "name": "地三鲜",
    "emoji": "🥔",
    "cover": "linear-gradient(135deg,#f3efe0,#e2dbc0)",
    "ingredients": [
      {
        "name": "土豆",
        "amount": "1个"
      },
      {
        "name": "茄子",
        "amount": "1根"
      },
      {
        "name": "青椒",
        "amount": "1个"
      }
    ],
    "staples": [
      {
        "name": "蚝油",
        "amount": "1勺"
      },
      {
        "name": "生抽",
        "amount": "1勺"
      }
    ],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "均衡"
    ],
    "time": 25,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 310,
      "protein": 5,
      "carb": 38,
      "fat": 16
    },
    "steps": [
      "土豆切滚刀块，茄子切块撒盐腌 10 分钟挤水。",
      "分别将土豆和茄子煎/炸至金黄。",
      "爆香蒜末，下青椒和所有材料，加调味料快速翻炒。"
    ],
    "tip": "茄子提前杀水能大幅减少吸油量。"
  },
  {
    "id": "r12",
    "name": "凉拌黄瓜",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#eaf3dd,#cfe3b6)",
    "ingredients": [
      {
        "name": "黄瓜",
        "amount": "2根"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      }
    ],
    "staples": [
      {
        "name": "醋",
        "amount": "2勺"
      },
      {
        "name": "香油",
        "amount": "几滴"
      }
    ],
    "taste": [
      "酸辣",
      "清淡"
    ],
    "goals": [
      "减脂",
      "素食",
      "快手"
    ],
    "time": 8,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 72,
      "protein": 2,
      "carb": 8,
      "fat": 4
    },
    "steps": [
      "黄瓜拍裂后切段，加盐腌 5 分钟倒掉水分。",
      "蒜末、醋、生抽、香油调成汁。",
      "将料汁淋在黄瓜上拌匀，冷藏后更佳。"
    ],
    "tip": "拍黄瓜比切的更入味，断面粗糙挂汁能力强。"
  },
  {
    "id": "r13",
    "name": "韭菜炒蛋",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#f7ecd8,#e6d0a8)",
    "ingredients": [
      {
        "name": "韭菜",
        "amount": "1把"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [
      {
        "name": "盐",
        "amount": "适量"
      }
    ],
    "taste": [
      "家常",
      "咸鲜",
      "清淡"
    ],
    "goals": [
      "素食",
      "快手",
      "均衡"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 205,
      "protein": 14,
      "carb": 7,
      "fat": 14
    },
    "steps": [
      "韭菜洗净切段，鸡蛋打散。",
      "蛋液炒至凝固盛出。",
      "下韭菜大火快炒 30 秒，倒回鸡蛋，加盐翻匀。"
    ],
    "tip": "韭菜下锅后不要久炒，断生即可保持鲜香。"
  },
  {
    "id": "r14",
    "name": "虾仁滑蛋",
    "emoji": "🦐",
    "cover": "linear-gradient(135deg,#e9efe6,#d2e0cb)",
    "ingredients": [
      {
        "name": "虾",
        "amount": "200g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      },
      {
        "name": "葱",
        "amount": "1根"
      }
    ],
    "staples": [
      {
        "name": "牛奶",
        "amount": "1勺"
      }
    ],
    "taste": [
      "清淡",
      "家常",
      "咸鲜"
    ],
    "goals": [
      "增肌",
      "减脂",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 265,
      "protein": 30,
      "carb": 5,
      "fat": 13
    },
    "steps": [
      "虾仁去虾线，加料酒和盐腌制。",
      "蛋液加一勺牛奶和盐搅匀。",
      "虾仁滑炒变色后倒入蛋液，小火推炒至半凝固出锅。"
    ],
    "tip": "加牛奶能让蛋液更嫩滑，小火慢推是关键。"
  },
  {
    "id": "r15",
    "name": "香煎鸡胸肉",
    "emoji": "🍗",
    "cover": "linear-gradient(135deg,#ffe7d1,#ffd0b0)",
    "ingredients": [
      {
        "name": "鸡肉",
        "amount": "250g"
      },
      {
        "name": "西兰花",
        "amount": "150g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [
      {
        "name": "黑胡椒",
        "amount": "适量"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "增肌"
    ],
    "time": 20,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 295,
      "protein": 42,
      "carb": 8,
      "fat": 11
    },
    "steps": [
      "鸡胸肉片成厚片，用盐、黑胡椒、蒜末腌 15 分钟。",
      "平底锅少油，中火每面煎 3~4 分钟。",
      "西兰花焯熟摆盘，切片装盘。"
    ],
    "tip": "煎好后静置 3 分钟再切，肉汁不会流失。"
  },
  {
    "id": "r16",
    "name": "菠菜蛋花汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#f5e6ef,#e5c8dc)",
    "ingredients": [
      {
        "name": "菠菜",
        "amount": "200g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [
      {
        "name": "香油",
        "amount": "几滴"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 125,
      "protein": 11,
      "carb": 6,
      "fat": 7
    },
    "steps": [
      "菠菜洗净焯水去草酸。",
      "水开后淋入蛋液形成蛋花。",
      "下菠菜，加盐调味，滴香油出锅。"
    ],
    "tip": "菠菜焯水 30 秒即可，可去除大部分草酸。"
  },
  {
    "id": "r17",
    "name": "冬瓜排骨汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "猪肉",
        "amount": "400g"
      },
      {
        "name": "冬瓜",
        "amount": "400g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [
      {
        "name": "料酒",
        "amount": "1勺"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "减脂"
    ],
    "time": 50,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 260,
      "protein": 24,
      "carb": 8,
      "fat": 15
    },
    "steps": [
      "排骨冷水下锅焯水，撇去浮沫捞出。",
      "排骨加姜片料酒炖 30 分钟。",
      "下冬瓜块再煮 10 分钟，加盐调味。"
    ],
    "tip": "冷水焯水能更好逼出血水，汤色清澈。"
  },
  {
    "id": "r18",
    "name": "玉米排骨汤",
    "emoji": "🌽",
    "cover": "linear-gradient(135deg,#f3efe0,#e2dbc0)",
    "ingredients": [
      {
        "name": "猪肉",
        "amount": "400g"
      },
      {
        "name": "玉米",
        "amount": "2根"
      },
      {
        "name": "胡萝卜",
        "amount": "1根"
      }
    ],
    "staples": [
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "taste": [
      "清淡",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 50,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 340,
      "protein": 26,
      "carb": 32,
      "fat": 14
    },
    "steps": [
      "排骨焯水洗净。",
      "玉米切段、胡萝卜切块。",
      "所有材料加姜片和水，大火烧开转小火炖 40 分钟，加盐即可。"
    ],
    "tip": "玉米的天然甜味会让汤底更鲜甜，无需加味精。"
  },
  {
    "id": "r19",
    "name": "南瓜小米粥",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "南瓜",
        "amount": "300g"
      },
      {
        "name": "米饭",
        "amount": "1碗"
      }
    ],
    "staples": [
      {
        "name": "清水",
        "amount": "适量"
      }
    ],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "均衡",
      "减脂"
    ],
    "time": 30,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 195,
      "protein": 4,
      "carb": 42,
      "fat": 2
    },
    "steps": [
      "南瓜去皮切小块。",
      "锅中加水烧开，下米饭和南瓜。",
      "小火熬 20 分钟至南瓜软烂、粥体浓稠。"
    ],
    "tip": "南瓜本身有甜味，无需额外加糖。"
  },
  {
    "id": "r20",
    "name": "蒜蓉粉丝虾",
    "emoji": "🦐",
    "cover": "linear-gradient(135deg,#eef3e2,#d4e4bd)",
    "ingredients": [
      {
        "name": "虾",
        "amount": "300g"
      },
      {
        "name": "粉丝",
        "amount": "1把"
      },
      {
        "name": "大蒜",
        "amount": "6瓣"
      }
    ],
    "staples": [
      {
        "name": "蒸鱼豉油",
        "amount": "2勺"
      }
    ],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "增肌",
      "均衡"
    ],
    "time": 20,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 330,
      "protein": 32,
      "carb": 35,
      "fat": 8
    },
    "steps": [
      "粉丝泡软铺盘底，虾开背去虾线摆上。",
      "蒜末炒香铺在虾上。",
      "水开蒸 6 分钟，淋蒸鱼豉油，热油激香。"
    ],
    "tip": "虾开背不仅入味，蒸好后造型也更好看。"
  },
  {
    "id": "r21",
    "name": "京酱肉丝",
    "emoji": "🥓",
    "cover": "linear-gradient(135deg,#edf2dc,#d9e5bd)",
    "ingredients": [
      {
        "name": "猪肉",
        "amount": "250g"
      },
      {
        "name": "葱",
        "amount": "2根"
      },
      {
        "name": "豆腐",
        "amount": "150g"
      }
    ],
    "staples": [
      {
        "name": "甜面酱",
        "amount": "2勺"
      },
      {
        "name": "白糖",
        "amount": "1勺"
      }
    ],
    "taste": [
      "咸鲜",
      "甜口",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 25,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 355,
      "protein": 26,
      "carb": 20,
      "fat": 19
    },
    "steps": [
      "猪肉切丝，加料酒、淀粉腌制。",
      "甜面酱加糖和水调匀，炒至浓稠。",
      "下肉丝翻炒裹匀酱汁，配葱丝和豆皮食用。"
    ],
    "tip": "甜面酱一定要小火慢炒，火大容易发苦。"
  },
  {
    "id": "r22",
    "name": "木耳炒山药",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#e7f3e2,#cbe6c2)",
    "ingredients": [
      {
        "name": "木耳",
        "amount": "150g"
      },
      {
        "name": "胡萝卜",
        "amount": "半根"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [
      {
        "name": "蚝油",
        "amount": "1勺"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "均衡"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 142,
      "protein": 4,
      "carb": 24,
      "fat": 4
    },
    "steps": [
      "木耳泡发洗净，山药切片泡水防氧化。",
      "蒜片爆香，下木耳和胡萝卜翻炒。",
      "加山药片大火快炒，蚝油调味。"
    ],
    "tip": "山药切片后泡盐水可防止变黑。"
  },
  {
    "id": "r23",
    "name": "燕麦牛奶碗",
    "emoji": "🌾",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "燕麦",
        "amount": "60g"
      },
      {
        "name": "牛奶",
        "amount": "250ml"
      },
      {
        "name": "香蕉",
        "amount": "1根"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 8,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 315,
      "protein": 12,
      "carb": 52,
      "fat": 7
    },
    "steps": [
      "燕麦加牛奶，微波炉加热 2 分钟或小火煮 5 分钟。",
      "香蕉切片铺在燕麦上。",
      "按口味撒坚果或蜂蜜。"
    ],
    "tip": "前一晚冷藏浸泡燕麦，第二天就是隔夜燕麦杯。"
  },
  {
    "id": "r24",
    "name": "酸奶水果杯",
    "emoji": "🍌",
    "cover": "linear-gradient(135deg,#f3efe0,#e2dbc0)",
    "ingredients": [
      {
        "name": "酸奶",
        "amount": "200g"
      },
      {
        "name": "香蕉",
        "amount": "1根"
      },
      {
        "name": "苹果",
        "amount": "1个"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "减脂",
      "素食",
      "快手"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 205,
      "protein": 8,
      "carb": 38,
      "fat": 3
    },
    "steps": [
      "水果洗净切成小丁。",
      "杯中铺一层酸奶，一层水果。",
      "重复叠加，顶部可撒燕麦或坚果。"
    ],
    "tip": "用希腊酸奶蛋白质更高，饱腹感更强。"
  },
  {
    "id": "r25",
    "name": "番茄牛腩",
    "emoji": "🍅",
    "cover": "linear-gradient(135deg,#fdeaf0,#f5d0dd)",
    "ingredients": [
      {
        "name": "牛肉",
        "amount": "500g"
      },
      {
        "name": "西红柿",
        "amount": "3个"
      },
      {
        "name": "洋葱",
        "amount": "1个"
      },
      {
        "name": "胡萝卜",
        "amount": "1根"
      }
    ],
    "staples": [
      {
        "name": "姜",
        "amount": "4片"
      },
      {
        "name": "番茄酱",
        "amount": "1勺"
      }
    ],
    "taste": [
      "家常",
      "咸鲜",
      "酸辣"
    ],
    "goals": [
      "增肌",
      "均衡"
    ],
    "time": 70,
    "difficulty": "较难",
    "nutrition": {
      "kcal": 485,
      "protein": 42,
      "carb": 18,
      "fat": 27
    },
    "steps": [
      "牛腩切块冷水焯水。",
      "番茄去皮切块炒出汁，加番茄酱。",
      "下牛腩翻炒，加开水没过食材，小火炖 50 分钟。",
      "加胡萝卜和洋葱再炖 15 分钟，收汁调味。"
    ],
    "tip": "西红柿划十字烫水后轻松去皮，口感更好。"
  },
  {
    "id": "r26",
    "name": "家常豆腐",
    "emoji": "🫑",
    "cover": "linear-gradient(135deg,#eef0fa,#d6dcf4)",
    "ingredients": [
      {
        "name": "豆腐",
        "amount": "1盒"
      },
      {
        "name": "青椒",
        "amount": "1个"
      },
      {
        "name": "胡萝卜",
        "amount": "半根"
      }
    ],
    "staples": [
      {
        "name": "豆瓣酱",
        "amount": "1勺"
      },
      {
        "name": "蚝油",
        "amount": "1勺"
      }
    ],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "均衡"
    ],
    "time": 20,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 235,
      "protein": 16,
      "carb": 14,
      "fat": 13
    },
    "steps": [
      "豆腐切三角片，煎至两面金黄。",
      "青椒胡萝卜切片。",
      "爆香豆瓣酱，下蔬菜和豆腐，加蚝油焖 3 分钟。"
    ],
    "tip": "煎豆腐时不要频繁翻动，一面定型再翻面。"
  },
  {
    "id": "r27",
    "name": "葱油拌面",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "面条",
        "amount": "150g"
      },
      {
        "name": "葱",
        "amount": "4根"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "2勺"
      },
      {
        "name": "白糖",
        "amount": "1勺"
      }
    ],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "素食",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 375,
      "protein": 10,
      "carb": 62,
      "fat": 10
    },
    "steps": [
      "葱切段，冷油下锅小火炸至焦黄。",
      "捞出葱段，锅中葱油加生抽和糖煮开。",
      "面条煮熟过凉水，拌入葱油酱汁。"
    ],
    "tip": "葱要小火慢炸，火大容易发黑发苦。"
  },
  {
    "id": "r28",
    "name": "青椒肉丝",
    "emoji": "🫑",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "猪肉",
        "amount": "200g"
      },
      {
        "name": "青椒",
        "amount": "2个"
      },
      {
        "name": "胡萝卜",
        "amount": "半根"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "1勺"
      },
      {
        "name": "淀粉",
        "amount": "1勺"
      }
    ],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "增肌",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 290,
      "protein": 24,
      "carb": 12,
      "fat": 17
    },
    "steps": [
      "猪肉切丝，加生抽淀粉腌制 10 分钟。",
      "青椒胡萝卜切丝。",
      "热油滑炒肉丝变色盛出，下蔬菜炒断生，倒回肉丝调味。"
    ],
    "tip": "肉丝腌制时加一点油，下锅更滑嫩不粘连。"
  },
  {
    "id": "r29",
    "name": "香菇青菜",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#f7e7ee,#e9cbd9)",
    "ingredients": [
      {
        "name": "白菜",
        "amount": "300g"
      },
      {
        "name": "香菇",
        "amount": "6朵"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [
      {
        "name": "蚝油",
        "amount": "1勺"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 108,
      "protein": 5,
      "carb": 14,
      "fat": 4
    },
    "steps": [
      "青菜洗净切段，香菇切片。",
      "蒜片爆香，先下香菇炒软。",
      "下青菜大火快炒，蚝油调味即可。"
    ],
    "tip": "先炒香菇能释放鲜味，再下青菜不易出水。"
  },
  {
    "id": "r30",
    "name": "金针菇肥牛",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#fdf0e3,#f2d9bd)",
    "ingredients": [
      {
        "name": "牛肉",
        "amount": "250g"
      },
      {
        "name": "金针菇",
        "amount": "200g"
      },
      {
        "name": "洋葱",
        "amount": "半个"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "1勺"
      },
      {
        "name": "蚝油",
        "amount": "1勺"
      }
    ],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "增肌",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 345,
      "protein": 32,
      "carb": 10,
      "fat": 20
    },
    "steps": [
      "金针菇去根洗净，洋葱切丝。",
      "热油炒洋葱至软，下肥牛片翻炒变色。",
      "加金针菇和调味料，翻炒 2 分钟出锅。"
    ],
    "tip": "肥牛片无需久炒，变色即熟，保持嫩滑。"
  },
  {
    "id": "r31",
    "name": "红薯蒸饭",
    "emoji": "🍠",
    "cover": "linear-gradient(135deg,#e9efe6,#d2e0cb)",
    "ingredients": [
      {
        "name": "红薯",
        "amount": "2个"
      },
      {
        "name": "米饭",
        "amount": "1碗"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "均衡"
    ],
    "time": 30,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 265,
      "protein": 5,
      "carb": 58,
      "fat": 2
    },
    "steps": [
      "红薯去皮切小块。",
      "米饭淘好后铺上红薯块。",
      "按正常煮饭程序蒸熟，拌匀即可。"
    ],
    "tip": "红薯切小块更容易熟透，也可加少量糯米提升口感。"
  },
  {
    "id": "r32",
    "name": "三文鱼牛油果沙拉",
    "emoji": "🥗",
    "cover": "linear-gradient(135deg,#f5e6ef,#e5c8dc)",
    "ingredients": [
      {
        "name": "三文鱼",
        "amount": "200g"
      },
      {
        "name": "牛油果",
        "amount": "1个"
      },
      {
        "name": "西红柿",
        "amount": "1个"
      },
      {
        "name": "生菜",
        "amount": "100g"
      }
    ],
    "staples": [
      {
        "name": "柠檬汁",
        "amount": "1勺"
      }
    ],
    "taste": [
      "清淡",
      "酸辣"
    ],
    "goals": [
      "减脂",
      "增肌"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 390,
      "protein": 28,
      "carb": 14,
      "fat": 26
    },
    "steps": [
      "三文鱼切丁，用柠檬汁和黑胡椒腌 10 分钟。",
      "牛油果西红柿切块，生菜撕片。",
      "所有材料混合，淋橄榄油和柠檬汁。"
    ],
    "tip": "三文鱼可煎至表面焦香再拌，口感更丰富。"
  },
  {
    "id": "r33",
    "name": "皮蛋豆腐",
    "emoji": "🥚",
    "cover": "linear-gradient(135deg,#e8f2f7,#cfe3ef)",
    "ingredients": [
      {
        "name": "豆腐",
        "amount": "1盒"
      },
      {
        "name": "皮蛋",
        "amount": "2个"
      },
      {
        "name": "葱",
        "amount": "1根"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "2勺"
      },
      {
        "name": "香油",
        "amount": "几滴"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "快手"
    ],
    "time": 8,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 185,
      "protein": 13,
      "carb": 6,
      "fat": 12
    },
    "steps": [
      "豆腐倒扣切块摆盘。",
      "皮蛋切瓣铺在豆腐上。",
      "淋生抽香油，撒葱花。"
    ],
    "tip": "内酯豆腐口感最嫩滑，冷藏后食用更佳。"
  },
  {
    "id": "r34",
    "name": "胡萝卜炒鸡蛋",
    "emoji": "🥕",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "胡萝卜",
        "amount": "2根"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [
      {
        "name": "葱花",
        "amount": "少许"
      }
    ],
    "taste": [
      "家常",
      "清淡",
      "甜口"
    ],
    "goals": [
      "素食",
      "快手",
      "均衡"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 215,
      "protein": 13,
      "carb": 14,
      "fat": 13
    },
    "steps": [
      "胡萝卜切细丝，鸡蛋打散。",
      "蛋液炒散盛出。",
      "胡萝卜丝炒软，倒回鸡蛋，加盐调味。"
    ],
    "tip": "胡萝卜用油炒更利于胡萝卜素吸收。"
  },
  {
    "id": "r35",
    "name": "白菜炖豆腐",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#f3efe0,#e2dbc0)",
    "ingredients": [
      {
        "name": "白菜",
        "amount": "300g"
      },
      {
        "name": "豆腐",
        "amount": "1盒"
      },
      {
        "name": "香菇",
        "amount": "4朵"
      }
    ],
    "staples": [
      {
        "name": "蚝油",
        "amount": "1勺"
      }
    ],
    "taste": [
      "清淡",
      "家常",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "均衡"
    ],
    "time": 20,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 168,
      "protein": 12,
      "carb": 14,
      "fat": 8
    },
    "steps": [
      "白菜切段，豆腐切块，香菇切片。",
      "香菇爆香，下白菜炒软。",
      "加水和豆腐，炖 8 分钟，蚝油调味。"
    ],
    "tip": "白菜帮和叶分开下锅，帮先炒叶后放，口感层次更好。"
  },
  {
    "id": "r36",
    "name": "洋葱炒蛋",
    "emoji": "🧅",
    "cover": "linear-gradient(135deg,#fff1d6,#ffe3a8)",
    "ingredients": [
      {
        "name": "洋葱",
        "amount": "1个"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [
      {
        "name": "葱花",
        "amount": "少许"
      }
    ],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "快手",
      "均衡"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 196,
      "protein": 14,
      "carb": 12,
      "fat": 11
    },
    "steps": [
      "洋葱切丝，鸡蛋加盐打散。",
      "蛋液炒至凝固盛出。",
      "洋葱炒软出甜味，倒回鸡蛋翻炒均匀。"
    ],
    "tip": "洋葱炒到微微透明时最甜，不要大火炒焦。"
  },
  {
    "id": "r37",
    "name": "蒜香四季豆",
    "emoji": "🫛",
    "cover": "linear-gradient(135deg,#fff0e6,#ffdcc4)",
    "ingredients": [
      {
        "name": "豆角",
        "amount": "300g"
      },
      {
        "name": "大蒜",
        "amount": "4瓣"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "1勺"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 112,
      "protein": 4,
      "carb": 16,
      "fat": 4
    },
    "steps": [
      "豆角去筋切段，沸水焯 2 分钟。",
      "蒜末爆香，下豆角翻炒。",
      "加生抽和盐炒至熟透。"
    ],
    "tip": "豆角必须彻底熟透，焯水后再炒更省时也更安全。"
  },
  {
    "id": "r38",
    "name": "香煎带鱼",
    "emoji": "🐠",
    "cover": "linear-gradient(135deg,#e9efe6,#d2e0cb)",
    "ingredients": [
      {
        "name": "带鱼",
        "amount": "400g"
      },
      {
        "name": "姜",
        "amount": "4片"
      }
    ],
    "staples": [
      {
        "name": "料酒",
        "amount": "1勺"
      },
      {
        "name": "生抽",
        "amount": "1勺"
      }
    ],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "增肌",
      "均衡"
    ],
    "time": 20,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 285,
      "protein": 32,
      "carb": 3,
      "fat": 15
    },
    "steps": [
      "带鱼切段划刀，用姜片料酒盐腌 15 分钟。",
      "厨房纸吸干表面水分，拍薄薄一层淀粉。",
      "平底锅中小火煎至两面金黄，淋生抽出锅。"
    ],
    "tip": "鱼身擦干再下锅，才不会溅油、也不会破皮。"
  },
  {
    "id": "r39",
    "name": "蒜蓉金针菇",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#ffe7d1,#ffd0b0)",
    "ingredients": [
      {
        "name": "金针菇",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "5瓣"
      },
      {
        "name": "葱",
        "amount": "1根"
      }
    ],
    "staples": [
      {
        "name": "蚝油",
        "amount": "1勺"
      }
    ],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "素食",
      "快手",
      "减脂"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 96,
      "protein": 4,
      "carb": 12,
      "fat": 4
    },
    "steps": [
      "金针菇去根洗净沥干。",
      "蒜末爆香铺在金针菇上。",
      "加蚝油小火焖 3 分钟，撒葱花。"
    ],
    "tip": "金针菇易出水，焖的时间不宜过长，保持脆嫩口感。"
  },
  {
    "id": "r40",
    "name": "清炒莴笋丝",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#e9efe6,#d2e0cb)",
    "ingredients": [
      {
        "name": "莴笋",
        "amount": "1根"
      },
      {
        "name": "胡萝卜",
        "amount": "半根"
      }
    ],
    "staples": [
      {
        "name": "盐",
        "amount": "适量"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 78,
      "protein": 2,
      "carb": 12,
      "fat": 3
    },
    "steps": [
      "莴笋胡萝卜切细丝。",
      "热油下胡萝卜丝炒软。",
      "加莴笋丝大火快炒 1 分钟，盐调味。"
    ],
    "tip": "莴笋叶也不要扔，焯水凉拌同样美味。"
  },
  {
    "id": "r41",
    "name": "莲藕排骨汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#e9efe6,#d2e0cb)",
    "ingredients": [
      {
        "name": "莲藕",
        "amount": "300g"
      },
      {
        "name": "猪肉",
        "amount": "400g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [
      {
        "name": "料酒",
        "amount": "1勺"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 65,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 335,
      "protein": 26,
      "carb": 22,
      "fat": 16
    },
    "steps": [
      "排骨冷水焯水去浮沫。",
      "莲藕切滚刀块，与排骨姜片一同下锅。",
      "大火烧开转小火炖 50 分钟，加盐调味。"
    ],
    "tip": "选粉藕炖汤更软糯，脆藕适合清炒。"
  },
  {
    "id": "r42",
    "name": "山药炒木耳",
    "emoji": "🥔",
    "cover": "linear-gradient(135deg,#e7f3e2,#cbe6c2)",
    "ingredients": [
      {
        "name": "山药",
        "amount": "250g"
      },
      {
        "name": "木耳",
        "amount": "150g"
      },
      {
        "name": "胡萝卜",
        "amount": "半根"
      }
    ],
    "staples": [
      {
        "name": "蚝油",
        "amount": "1勺"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "均衡"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 135,
      "protein": 4,
      "carb": 26,
      "fat": 3
    },
    "steps": [
      "山药切片泡盐水，木耳泡发撕小朵。",
      "木耳胡萝卜先下锅翻炒。",
      "加山药片大火快炒，蚝油调味。"
    ],
    "tip": "山药焯水 30 秒再炒，口感更脆且不易糊。"
  },
  {
    "id": "r43",
    "name": "芋头蒸肉",
    "emoji": "🍖",
    "cover": "linear-gradient(135deg,#eee3f5,#d7c3ec)",
    "ingredients": [
      {
        "name": "芋头",
        "amount": "300g"
      },
      {
        "name": "猪肉",
        "amount": "250g"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "2勺"
      },
      {
        "name": "料酒",
        "amount": "1勺"
      }
    ],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡"
    ],
    "time": 40,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 435,
      "protein": 22,
      "carb": 30,
      "fat": 25
    },
    "steps": [
      "五花肉切片，加生抽料酒腌 20 分钟。",
      "芋头切块铺碗底，肉片码在上面。",
      "上锅蒸 35 分钟，撒葱花。"
    ],
    "tip": "芋头吸收肉汁后特别香，蒸的时间越久越软糯。"
  },
  {
    "id": "r44",
    "name": "凉拌秋葵",
    "emoji": "🌿",
    "cover": "linear-gradient(135deg,#fff0e6,#ffdcc4)",
    "ingredients": [
      {
        "name": "秋葵",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "2勺"
      },
      {
        "name": "香油",
        "amount": "几滴"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 8,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 82,
      "protein": 3,
      "carb": 10,
      "fat": 4
    },
    "steps": [
      "秋葵整根焯水 2 分钟，捞出切段。",
      "蒜末加生抽香油调汁。",
      "料汁淋在秋葵上拌匀。"
    ],
    "tip": "整根焯水再切，能保留黏液和脆嫩口感。"
  },
  {
    "id": "r45",
    "name": "芦笋炒虾仁",
    "emoji": "🌿",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "芦笋",
        "amount": "200g"
      },
      {
        "name": "虾",
        "amount": "200g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [
      {
        "name": "料酒",
        "amount": "1勺"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 168,
      "protein": 27,
      "carb": 7,
      "fat": 4
    },
    "steps": [
      "芦笋去老根斜切段，虾仁去虾线。",
      "虾仁滑炒变色盛出。",
      "蒜末爆香下芦笋炒熟，倒回虾仁调味。"
    ],
    "tip": "芦笋大火快炒 1 分钟即可，太久会失去脆感。"
  },
  {
    "id": "r46",
    "name": "豌豆鸡丁",
    "emoji": "🫛",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "豌豆",
        "amount": "200g"
      },
      {
        "name": "鸡肉",
        "amount": "250g"
      },
      {
        "name": "胡萝卜",
        "amount": "半根"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "1勺"
      },
      {
        "name": "淀粉",
        "amount": "1勺"
      }
    ],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "增肌",
      "均衡"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 265,
      "protein": 30,
      "carb": 18,
      "fat": 9
    },
    "steps": [
      "鸡胸切丁加生抽淀粉腌 10 分钟。",
      "豌豆胡萝卜焯水 2 分钟。",
      "鸡丁滑炒变色，下蔬菜翻炒调味。"
    ],
    "tip": "豌豆先焯水能保持翠绿，也能缩短炒制时间。"
  },
  {
    "id": "r47",
    "name": "菜花炒肉",
    "emoji": "🥦",
    "cover": "linear-gradient(135deg,#f5e6ef,#e5c8dc)",
    "ingredients": [
      {
        "name": "菜花",
        "amount": "1颗"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      },
      {
        "name": "青椒",
        "amount": "1个"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "1勺"
      }
    ],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 225,
      "protein": 18,
      "carb": 14,
      "fat": 12
    },
    "steps": [
      "菜花掰小朵焯水 1 分钟。",
      "肉片滑炒变色，下青椒。",
      "加菜花大火翻炒，生抽盐调味。"
    ],
    "tip": "菜花焯水后更易熟，也能去除生涩味。"
  },
  {
    "id": "r48",
    "name": "杏鲍菇炒肉",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "杏鲍菇",
        "amount": "250g"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      },
      {
        "name": "青椒",
        "amount": "1个"
      }
    ],
    "staples": [
      {
        "name": "蚝油",
        "amount": "1勺"
      }
    ],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 230,
      "protein": 19,
      "carb": 12,
      "fat": 12
    },
    "steps": [
      "杏鲍菇切厚片，煎至两面金黄。",
      "肉片炒散，下青椒。",
      "加杏鲍菇和蚝油翻匀。"
    ],
    "tip": "杏鲍菇先干煎出水分，口感像肉一样有嚼劲。"
  },
  {
    "id": "r49",
    "name": "孜然羊肉",
    "emoji": "🍖",
    "cover": "linear-gradient(135deg,#fdf0e3,#f2d9bd)",
    "ingredients": [
      {
        "name": "羊肉",
        "amount": "300g"
      },
      {
        "name": "洋葱",
        "amount": "半个"
      },
      {
        "name": "干辣椒",
        "amount": "3个"
      }
    ],
    "staples": [
      {
        "name": "孜然粉",
        "amount": "2勺"
      },
      {
        "name": "料酒",
        "amount": "1勺"
      }
    ],
    "taste": [
      "香辣",
      "咸鲜"
    ],
    "goals": [
      "增肌",
      "均衡"
    ],
    "time": 20,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 385,
      "protein": 30,
      "carb": 8,
      "fat": 26
    },
    "steps": [
      "羊肉切片，加料酒盐腌 15 分钟。",
      "热锅大火爆炒羊肉至变色。",
      "加洋葱干辣椒和孜然粉炒香。"
    ],
    "tip": "全程大火快炒，羊肉才嫩而不膻。"
  },
  {
    "id": "r50",
    "name": "葱爆鸡翅",
    "emoji": "🍗",
    "cover": "linear-gradient(135deg,#f7e7ee,#e9cbd9)",
    "ingredients": [
      {
        "name": "鸡翅",
        "amount": "8个"
      },
      {
        "name": "葱",
        "amount": "3根"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "2勺"
      },
      {
        "name": "料酒",
        "amount": "1勺"
      }
    ],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "增肌",
      "均衡"
    ],
    "time": 25,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 420,
      "protein": 32,
      "carb": 6,
      "fat": 29
    },
    "steps": [
      "鸡翅划刀，加姜片料酒腌 20 分钟。",
      "少油煎至两面金黄。",
      "下葱段爆香，加生抽收汁。"
    ],
    "tip": "鸡翅划两刀更容易入味，也更容易熟透。"
  },
  {
    "id": "r51",
    "name": "红烧鸡翅",
    "emoji": "🍗",
    "cover": "linear-gradient(135deg,#fff0e6,#ffdcc4)",
    "ingredients": [
      {
        "name": "鸡翅",
        "amount": "8个"
      },
      {
        "name": "姜",
        "amount": "3片"
      },
      {
        "name": "蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "2勺"
      },
      {
        "name": "白糖",
        "amount": "1勺"
      }
    ],
    "taste": [
      "咸鲜",
      "甜口"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 30,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 435,
      "protein": 31,
      "carb": 12,
      "fat": 29
    },
    "steps": [
      "鸡翅焯水去血沫。",
      "少油煎至金黄，加姜蒜生抽糖。",
      "加热水没过鸡翅，小火焖 15 分钟收汁。"
    ],
    "tip": "收汁时勤翻动，让每只鸡翅都裹上亮亮的酱汁。"
  },
  {
    "id": "r52",
    "name": "鱼香茄子煲",
    "emoji": "🍆",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "茄子",
        "amount": "2根"
      },
      {
        "name": "猪肉",
        "amount": "100g"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      }
    ],
    "staples": [
      {
        "name": "豆瓣酱",
        "amount": "1勺"
      },
      {
        "name": "醋",
        "amount": "1勺"
      },
      {
        "name": "白糖",
        "amount": "1勺"
      }
    ],
    "taste": [
      "酸辣",
      "咸鲜"
    ],
    "goals": [
      "均衡"
    ],
    "time": 25,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 295,
      "protein": 14,
      "carb": 18,
      "fat": 19
    },
    "steps": [
      "茄子切条撒盐腌 10 分钟挤水。",
      "煎软备用，肉末炒香加豆瓣酱。",
      "下茄子，加糖醋生抽焖 5 分钟。"
    ],
    "tip": "茄子先杀水再煎，能少吸一半的油。"
  },
  {
    "id": "r53",
    "name": "蛤蜊蒸蛋",
    "emoji": "🐚",
    "cover": "linear-gradient(135deg,#e8f2f7,#cfe3ef)",
    "ingredients": [
      {
        "name": "蛤蜊",
        "amount": "250g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      },
      {
        "name": "葱",
        "amount": "1根"
      }
    ],
    "staples": [
      {
        "name": "蒸鱼豉油",
        "amount": "1勺"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 175,
      "protein": 20,
      "carb": 4,
      "fat": 9
    },
    "steps": [
      "蛤蜊吐沙洗净，煮至开口摆碗中。",
      "蛋液加温水搅匀过滤，倒入碗中。",
      "盖保鲜膜蒸 10 分钟，淋豉油撒葱花。"
    ],
    "tip": "蛋液和温水按 1:1.5 调配，蒸出来嫩滑无蜂窝。"
  },
  {
    "id": "r54",
    "name": "香煎三文鱼",
    "emoji": "🐟",
    "cover": "linear-gradient(135deg,#e9efe6,#d2e0cb)",
    "ingredients": [
      {
        "name": "三文鱼",
        "amount": "250g"
      },
      {
        "name": "柠檬",
        "amount": "半个"
      },
      {
        "name": "西兰花",
        "amount": "100g"
      }
    ],
    "staples": [
      {
        "name": "黑胡椒",
        "amount": "适量"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "增肌"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 410,
      "protein": 34,
      "carb": 6,
      "fat": 28
    },
    "steps": [
      "三文鱼擦干，撒盐和黑胡椒腌 10 分钟。",
      "带皮面朝下煎 4 分钟，翻面煎 2 分钟。",
      "挤柠檬汁，配焯熟西兰花装盘。"
    ],
    "tip": "煎好后静置 2 分钟，鱼肉更多汁。"
  },
  {
    "id": "r55",
    "name": "皮蛋瘦肉粥",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "皮蛋",
        "amount": "2个"
      },
      {
        "name": "猪肉",
        "amount": "100g"
      },
      {
        "name": "米饭",
        "amount": "1碗"
      }
    ],
    "staples": [
      {
        "name": "姜丝",
        "amount": "少许"
      },
      {
        "name": "葱花",
        "amount": "少许"
      }
    ],
    "taste": [
      "清淡",
      "家常"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 25,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 285,
      "protein": 16,
      "carb": 42,
      "fat": 7
    },
    "steps": [
      "大米加水煮开转小火熬 20 分钟。",
      "肉丝用盐生抽腌好，皮蛋切丁。",
      "下肉丝皮蛋煮 3 分钟，撒姜丝葱花。"
    ],
    "tip": "用隔夜饭煮粥更快浓稠，米粒开花更均匀。"
  },
  {
    "id": "r56",
    "name": "腐竹烧肉",
    "emoji": "🍖",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "腐竹",
        "amount": "100g"
      },
      {
        "name": "猪肉",
        "amount": "250g"
      },
      {
        "name": "青椒",
        "amount": "1个"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "2勺"
      },
      {
        "name": "蚝油",
        "amount": "1勺"
      }
    ],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 25,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 465,
      "protein": 33,
      "carb": 16,
      "fat": 30
    },
    "steps": [
      "腐竹温水泡软切段。",
      "肉片炒香，加生抽蚝油。",
      "下腐竹和少许水焖 8 分钟，加青椒收汁。"
    ],
    "tip": "腐竹要用温水泡，冷水泡太慢、热水泡易烂。"
  },
  {
    "id": "r57",
    "name": "豆浆燕麦饮",
    "emoji": "🥤",
    "cover": "linear-gradient(135deg,#e8f2f7,#cfe3ef)",
    "ingredients": [
      {
        "name": "豆浆",
        "amount": "300ml"
      },
      {
        "name": "燕麦",
        "amount": "40g"
      },
      {
        "name": "香蕉",
        "amount": "1根"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "减脂",
      "素食",
      "快手"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 295,
      "protein": 11,
      "carb": 46,
      "fat": 6
    },
    "steps": [
      "燕麦提前用热水泡软。",
      "香蕉切段。",
      "所有材料放入料理机打 1 分钟即可。"
    ],
    "tip": "加一小勺奇亚籽，饱腹感可以维持更久。"
  },
  {
    "id": "r58",
    "name": "花生拌黄瓜",
    "emoji": "🥜",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "花生",
        "amount": "80g"
      },
      {
        "name": "黄瓜",
        "amount": "2根"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [
      {
        "name": "醋",
        "amount": "2勺"
      },
      {
        "name": "香油",
        "amount": "几滴"
      }
    ],
    "taste": [
      "酸辣",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 245,
      "protein": 10,
      "carb": 12,
      "fat": 18
    },
    "steps": [
      "花生炒香压碎，黄瓜拍裂切段。",
      "蒜末加醋生抽香油调汁。",
      "黄瓜加花生碎，淋料汁拌匀。"
    ],
    "tip": "花生现炒现压最香，提前做好会回潮。"
  },
  {
    "id": "r59",
    "name": "核桃牛奶糊",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#edf2dc,#d9e5bd)",
    "ingredients": [
      {
        "name": "核桃",
        "amount": "40g"
      },
      {
        "name": "牛奶",
        "amount": "250ml"
      },
      {
        "name": "燕麦",
        "amount": "20g"
      }
    ],
    "staples": [
      {
        "name": "蜂蜜",
        "amount": "少许"
      }
    ],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "增肌",
      "快手"
    ],
    "time": 8,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 385,
      "protein": 12,
      "carb": 28,
      "fat": 26
    },
    "steps": [
      "核桃仁小火炒香。",
      "与牛奶燕麦一同放入料理机。",
      "打细腻后按口味加少许蜂蜜。"
    ],
    "tip": "核桃炒香后打糊，香味会更浓郁。"
  },
  {
    "id": "r60",
    "name": "黑芝麻糊",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#edf2dc,#d9e5bd)",
    "ingredients": [
      {
        "name": "芝麻",
        "amount": "50g"
      },
      {
        "name": "牛奶",
        "amount": "250ml"
      },
      {
        "name": "米饭",
        "amount": "半碗"
      }
    ],
    "staples": [
      {
        "name": "白糖",
        "amount": "适量"
      }
    ],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "均衡",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 375,
      "protein": 11,
      "carb": 38,
      "fat": 21
    },
    "steps": [
      "芝麻小火炒香至噼啪响。",
      "与牛奶米饭一同打碎。",
      "小火加热至浓稠，加糖调味。"
    ],
    "tip": "加一点米饭能让芝麻糊更顺滑浓稠。"
  },
  {
    "id": "r61",
    "name": "红枣小米粥",
    "emoji": "🫘",
    "cover": "linear-gradient(135deg,#f3efe0,#e2dbc0)",
    "ingredients": [
      {
        "name": "小米",
        "amount": "80g"
      },
      {
        "name": "红枣",
        "amount": "6颗"
      },
      {
        "name": "南瓜",
        "amount": "150g"
      }
    ],
    "staples": [
      {
        "name": "清水",
        "amount": "适量"
      }
    ],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "均衡",
      "减脂"
    ],
    "time": 30,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 205,
      "protein": 5,
      "carb": 45,
      "fat": 2
    },
    "steps": [
      "小米淘洗干净，红枣去核。",
      "南瓜切小块。",
      "所有材料加水，小火熬 25 分钟至浓稠。"
    ],
    "tip": "小米和水的比例约 1:12，粥更香滑。"
  },
  {
    "id": "r62",
    "name": "雪梨银耳羹",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "银耳",
        "amount": "1朵"
      },
      {
        "name": "梨",
        "amount": "1个"
      },
      {
        "name": "红枣",
        "amount": "4颗"
      }
    ],
    "staples": [
      {
        "name": "冰糖",
        "amount": "适量"
      }
    ],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂"
    ],
    "time": 40,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 155,
      "protein": 3,
      "carb": 36,
      "fat": 1
    },
    "steps": [
      "银耳泡发撕小朵，梨去皮切块。",
      "银耳加水炖 25 分钟至出胶。",
      "加梨块红枣冰糖再煮 10 分钟。"
    ],
    "tip": "银耳泡发后撕得越碎，越容易炖出胶质。"
  },
  {
    "id": "r63",
    "name": "香橙蒸蛋",
    "emoji": "🍳",
    "cover": "linear-gradient(135deg,#e9efe6,#d2e0cb)",
    "ingredients": [
      {
        "name": "橙子",
        "amount": "2个"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [
      {
        "name": "白糖",
        "amount": "1小勺"
      }
    ],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "快手",
      "减脂"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 165,
      "protein": 11,
      "carb": 20,
      "fat": 6
    },
    "steps": [
      "橙子切半挖出果肉，留壳作碗。",
      "蛋液加橙汁和糖搅匀过滤。",
      "倒入橙壳，盖保鲜膜蒸 12 分钟。"
    ],
    "tip": "蒸前盖保鲜膜并扎小孔，表面更平整。"
  },
  {
    "id": "r64",
    "name": "葡萄酸奶杯",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "葡萄",
        "amount": "150g"
      },
      {
        "name": "酸奶",
        "amount": "200g"
      },
      {
        "name": "燕麦",
        "amount": "30g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 255,
      "protein": 9,
      "carb": 44,
      "fat": 5
    },
    "steps": [
      "葡萄洗净对半切开。",
      "杯中铺一层酸奶，加一层燕麦。",
      "放上葡萄，再淋一层酸奶。"
    ],
    "tip": "用无糖酸奶更健康，葡萄本身甜度足够。"
  },
  {
    "id": "r65",
    "name": "草莓奶昔",
    "emoji": "🥤",
    "cover": "linear-gradient(135deg,#f5e6ef,#e5c8dc)",
    "ingredients": [
      {
        "name": "草莓",
        "amount": "200g"
      },
      {
        "name": "牛奶",
        "amount": "250ml"
      },
      {
        "name": "香蕉",
        "amount": "半根"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "快手",
      "减脂"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 185,
      "protein": 7,
      "carb": 32,
      "fat": 4
    },
    "steps": [
      "草莓去蒂洗净，香蕉切段。",
      "所有材料放入料理机。",
      "打 1 分钟至细腻，立即饮用。"
    ],
    "tip": "用冷冻草莓打出来更浓稠，像冰淇淋一样。"
  },
  {
    "id": "r66",
    "name": "西瓜酸奶碗",
    "emoji": "🍉",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "西瓜",
        "amount": "250g"
      },
      {
        "name": "酸奶",
        "amount": "150g"
      },
      {
        "name": "香蕉",
        "amount": "半根"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 165,
      "protein": 5,
      "carb": 32,
      "fat": 3
    },
    "steps": [
      "西瓜香蕉切小块。",
      "碗底铺酸奶。",
      "摆上水果，可撒少许燕麦。"
    ],
    "tip": "西瓜含水分多，做好后尽快食用口感最佳。"
  },
  {
    "id": "r67",
    "name": "柠檬蜂蜜水",
    "emoji": "🍋",
    "cover": "linear-gradient(135deg,#f7e7ee,#e9cbd9)",
    "ingredients": [
      {
        "name": "柠檬",
        "amount": "1个"
      },
      {
        "name": "蜂蜜",
        "amount": "2勺"
      }
    ],
    "staples": [
      {
        "name": "温水",
        "amount": "300ml"
      }
    ],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 3,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 95,
      "protein": 0,
      "carb": 25,
      "fat": 0
    },
    "steps": [
      "柠檬切片去籽。",
      "温水化开蜂蜜。",
      "放入柠檬片，浸泡 5 分钟即可。"
    ],
    "tip": "水温不要超过 60℃，避免破坏蜂蜜中的活性成分。"
  },
  {
    "id": "r68",
    "name": "猕猴桃奶昔",
    "emoji": "🥤",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "猕猴桃",
        "amount": "2个"
      },
      {
        "name": "牛奶",
        "amount": "250ml"
      },
      {
        "name": "酸奶",
        "amount": "100g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 195,
      "protein": 8,
      "carb": 32,
      "fat": 4
    },
    "steps": [
      "猕猴桃去皮切块。",
      "与牛奶酸奶一同放入料理机。",
      "打 1 分钟即可。"
    ],
    "tip": "猕猴桃籽可以不去掉，口感更丰富。"
  },
  {
    "id": "r69",
    "name": "菠萝炒饭",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#fdeaf0,#f5d0dd)",
    "ingredients": [
      {
        "name": "菠萝",
        "amount": "150g"
      },
      {
        "name": "米饭",
        "amount": "2碗"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      },
      {
        "name": "胡萝卜",
        "amount": "半根"
      }
    ],
    "staples": [
      {
        "name": "葱花",
        "amount": "少许"
      }
    ],
    "taste": [
      "甜口",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 465,
      "protein": 13,
      "carb": 72,
      "fat": 14
    },
    "steps": [
      "菠萝胡萝卜切丁，鸡蛋打散。",
      "蛋液炒散盛出，下蔬菜丁炒熟。",
      "加米饭翻炒，放菠萝和鸡蛋，盐调味。"
    ],
    "tip": "菠萝最后放，保持酸甜果香和脆嫩口感。"
  },
  {
    "id": "r70",
    "name": "牛油果鸡蛋沙拉",
    "emoji": "🥗",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "牛油果",
        "amount": "1个"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      },
      {
        "name": "生菜",
        "amount": "100g"
      },
      {
        "name": "西红柿",
        "amount": "1个"
      }
    ],
    "staples": [
      {
        "name": "柠檬汁",
        "amount": "1勺"
      }
    ],
    "taste": [
      "清淡",
      "酸辣"
    ],
    "goals": [
      "减脂",
      "增肌",
      "素食"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 365,
      "protein": 14,
      "carb": 14,
      "fat": 28
    },
    "steps": [
      "鸡蛋煮熟切块，牛油果切丁。",
      "生菜撕片，西红柿切块。",
      "所有材料混合，淋柠檬汁和橄榄油。"
    ],
    "tip": "牛油果切后淋柠檬汁，可防止氧化变黑。"
  },
  {
    "id": "r71",
    "name": "蒜蓉粉丝娃娃菜",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#e7f3e2,#cbe6c2)",
    "ingredients": [
      {
        "name": "白菜",
        "amount": "1颗"
      },
      {
        "name": "粉丝",
        "amount": "1把"
      },
      {
        "name": "大蒜",
        "amount": "6瓣"
      }
    ],
    "staples": [
      {
        "name": "蒸鱼豉油",
        "amount": "2勺"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "均衡"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 225,
      "protein": 5,
      "carb": 42,
      "fat": 4
    },
    "steps": [
      "粉丝泡软铺盘底，娃娃菜切条摆上。",
      "蒜末炒香铺在菜上。",
      "蒸 8 分钟，淋蒸鱼豉油。"
    ],
    "tip": "粉丝吸饱菜汁和蒜香，是这道菜的灵魂。"
  },
  {
    "id": "r72",
    "name": "全麦鸡蛋三明治",
    "emoji": "🍞",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "全麦面包",
        "amount": "4片"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      },
      {
        "name": "生菜",
        "amount": "50g"
      },
      {
        "name": "西红柿",
        "amount": "1个"
      }
    ],
    "staples": [
      {
        "name": "沙拉酱",
        "amount": "少许"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 355,
      "protein": 18,
      "carb": 42,
      "fat": 13
    },
    "steps": [
      "鸡蛋煎熟，西红柿切片。",
      "面包片抹薄薄一层沙拉酱。",
      "依次铺生菜、鸡蛋、西红柿，盖上另一片。"
    ],
    "tip": "用全麦面包升糖更慢，饱腹感更强。"
  },
  {
    "id": "r73",
    "name": "牛奶炖蛋",
    "emoji": "🍳",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "牛奶",
        "amount": "250ml"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [
      {
        "name": "白糖",
        "amount": "1勺"
      }
    ],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "快手",
      "均衡"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 195,
      "protein": 12,
      "carb": 19,
      "fat": 8
    },
    "steps": [
      "蛋液加糖和牛奶搅匀，过筛两遍。",
      "倒入碗中盖保鲜膜。",
      "小火蒸 12 分钟，冷藏后更佳。"
    ],
    "tip": "过筛能去掉泡沫，炖蛋表面才光滑如镜。"
  },
  {
    "id": "r74",
    "name": "小米山药粥",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#eef0fa,#d6dcf4)",
    "ingredients": [
      {
        "name": "小米",
        "amount": "80g"
      },
      {
        "name": "山药",
        "amount": "200g"
      },
      {
        "name": "红枣",
        "amount": "4颗"
      }
    ],
    "staples": [
      {
        "name": "清水",
        "amount": "适量"
      }
    ],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "均衡",
      "减脂"
    ],
    "time": 30,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 215,
      "protein": 6,
      "carb": 46,
      "fat": 2
    },
    "steps": [
      "小米淘洗，山药切小段，红枣去核。",
      "所有材料加水大火煮开。",
      "转小火熬 25 分钟至软烂。"
    ],
    "tip": "山药下锅前泡盐水，不容易氧化变黑。"
  },
  {
    "id": "r75",
    "name": "紫菜蛋花汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "紫菜",
        "amount": "10g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      },
      {
        "name": "葱",
        "amount": "1根"
      }
    ],
    "staples": [
      {
        "name": "香油",
        "amount": "几滴"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 8,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 108,
      "protein": 9,
      "carb": 4,
      "fat": 7
    },
    "steps": [
      "紫菜撕碎放碗底，鸡蛋打散。",
      "水开后淋入蛋液形成蛋花。",
      "冲入紫菜碗，加盐香油撒葱花。"
    ],
    "tip": "蛋液要细细淋入并保持微沸，蛋花才漂亮。"
  },
  {
    "id": "r76",
    "name": "海带排骨汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#eef3e2,#d4e4bd)",
    "ingredients": [
      {
        "name": "海带",
        "amount": "150g"
      },
      {
        "name": "猪肉",
        "amount": "400g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [
      {
        "name": "料酒",
        "amount": "1勺"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "减脂"
    ],
    "time": 55,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 290,
      "protein": 26,
      "carb": 8,
      "fat": 17
    },
    "steps": [
      "排骨焯水，海带泡发切条。",
      "排骨加姜片料酒炖 35 分钟。",
      "下海带再煮 15 分钟，盐调味。"
    ],
    "tip": "海带不要久煮，否则汤会发黏、颜色变深。"
  },
  {
    "id": "r77",
    "name": "蒜蓉粉丝蒸白菜",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "白菜",
        "amount": "300g"
      },
      {
        "name": "粉丝",
        "amount": "1把"
      },
      {
        "name": "大蒜",
        "amount": "5瓣"
      }
    ],
    "staples": [
      {
        "name": "蚝油",
        "amount": "1勺"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 205,
      "protein": 4,
      "carb": 40,
      "fat": 4
    },
    "steps": [
      "粉丝泡软，白菜切段铺盘。",
      "蒜末加蚝油调匀铺在菜上。",
      "上锅蒸 10 分钟即可。"
    ],
    "tip": "白菜帮和叶分层摆放，受热更均匀。"
  },
  {
    "id": "r78",
    "name": "苦瓜炒蛋",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#eef0fa,#d6dcf4)",
    "ingredients": [
      {
        "name": "苦瓜",
        "amount": "1根"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [
      {
        "name": "盐",
        "amount": "适量"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 175,
      "protein": 13,
      "carb": 8,
      "fat": 11
    },
    "steps": [
      "苦瓜切薄片，加盐腌 5 分钟挤去苦水。",
      "鸡蛋打散炒至凝固盛出。",
      "蒜末爆香下苦瓜炒熟，倒回鸡蛋调味。"
    ],
    "tip": "盐腌后冲洗一下，能明显减轻苦味。"
  },
  {
    "id": "r79",
    "name": "丝瓜蛋汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#f7ecd8,#e6d0a8)",
    "ingredients": [
      {
        "name": "丝瓜",
        "amount": "1根"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [
      {
        "name": "香油",
        "amount": "几滴"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 118,
      "protein": 9,
      "carb": 7,
      "fat": 6
    },
    "steps": [
      "丝瓜去皮切滚刀块，鸡蛋打散。",
      "姜片煮水，下丝瓜煮 3 分钟。",
      "淋蛋液成蛋花，盐调味滴香油。"
    ],
    "tip": "丝瓜容易煮烂，下锅后不要久煮。"
  },
  {
    "id": "r80",
    "name": "白萝卜炖牛肉",
    "emoji": "🥕",
    "cover": "linear-gradient(135deg,#fdeaf0,#f5d0dd)",
    "ingredients": [
      {
        "name": "白萝卜",
        "amount": "400g"
      },
      {
        "name": "牛肉",
        "amount": "400g"
      },
      {
        "name": "姜",
        "amount": "4片"
      }
    ],
    "staples": [
      {
        "name": "料酒",
        "amount": "1勺"
      },
      {
        "name": "生抽",
        "amount": "2勺"
      }
    ],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "增肌",
      "均衡"
    ],
    "time": 70,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 365,
      "protein": 34,
      "carb": 14,
      "fat": 19
    },
    "steps": [
      "牛肉切块冷水焯水。",
      "加姜片料酒生抽，小火炖 45 分钟。",
      "下萝卜块再炖 20 分钟，收汁调味。"
    ],
    "tip": "萝卜后放，才不会炖化，还能吸收肉汤鲜味。"
  },
  {
    "id": "r81",
    "name": "芹菜炒香干",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#ffe7d1,#ffd0b0)",
    "ingredients": [
      {
        "name": "芹菜",
        "amount": "250g"
      },
      {
        "name": "豆腐",
        "amount": "150g"
      },
      {
        "name": "胡萝卜",
        "amount": "半根"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "1勺"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 175,
      "protein": 13,
      "carb": 10,
      "fat": 10
    },
    "steps": [
      "芹菜切段焯水 30 秒，香干切条。",
      "香干煎至微黄。",
      "下芹菜胡萝卜快炒，生抽调味。"
    ],
    "tip": "芹菜焯水后更脆，炒制时间也更好控制。"
  },
  {
    "id": "r82",
    "name": "洋葱圈",
    "emoji": "🧅",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "洋葱",
        "amount": "2个"
      },
      {
        "name": "面粉",
        "amount": "80g"
      },
      {
        "name": "鸡蛋",
        "amount": "1个"
      }
    ],
    "staples": [
      {
        "name": "面包糠",
        "amount": "适量"
      },
      {
        "name": "黑胡椒",
        "amount": "适量"
      }
    ],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡"
    ],
    "time": 20,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 315,
      "protein": 9,
      "carb": 42,
      "fat": 12
    },
    "steps": [
      "洋葱切厚圈，分开每圈。",
      "依次裹面粉、蛋液、面包糠。",
      "油温六成热炸至金黄，撒黑胡椒。"
    ],
    "tip": "洋葱圈裹粉前先拍一层干面粉，面糊更牢。"
  },
  {
    "id": "r83",
    "name": "孜然鱿鱼",
    "emoji": "🦑",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "鱿鱼",
        "amount": "300g"
      },
      {
        "name": "洋葱",
        "amount": "半个"
      },
      {
        "name": "干辣椒",
        "amount": "3个"
      }
    ],
    "staples": [
      {
        "name": "孜然粉",
        "amount": "2勺"
      },
      {
        "name": "料酒",
        "amount": "1勺"
      }
    ],
    "taste": [
      "香辣",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 185,
      "protein": 28,
      "carb": 8,
      "fat": 5
    },
    "steps": [
      "鱿鱼切圈焯水 10 秒捞出。",
      "热油爆香干辣椒和洋葱。",
      "下鱿鱼大火翻炒，加孜然粉盐调味。"
    ],
    "tip": "鱿鱼焯水时间一定要短，久了会又硬又韧。"
  },
  {
    "id": "r84",
    "name": "孜然土豆片",
    "emoji": "🥔",
    "cover": "linear-gradient(135deg,#fff1d6,#ffe3a8)",
    "ingredients": [
      {
        "name": "土豆",
        "amount": "2个"
      },
      {
        "name": "洋葱",
        "amount": "半个"
      },
      {
        "name": "干辣椒",
        "amount": "2个"
      }
    ],
    "staples": [
      {
        "name": "孜然粉",
        "amount": "2勺"
      }
    ],
    "taste": [
      "香辣",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 235,
      "protein": 5,
      "carb": 36,
      "fat": 8
    },
    "steps": [
      "土豆切厚片，泡水去淀粉后沥干。",
      "煎至两面金黄。",
      "加干辣椒洋葱孜然粉翻炒调味。"
    ],
    "tip": "土豆片泡水后煎出来更脆，也不易粘锅。"
  },
  {
    "id": "r85",
    "name": "姜丝炒肉",
    "emoji": "🍖",
    "cover": "linear-gradient(135deg,#fff0e6,#ffdcc4)",
    "ingredients": [
      {
        "name": "猪肉",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "30g"
      },
      {
        "name": "青椒",
        "amount": "1个"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "2勺"
      },
      {
        "name": "料酒",
        "amount": "1勺"
      }
    ],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "增肌",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 295,
      "protein": 23,
      "carb": 8,
      "fat": 19
    },
    "steps": [
      "猪肉切丝，加生抽料酒淀粉腌 10 分钟。",
      "姜切丝，青椒切丝。",
      "热油滑炒肉丝，下姜丝青椒翻匀。"
    ],
    "tip": "姜丝切细些，既能去腥又能提香。"
  },
  {
    "id": "r86",
    "name": "凉拌海带丝",
    "emoji": "🌊",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "海带",
        "amount": "200g"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      },
      {
        "name": "胡萝卜",
        "amount": "半根"
      }
    ],
    "staples": [
      {
        "name": "醋",
        "amount": "2勺"
      },
      {
        "name": "香油",
        "amount": "几滴"
      }
    ],
    "taste": [
      "酸辣",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 92,
      "protein": 3,
      "carb": 12,
      "fat": 4
    },
    "steps": [
      "海带泡发切细丝，焯水 2 分钟。",
      "胡萝卜切丝，蒜切末。",
      "加醋生抽香油拌匀，冷藏后更爽口。"
    ],
    "tip": "海带焯水后过凉水，口感更脆。"
  },
  {
    "id": "r87",
    "name": "芋头排骨煲",
    "emoji": "🍖",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "芋头",
        "amount": "300g"
      },
      {
        "name": "猪肉",
        "amount": "350g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "2勺"
      },
      {
        "name": "蚝油",
        "amount": "1勺"
      }
    ],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 50,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 455,
      "protein": 28,
      "carb": 28,
      "fat": 26
    },
    "steps": [
      "排骨焯水，芋头切块。",
      "排骨加姜片炖 30 分钟。",
      "下芋头加生抽蚝油，焖 15 分钟收汁。"
    ],
    "tip": "芋头要等排骨炖软后再放，否则会化在汤里。"
  },
  {
    "id": "r88",
    "name": "草莓核桃酸奶碗",
    "emoji": "🍓",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "草莓",
        "amount": "150g"
      },
      {
        "name": "酸奶",
        "amount": "200g"
      },
      {
        "name": "核桃",
        "amount": "20g"
      }
    ],
    "staples": [
      {
        "name": "蜂蜜",
        "amount": "少许"
      }
    ],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 240,
      "protein": 8,
      "carb": 22,
      "fat": 14
    },
    "steps": [
      "草莓洗净切半，核桃掰碎。",
      "碗中铺酸奶。",
      "摆上草莓核桃，淋少许蜂蜜。"
    ],
    "tip": "核桃提供优质脂肪，加少量即可，别放太多。"
  },
  {
    "id": "r89",
    "name": "蛤蜊豆腐汤",
    "emoji": "🍲",
    "cover": "linear-gradient(135deg,#e7f3e2,#cbe6c2)",
    "ingredients": [
      {
        "name": "蛤蜊",
        "amount": "300g"
      },
      {
        "name": "豆腐",
        "amount": "1盒"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [
      {
        "name": "料酒",
        "amount": "1勺"
      },
      {
        "name": "香油",
        "amount": "几滴"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 165,
      "protein": 22,
      "carb": 5,
      "fat": 7
    },
    "steps": [
      "蛤蜊吐沙洗净，豆腐切块。",
      "姜片煮水，下豆腐煮 5 分钟。",
      "加蛤蜊煮至开口，盐调味滴香油。"
    ],
    "tip": "蛤蜊开口即熟，久煮肉质会变老。"
  },
  {
    "id": "r90",
    "name": "羊肉萝卜汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#eef0fa,#d6dcf4)",
    "ingredients": [
      {
        "name": "羊肉",
        "amount": "350g"
      },
      {
        "name": "白萝卜",
        "amount": "400g"
      },
      {
        "name": "姜",
        "amount": "4片"
      }
    ],
    "staples": [
      {
        "name": "料酒",
        "amount": "1勺"
      },
      {
        "name": "葱",
        "amount": "1根"
      }
    ],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "增肌",
      "均衡"
    ],
    "time": 75,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 390,
      "protein": 32,
      "carb": 12,
      "fat": 24
    },
    "steps": [
      "羊肉切块冷水焯水去浮沫。",
      "加姜片料酒，小火炖 50 分钟。",
      "下萝卜块再炖 20 分钟，撒葱花调味。"
    ],
    "tip": "炖羊肉时不要过早加盐，否则肉质容易发硬。"
  },
  {
    "id": "r91",
    "name": "青菜肉丝米粉",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#eaf3dd,#cfe3b6)",
    "ingredients": [
      {
        "name": "米粉",
        "amount": "200g"
      },
      {
        "name": "猪肉",
        "amount": "120g"
      },
      {
        "name": "白菜",
        "amount": "150g"
      },
      {
        "name": "香菇",
        "amount": "4朵"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "2勺"
      },
      {
        "name": "葱花",
        "amount": "少许"
      }
    ],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 465,
      "protein": 20,
      "carb": 68,
      "fat": 13
    },
    "steps": [
      "米粉温水泡软，肉丝加生抽淀粉腌 10 分钟。",
      "热油滑炒肉丝，下香菇白菜炒软。",
      "加水煮开，下米粉煮 3 分钟，调味撒葱花。"
    ],
    "tip": "米粉提前泡软，下锅后煮 3 分钟即可，久煮易断。"
  },
  {
    "id": "r92",
    "name": "番茄鸡蛋米粉",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#f3efe0,#e2dbc0)",
    "ingredients": [
      {
        "name": "米粉",
        "amount": "200g"
      },
      {
        "name": "西红柿",
        "amount": "2个"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [
      {
        "name": "葱花",
        "amount": "少许"
      },
      {
        "name": "白糖",
        "amount": "1小勺"
      }
    ],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "快手",
      "均衡"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 420,
      "protein": 14,
      "carb": 70,
      "fat": 10
    },
    "steps": [
      "米粉泡软，番茄切块，鸡蛋打散。",
      "蛋液炒凝固盛出，番茄炒出沙汁。",
      "加水煮开下米粉煮 3 分钟，倒回鸡蛋调味。"
    ],
    "tip": "番茄加少许白糖能中和酸味，汤底更鲜。"
  },
  {
    "id": "r93",
    "name": "牛肉米线",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "米线",
        "amount": "200g"
      },
      {
        "name": "牛肉",
        "amount": "150g"
      },
      {
        "name": "豆芽",
        "amount": "100g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "2勺"
      },
      {
        "name": "料酒",
        "amount": "1勺"
      }
    ],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "增肌",
      "均衡"
    ],
    "time": 25,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 510,
      "protein": 32,
      "carb": 72,
      "fat": 12
    },
    "steps": [
      "牛肉切片加生抽料酒淀粉腌 15 分钟。",
      "米线泡软，姜片煮水成汤底。",
      "下米线煮 3 分钟，加牛肉片烫熟，放豆芽调味。"
    ],
    "tip": "牛肉片最后下锅，烫至变色即可，久煮会老。"
  },
  {
    "id": "r94",
    "name": "酸辣米粉",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "米粉",
        "amount": "200g"
      },
      {
        "name": "胡萝卜",
        "amount": "半根"
      },
      {
        "name": "豆芽",
        "amount": "100g"
      },
      {
        "name": "干辣椒",
        "amount": "3个"
      }
    ],
    "staples": [
      {
        "name": "醋",
        "amount": "2勺"
      },
      {
        "name": "生抽",
        "amount": "1勺"
      }
    ],
    "taste": [
      "酸辣",
      "香辣"
    ],
    "goals": [
      "素食",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 425,
      "protein": 8,
      "carb": 80,
      "fat": 8
    },
    "steps": [
      "米粉泡软，胡萝卜切丝，豆芽洗净。",
      "干辣椒爆香，下蔬菜炒断生。",
      "加水和米粉煮 3 分钟，加醋生抽调味。"
    ],
    "tip": "醋分两次加，出锅前再补一点，酸味更立体。"
  },
  {
    "id": "r95",
    "name": "干炒河粉",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "河粉",
        "amount": "250g"
      },
      {
        "name": "牛肉",
        "amount": "120g"
      },
      {
        "name": "豆芽",
        "amount": "100g"
      },
      {
        "name": "鸡蛋",
        "amount": "1个"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "2勺"
      },
      {
        "name": "蚝油",
        "amount": "1勺"
      }
    ],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 540,
      "protein": 24,
      "carb": 78,
      "fat": 16
    },
    "steps": [
      "河粉抖散，牛肉切片腌制，鸡蛋打散。",
      "热锅炒蛋盛出，下牛肉滑炒变色。",
      "加河粉豆芽大火快炒，生抽蚝油调味。"
    ],
    "tip": "河粉易碎，用锅铲轻推翻炒，不要大力搅动。"
  },
  {
    "id": "r96",
    "name": "青菜年糕汤",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "年糕",
        "amount": "200g"
      },
      {
        "name": "白菜",
        "amount": "200g"
      },
      {
        "name": "香菇",
        "amount": "5朵"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "1勺"
      },
      {
        "name": "香油",
        "amount": "几滴"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "均衡"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 385,
      "protein": 8,
      "carb": 82,
      "fat": 3
    },
    "steps": [
      "年糕切片，白菜切段，香菇切片。",
      "香菇爆香，加水煮开。",
      "下年糕和白菜煮至年糕变软，调味滴香油。"
    ],
    "tip": "年糕煮到用筷子能轻松戳透即可，软糯不糊。"
  },
  {
    "id": "r97",
    "name": "韩式炒年糕",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "年糕",
        "amount": "250g"
      },
      {
        "name": "白菜",
        "amount": "150g"
      },
      {
        "name": "洋葱",
        "amount": "半个"
      },
      {
        "name": "胡萝卜",
        "amount": "半根"
      }
    ],
    "staples": [
      {
        "name": "韩式辣酱",
        "amount": "2勺"
      },
      {
        "name": "白糖",
        "amount": "1勺"
      }
    ],
    "taste": [
      "香辣",
      "甜口"
    ],
    "goals": [
      "素食",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 455,
      "protein": 7,
      "carb": 92,
      "fat": 6
    },
    "steps": [
      "年糕温水泡软，蔬菜切丝。",
      "锅中加水，放辣酱和糖煮开。",
      "下年糕和蔬菜，中火煮至酱汁浓稠裹住年糕。"
    ],
    "tip": "年糕泡软后再煮，不易粘锅，酱汁更容易挂住。"
  },
  {
    "id": "r98",
    "name": "鸡肉米线",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "米线",
        "amount": "200g"
      },
      {
        "name": "鸡肉",
        "amount": "150g"
      },
      {
        "name": "香菇",
        "amount": "5朵"
      },
      {
        "name": "白菜",
        "amount": "100g"
      }
    ],
    "staples": [
      {
        "name": "生抽",
        "amount": "2勺"
      },
      {
        "name": "姜丝",
        "amount": "少许"
      }
    ],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "增肌"
    ],
    "time": 25,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 460,
      "protein": 31,
      "carb": 70,
      "fat": 8
    },
    "steps": [
      "鸡肉切片加生抽姜丝腌 15 分钟。",
      "米线泡软，香菇煮水成鲜汤底。",
      "下米线煮 3 分钟，加鸡片和青菜烫熟调味。"
    ],
    "tip": "香菇水做汤底鲜味足，无需额外加味精。"
  },
  {
    "id": "r99",
    "name": "蒜蓉菠菜",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "菠菜",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "4瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 155,
      "protein": 8,
      "carb": 16,
      "fat": 7
    },
    "steps": [
      "菠菜洗净切好，沥干水分。",
      "热油爆香蒜末，下菠菜大火翻炒。",
      "加盐和少许蚝油调味，炒匀出锅。"
    ],
    "tip": "蒜末先爆香，香味才能充分释放。"
  },
  {
    "id": "r100",
    "name": "蒜蓉生菜",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#fdeaf0,#f5d0dd)",
    "ingredients": [
      {
        "name": "生菜",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "4瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 135,
      "protein": 3,
      "carb": 13,
      "fat": 7
    },
    "steps": [
      "生菜洗净切好，沥干水分。",
      "热油爆香蒜末，下生菜大火翻炒。",
      "加盐和少许蚝油调味，炒匀出锅。"
    ],
    "tip": "蒜末先爆香，香味才能充分释放。"
  },
  {
    "id": "r101",
    "name": "蒜蓉菜花",
    "emoji": "🥦",
    "cover": "linear-gradient(135deg,#eef0fa,#d6dcf4)",
    "ingredients": [
      {
        "name": "菜花",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "4瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 155,
      "protein": 6,
      "carb": 18,
      "fat": 7
    },
    "steps": [
      "菜花洗净切好，沥干水分。",
      "热油爆香蒜末，下菜花大火翻炒。",
      "加盐和少许蚝油调味，炒匀出锅。"
    ],
    "tip": "蒜末先爆香，香味才能充分释放。"
  },
  {
    "id": "r102",
    "name": "蒜蓉豆芽",
    "emoji": "🌱",
    "cover": "linear-gradient(135deg,#f5e6ef,#e5c8dc)",
    "ingredients": [
      {
        "name": "豆芽",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "4瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 140,
      "protein": 6,
      "carb": 13,
      "fat": 7
    },
    "steps": [
      "豆芽洗净切好，沥干水分。",
      "热油爆香蒜末，下豆芽大火翻炒。",
      "加盐和少许蚝油调味，炒匀出锅。"
    ],
    "tip": "蒜末先爆香，香味才能充分释放。"
  },
  {
    "id": "r103",
    "name": "蒜蓉莴笋",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#e9efe6,#d2e0cb)",
    "ingredients": [
      {
        "name": "莴笋",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "4瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 133,
      "protein": 3,
      "carb": 13,
      "fat": 7
    },
    "steps": [
      "莴笋洗净切好，沥干水分。",
      "热油爆香蒜末，下莴笋大火翻炒。",
      "加盐和少许蚝油调味，炒匀出锅。"
    ],
    "tip": "蒜末先爆香，香味才能充分释放。"
  },
  {
    "id": "r104",
    "name": "蒜蓉冬瓜",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#eef0fa,#d6dcf4)",
    "ingredients": [
      {
        "name": "冬瓜",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "4瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 125,
      "protein": 1,
      "carb": 13,
      "fat": 7
    },
    "steps": [
      "冬瓜洗净切好，沥干水分。",
      "热油爆香蒜末，下冬瓜大火翻炒。",
      "加盐和少许蚝油调味，炒匀出锅。"
    ],
    "tip": "蒜末先爆香，香味才能充分释放。"
  },
  {
    "id": "r105",
    "name": "蒜蓉丝瓜",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#f7ecd8,#e6d0a8)",
    "ingredients": [
      {
        "name": "丝瓜",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "4瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 145,
      "protein": 3,
      "carb": 16,
      "fat": 7
    },
    "steps": [
      "丝瓜洗净切好，沥干水分。",
      "热油爆香蒜末，下丝瓜大火翻炒。",
      "加盐和少许蚝油调味，炒匀出锅。"
    ],
    "tip": "蒜末先爆香，香味才能充分释放。"
  },
  {
    "id": "r106",
    "name": "蒜蓉白菜",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#f3efe0,#e2dbc0)",
    "ingredients": [
      {
        "name": "白菜",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "4瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 138,
      "protein": 3,
      "carb": 13,
      "fat": 7
    },
    "steps": [
      "白菜洗净切好，沥干水分。",
      "热油爆香蒜末，下白菜大火翻炒。",
      "加盐和少许蚝油调味，炒匀出锅。"
    ],
    "tip": "蒜末先爆香，香味才能充分释放。"
  },
  {
    "id": "r107",
    "name": "蒜蓉木耳",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#e9efe6,#d2e0cb)",
    "ingredients": [
      {
        "name": "木耳",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "4瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 163,
      "protein": 3,
      "carb": 21,
      "fat": 7
    },
    "steps": [
      "木耳洗净切好，沥干水分。",
      "热油爆香蒜末，下木耳大火翻炒。",
      "加盐和少许蚝油调味，炒匀出锅。"
    ],
    "tip": "蒜末先爆香，香味才能充分释放。"
  },
  {
    "id": "r108",
    "name": "蒜蓉芦笋",
    "emoji": "🌿",
    "cover": "linear-gradient(135deg,#e8f2f7,#cfe3ef)",
    "ingredients": [
      {
        "name": "芦笋",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "4瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 150,
      "protein": 8,
      "carb": 16,
      "fat": 7
    },
    "steps": [
      "芦笋洗净切好，沥干水分。",
      "热油爆香蒜末，下芦笋大火翻炒。",
      "加盐和少许蚝油调味，炒匀出锅。"
    ],
    "tip": "蒜末先爆香，香味才能充分释放。"
  },
  {
    "id": "r109",
    "name": "蒜蓉豌豆",
    "emoji": "🫛",
    "cover": "linear-gradient(135deg,#fdeaf0,#f5d0dd)",
    "ingredients": [
      {
        "name": "豌豆",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "4瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 298,
      "protein": 13,
      "carb": 53,
      "fat": 7
    },
    "steps": [
      "豌豆洗净切好，沥干水分。",
      "热油爆香蒜末，下豌豆大火翻炒。",
      "加盐和少许蚝油调味，炒匀出锅。"
    ],
    "tip": "蒜末先爆香，香味才能充分释放。"
  },
  {
    "id": "r110",
    "name": "蒜蓉山药",
    "emoji": "🥔",
    "cover": "linear-gradient(135deg,#e9efe6,#d2e0cb)",
    "ingredients": [
      {
        "name": "山药",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "4瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 238,
      "protein": 6,
      "carb": 36,
      "fat": 7
    },
    "steps": [
      "山药洗净切好，沥干水分。",
      "热油爆香蒜末，下山药大火翻炒。",
      "加盐和少许蚝油调味，炒匀出锅。"
    ],
    "tip": "蒜末先爆香，香味才能充分释放。"
  },
  {
    "id": "r111",
    "name": "蒜蓉秋葵",
    "emoji": "🌿",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "秋葵",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "4瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 178,
      "protein": 6,
      "carb": 23,
      "fat": 7
    },
    "steps": [
      "秋葵洗净切好，沥干水分。",
      "热油爆香蒜末，下秋葵大火翻炒。",
      "加盐和少许蚝油调味，炒匀出锅。"
    ],
    "tip": "蒜末先爆香，香味才能充分释放。"
  },
  {
    "id": "r112",
    "name": "蒜蓉莲藕",
    "emoji": "🪷",
    "cover": "linear-gradient(135deg,#f7ecd8,#e6d0a8)",
    "ingredients": [
      {
        "name": "莲藕",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "4瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 280,
      "protein": 6,
      "carb": 48,
      "fat": 7
    },
    "steps": [
      "莲藕洗净切好，沥干水分。",
      "热油爆香蒜末，下莲藕大火翻炒。",
      "加盐和少许蚝油调味，炒匀出锅。"
    ],
    "tip": "蒜末先爆香，香味才能充分释放。"
  },
  {
    "id": "r113",
    "name": "清炒菠菜",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "菠菜",
        "amount": "280g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 152,
      "protein": 9,
      "carb": 15,
      "fat": 7
    },
    "steps": [
      "菠菜洗净切好，沥干水分。",
      "热锅下油，下菠菜大火快炒。",
      "加盐调味，炒匀出锅。"
    ],
    "tip": "大火快炒能保持蔬菜的脆嫩与翠绿。"
  },
  {
    "id": "r114",
    "name": "清炒豆芽",
    "emoji": "🌱",
    "cover": "linear-gradient(135deg,#edf2dc,#d9e5bd)",
    "ingredients": [
      {
        "name": "豆芽",
        "amount": "280g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 136,
      "protein": 6,
      "carb": 12,
      "fat": 7
    },
    "steps": [
      "豆芽洗净切好，沥干水分。",
      "热锅下油，下豆芽大火快炒。",
      "加盐调味，炒匀出锅。"
    ],
    "tip": "大火快炒能保持蔬菜的脆嫩与翠绿。"
  },
  {
    "id": "r115",
    "name": "清炒莴笋",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "莴笋",
        "amount": "280g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 127,
      "protein": 3,
      "carb": 12,
      "fat": 7
    },
    "steps": [
      "莴笋洗净切好，沥干水分。",
      "热锅下油，下莴笋大火快炒。",
      "加盐调味，炒匀出锅。"
    ],
    "tip": "大火快炒能保持蔬菜的脆嫩与翠绿。"
  },
  {
    "id": "r116",
    "name": "清炒秋葵",
    "emoji": "🌿",
    "cover": "linear-gradient(135deg,#f5e6ef,#e5c8dc)",
    "ingredients": [
      {
        "name": "秋葵",
        "amount": "280g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 178,
      "protein": 6,
      "carb": 23,
      "fat": 7
    },
    "steps": [
      "秋葵洗净切好，沥干水分。",
      "热锅下油，下秋葵大火快炒。",
      "加盐调味，炒匀出锅。"
    ],
    "tip": "大火快炒能保持蔬菜的脆嫩与翠绿。"
  },
  {
    "id": "r117",
    "name": "清炒芦笋",
    "emoji": "🌿",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "芦笋",
        "amount": "280g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 147,
      "protein": 9,
      "carb": 15,
      "fat": 7
    },
    "steps": [
      "芦笋洗净切好，沥干水分。",
      "热锅下油，下芦笋大火快炒。",
      "加盐调味，炒匀出锅。"
    ],
    "tip": "大火快炒能保持蔬菜的脆嫩与翠绿。"
  },
  {
    "id": "r118",
    "name": "清炒豌豆",
    "emoji": "🫛",
    "cover": "linear-gradient(135deg,#eee3f5,#d7c3ec)",
    "ingredients": [
      {
        "name": "豌豆",
        "amount": "280g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 312,
      "protein": 14,
      "carb": 57,
      "fat": 7
    },
    "steps": [
      "豌豆洗净切好，沥干水分。",
      "热锅下油，下豌豆大火快炒。",
      "加盐调味，炒匀出锅。"
    ],
    "tip": "大火快炒能保持蔬菜的脆嫩与翠绿。"
  },
  {
    "id": "r119",
    "name": "清炒丝瓜",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "丝瓜",
        "amount": "280g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 141,
      "protein": 3,
      "carb": 15,
      "fat": 7
    },
    "steps": [
      "丝瓜洗净切好，沥干水分。",
      "热锅下油，下丝瓜大火快炒。",
      "加盐调味，炒匀出锅。"
    ],
    "tip": "大火快炒能保持蔬菜的脆嫩与翠绿。"
  },
  {
    "id": "r120",
    "name": "清炒冬瓜",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "冬瓜",
        "amount": "280g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 119,
      "protein": 0,
      "carb": 12,
      "fat": 7
    },
    "steps": [
      "冬瓜洗净切好，沥干水分。",
      "热锅下油，下冬瓜大火快炒。",
      "加盐调味，炒匀出锅。"
    ],
    "tip": "大火快炒能保持蔬菜的脆嫩与翠绿。"
  },
  {
    "id": "r121",
    "name": "清炒白菜",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "白菜",
        "amount": "280g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 133,
      "protein": 3,
      "carb": 12,
      "fat": 7
    },
    "steps": [
      "白菜洗净切好，沥干水分。",
      "热锅下油，下白菜大火快炒。",
      "加盐调味，炒匀出锅。"
    ],
    "tip": "大火快炒能保持蔬菜的脆嫩与翠绿。"
  },
  {
    "id": "r122",
    "name": "清炒菜花",
    "emoji": "🥦",
    "cover": "linear-gradient(135deg,#f5e6ef,#e5c8dc)",
    "ingredients": [
      {
        "name": "菜花",
        "amount": "280g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 152,
      "protein": 6,
      "carb": 17,
      "fat": 7
    },
    "steps": [
      "菜花洗净切好，沥干水分。",
      "热锅下油，下菜花大火快炒。",
      "加盐调味，炒匀出锅。"
    ],
    "tip": "大火快炒能保持蔬菜的脆嫩与翠绿。"
  },
  {
    "id": "r123",
    "name": "清炒金针菇",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#f5e6ef,#e5c8dc)",
    "ingredients": [
      {
        "name": "金针菇",
        "amount": "280g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 175,
      "protein": 6,
      "carb": 20,
      "fat": 7
    },
    "steps": [
      "金针菇洗净切好，沥干水分。",
      "热锅下油，下金针菇大火快炒。",
      "加盐调味，炒匀出锅。"
    ],
    "tip": "大火快炒能保持蔬菜的脆嫩与翠绿。"
  },
  {
    "id": "r124",
    "name": "清炒莲藕",
    "emoji": "🪷",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "莲藕",
        "amount": "280g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 292,
      "protein": 6,
      "carb": 51,
      "fat": 7
    },
    "steps": [
      "莲藕洗净切好，沥干水分。",
      "热锅下油，下莲藕大火快炒。",
      "加盐调味，炒匀出锅。"
    ],
    "tip": "大火快炒能保持蔬菜的脆嫩与翠绿。"
  },
  {
    "id": "r125",
    "name": "清炒山药",
    "emoji": "🥔",
    "cover": "linear-gradient(135deg,#ffe7d1,#ffd0b0)",
    "ingredients": [
      {
        "name": "山药",
        "amount": "280g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 245,
      "protein": 6,
      "carb": 37,
      "fat": 7
    },
    "steps": [
      "山药洗净切好，沥干水分。",
      "热锅下油，下山药大火快炒。",
      "加盐调味，炒匀出锅。"
    ],
    "tip": "大火快炒能保持蔬菜的脆嫩与翠绿。"
  },
  {
    "id": "r126",
    "name": "清炒芹菜",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#fff0e6,#ffdcc4)",
    "ingredients": [
      {
        "name": "芹菜",
        "amount": "280g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 130,
      "protein": 3,
      "carb": 12,
      "fat": 7
    },
    "steps": [
      "芹菜洗净切好，沥干水分。",
      "热锅下油，下芹菜大火快炒。",
      "加盐调味，炒匀出锅。"
    ],
    "tip": "大火快炒能保持蔬菜的脆嫩与翠绿。"
  },
  {
    "id": "r127",
    "name": "青椒炒蛋",
    "emoji": "🫑",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "青椒",
        "amount": "180g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "快手",
      "均衡"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 326,
      "protein": 21,
      "carb": 11,
      "fat": 21
    },
    "steps": [
      "鸡蛋加盐打散，青椒切好。",
      "蛋液炒至凝固盛出。",
      "下青椒炒熟，倒回鸡蛋翻炒均匀。"
    ],
    "tip": "蛋液里加一小勺水，炒出来更嫩滑。"
  },
  {
    "id": "r128",
    "name": "黄瓜炒蛋",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#eef3e2,#d4e4bd)",
    "ingredients": [
      {
        "name": "黄瓜",
        "amount": "180g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "快手",
      "均衡"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 315,
      "protein": 21,
      "carb": 7,
      "fat": 21
    },
    "steps": [
      "鸡蛋加盐打散，黄瓜切好。",
      "蛋液炒至凝固盛出。",
      "下黄瓜炒熟，倒回鸡蛋翻炒均匀。"
    ],
    "tip": "蛋液里加一小勺水，炒出来更嫩滑。"
  },
  {
    "id": "r129",
    "name": "芹菜炒蛋",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#eaf3dd,#cfe3b6)",
    "ingredients": [
      {
        "name": "芹菜",
        "amount": "180g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "快手",
      "均衡"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 315,
      "protein": 21,
      "carb": 7,
      "fat": 21
    },
    "steps": [
      "鸡蛋加盐打散，芹菜切好。",
      "蛋液炒至凝固盛出。",
      "下芹菜炒熟，倒回鸡蛋翻炒均匀。"
    ],
    "tip": "蛋液里加一小勺水，炒出来更嫩滑。"
  },
  {
    "id": "r130",
    "name": "菠菜炒蛋",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "菠菜",
        "amount": "180g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "快手",
      "均衡"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 329,
      "protein": 25,
      "carb": 9,
      "fat": 21
    },
    "steps": [
      "鸡蛋加盐打散，菠菜切好。",
      "蛋液炒至凝固盛出。",
      "下菠菜炒熟，倒回鸡蛋翻炒均匀。"
    ],
    "tip": "蛋液里加一小勺水，炒出来更嫩滑。"
  },
  {
    "id": "r131",
    "name": "豆芽炒蛋",
    "emoji": "🌱",
    "cover": "linear-gradient(135deg,#f7e7ee,#e9cbd9)",
    "ingredients": [
      {
        "name": "豆芽",
        "amount": "180g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "快手",
      "均衡"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 318,
      "protein": 23,
      "carb": 7,
      "fat": 21
    },
    "steps": [
      "鸡蛋加盐打散，豆芽切好。",
      "蛋液炒至凝固盛出。",
      "下豆芽炒熟，倒回鸡蛋翻炒均匀。"
    ],
    "tip": "蛋液里加一小勺水，炒出来更嫩滑。"
  },
  {
    "id": "r132",
    "name": "菜花炒蛋",
    "emoji": "🥦",
    "cover": "linear-gradient(135deg,#f7ecd8,#e6d0a8)",
    "ingredients": [
      {
        "name": "菜花",
        "amount": "180g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "快手",
      "均衡"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 329,
      "protein": 23,
      "carb": 11,
      "fat": 21
    },
    "steps": [
      "鸡蛋加盐打散，菜花切好。",
      "蛋液炒至凝固盛出。",
      "下菜花炒熟，倒回鸡蛋翻炒均匀。"
    ],
    "tip": "蛋液里加一小勺水，炒出来更嫩滑。"
  },
  {
    "id": "r133",
    "name": "莴笋炒蛋",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "莴笋",
        "amount": "180g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "快手",
      "均衡"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 313,
      "protein": 21,
      "carb": 7,
      "fat": 21
    },
    "steps": [
      "鸡蛋加盐打散，莴笋切好。",
      "蛋液炒至凝固盛出。",
      "下莴笋炒熟，倒回鸡蛋翻炒均匀。"
    ],
    "tip": "蛋液里加一小勺水，炒出来更嫩滑。"
  },
  {
    "id": "r134",
    "name": "丝瓜炒蛋",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "丝瓜",
        "amount": "180g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "快手",
      "均衡"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 322,
      "protein": 21,
      "carb": 9,
      "fat": 21
    },
    "steps": [
      "鸡蛋加盐打散，丝瓜切好。",
      "蛋液炒至凝固盛出。",
      "下丝瓜炒熟，倒回鸡蛋翻炒均匀。"
    ],
    "tip": "蛋液里加一小勺水，炒出来更嫩滑。"
  },
  {
    "id": "r135",
    "name": "秋葵炒蛋",
    "emoji": "🌿",
    "cover": "linear-gradient(135deg,#e9efe6,#d2e0cb)",
    "ingredients": [
      {
        "name": "秋葵",
        "amount": "180g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "快手",
      "均衡"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 345,
      "protein": 23,
      "carb": 14,
      "fat": 21
    },
    "steps": [
      "鸡蛋加盐打散，秋葵切好。",
      "蛋液炒至凝固盛出。",
      "下秋葵炒熟，倒回鸡蛋翻炒均匀。"
    ],
    "tip": "蛋液里加一小勺水，炒出来更嫩滑。"
  },
  {
    "id": "r136",
    "name": "芦笋炒蛋",
    "emoji": "🌿",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "芦笋",
        "amount": "180g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "快手",
      "均衡"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 326,
      "protein": 25,
      "carb": 9,
      "fat": 21
    },
    "steps": [
      "鸡蛋加盐打散，芦笋切好。",
      "蛋液炒至凝固盛出。",
      "下芦笋炒熟，倒回鸡蛋翻炒均匀。"
    ],
    "tip": "蛋液里加一小勺水，炒出来更嫩滑。"
  },
  {
    "id": "r137",
    "name": "豌豆炒蛋",
    "emoji": "🫛",
    "cover": "linear-gradient(135deg,#f7ecd8,#e6d0a8)",
    "ingredients": [
      {
        "name": "豌豆",
        "amount": "180g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "快手",
      "均衡"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 432,
      "protein": 29,
      "carb": 36,
      "fat": 21
    },
    "steps": [
      "鸡蛋加盐打散，豌豆切好。",
      "蛋液炒至凝固盛出。",
      "下豌豆炒熟，倒回鸡蛋翻炒均匀。"
    ],
    "tip": "蛋液里加一小勺水，炒出来更嫩滑。"
  },
  {
    "id": "r138",
    "name": "香菇炒蛋",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#f5e6ef,#e5c8dc)",
    "ingredients": [
      {
        "name": "香菇",
        "amount": "180g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "快手",
      "均衡"
    ],
    "time": 12,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 333,
      "protein": 23,
      "carb": 11,
      "fat": 21
    },
    "steps": [
      "鸡蛋加盐打散，香菇切好。",
      "蛋液炒至凝固盛出。",
      "下香菇炒熟，倒回鸡蛋翻炒均匀。"
    ],
    "tip": "蛋液里加一小勺水，炒出来更嫩滑。"
  },
  {
    "id": "r139",
    "name": "白菜炒肉片",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#eef3e2,#d4e4bd)",
    "ingredients": [
      {
        "name": "白菜",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 435,
      "protein": 33,
      "carb": 9,
      "fat": 28
    },
    "steps": [
      "猪肉切片，加生抽淀粉腌 10 分钟。",
      "热油滑炒肉片变色盛出。",
      "下白菜炒熟，倒回肉片调味翻匀。"
    ],
    "tip": "肉片腌制时加一点油，下锅更滑嫩不粘。"
  },
  {
    "id": "r140",
    "name": "芹菜炒肉片",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "芹菜",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 433,
      "protein": 33,
      "carb": 9,
      "fat": 28
    },
    "steps": [
      "猪肉切片，加生抽淀粉腌 10 分钟。",
      "热油滑炒肉片变色盛出。",
      "下芹菜炒熟，倒回肉片调味翻匀。"
    ],
    "tip": "肉片腌制时加一点油，下锅更滑嫩不粘。"
  },
  {
    "id": "r141",
    "name": "莴笋炒肉片",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#fff0e6,#ffdcc4)",
    "ingredients": [
      {
        "name": "莴笋",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 431,
      "protein": 33,
      "carb": 9,
      "fat": 28
    },
    "steps": [
      "猪肉切片，加生抽淀粉腌 10 分钟。",
      "热油滑炒肉片变色盛出。",
      "下莴笋炒熟，倒回肉片调味翻匀。"
    ],
    "tip": "肉片腌制时加一点油，下锅更滑嫩不粘。"
  },
  {
    "id": "r142",
    "name": "豆芽炒肉片",
    "emoji": "🌱",
    "cover": "linear-gradient(135deg,#eef3e2,#d4e4bd)",
    "ingredients": [
      {
        "name": "豆芽",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 437,
      "protein": 35,
      "carb": 9,
      "fat": 28
    },
    "steps": [
      "猪肉切片，加生抽淀粉腌 10 分钟。",
      "热油滑炒肉片变色盛出。",
      "下豆芽炒熟，倒回肉片调味翻匀。"
    ],
    "tip": "肉片腌制时加一点油，下锅更滑嫩不粘。"
  },
  {
    "id": "r143",
    "name": "菜花炒肉片",
    "emoji": "🥦",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "菜花",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 450,
      "protein": 35,
      "carb": 14,
      "fat": 28
    },
    "steps": [
      "猪肉切片，加生抽淀粉腌 10 分钟。",
      "热油滑炒肉片变色盛出。",
      "下菜花炒熟，倒回肉片调味翻匀。"
    ],
    "tip": "肉片腌制时加一点油，下锅更滑嫩不粘。"
  },
  {
    "id": "r144",
    "name": "西兰花炒肉片",
    "emoji": "🥦",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "西兰花",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 472,
      "protein": 37,
      "carb": 18,
      "fat": 28
    },
    "steps": [
      "猪肉切片，加生抽淀粉腌 10 分钟。",
      "热油滑炒肉片变色盛出。",
      "下西兰花炒熟，倒回肉片调味翻匀。"
    ],
    "tip": "肉片腌制时加一点油，下锅更滑嫩不粘。"
  },
  {
    "id": "r145",
    "name": "香菇炒肉片",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#edf2dc,#d9e5bd)",
    "ingredients": [
      {
        "name": "香菇",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 455,
      "protein": 35,
      "carb": 14,
      "fat": 28
    },
    "steps": [
      "猪肉切片，加生抽淀粉腌 10 分钟。",
      "热油滑炒肉片变色盛出。",
      "下香菇炒熟，倒回肉片调味翻匀。"
    ],
    "tip": "肉片腌制时加一点油，下锅更滑嫩不粘。"
  },
  {
    "id": "r146",
    "name": "木耳炒肉片",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "木耳",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 457,
      "protein": 33,
      "carb": 16,
      "fat": 28
    },
    "steps": [
      "猪肉切片，加生抽淀粉腌 10 分钟。",
      "热油滑炒肉片变色盛出。",
      "下木耳炒熟，倒回肉片调味翻匀。"
    ],
    "tip": "肉片腌制时加一点油，下锅更滑嫩不粘。"
  },
  {
    "id": "r147",
    "name": "金针菇炒肉片",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "金针菇",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 468,
      "protein": 35,
      "carb": 16,
      "fat": 28
    },
    "steps": [
      "猪肉切片，加生抽淀粉腌 10 分钟。",
      "热油滑炒肉片变色盛出。",
      "下金针菇炒熟，倒回肉片调味翻匀。"
    ],
    "tip": "肉片腌制时加一点油，下锅更滑嫩不粘。"
  },
  {
    "id": "r148",
    "name": "洋葱炒肉片",
    "emoji": "🧅",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "洋葱",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 486,
      "protein": 33,
      "carb": 23,
      "fat": 28
    },
    "steps": [
      "猪肉切片，加生抽淀粉腌 10 分钟。",
      "热油滑炒肉片变色盛出。",
      "下洋葱炒熟，倒回肉片调味翻匀。"
    ],
    "tip": "肉片腌制时加一点油，下锅更滑嫩不粘。"
  },
  {
    "id": "r149",
    "name": "冬瓜炒肉片",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#eef3e2,#d4e4bd)",
    "ingredients": [
      {
        "name": "冬瓜",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 424,
      "protein": 30,
      "carb": 9,
      "fat": 28
    },
    "steps": [
      "猪肉切片，加生抽淀粉腌 10 分钟。",
      "热油滑炒肉片变色盛出。",
      "下冬瓜炒熟，倒回肉片调味翻匀。"
    ],
    "tip": "肉片腌制时加一点油，下锅更滑嫩不粘。"
  },
  {
    "id": "r150",
    "name": "丝瓜炒肉片",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#eef3e2,#d4e4bd)",
    "ingredients": [
      {
        "name": "丝瓜",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 442,
      "protein": 33,
      "carb": 12,
      "fat": 28
    },
    "steps": [
      "猪肉切片，加生抽淀粉腌 10 分钟。",
      "热油滑炒肉片变色盛出。",
      "下丝瓜炒熟，倒回肉片调味翻匀。"
    ],
    "tip": "肉片腌制时加一点油，下锅更滑嫩不粘。"
  },
  {
    "id": "r151",
    "name": "苦瓜炒肉片",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#fdeaf0,#f5d0dd)",
    "ingredients": [
      {
        "name": "苦瓜",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 439,
      "protein": 33,
      "carb": 12,
      "fat": 28
    },
    "steps": [
      "猪肉切片，加生抽淀粉腌 10 分钟。",
      "热油滑炒肉片变色盛出。",
      "下苦瓜炒熟，倒回肉片调味翻匀。"
    ],
    "tip": "肉片腌制时加一点油，下锅更滑嫩不粘。"
  },
  {
    "id": "r152",
    "name": "白萝卜炒肉片",
    "emoji": "🥕",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "白萝卜",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 444,
      "protein": 33,
      "carb": 14,
      "fat": 28
    },
    "steps": [
      "猪肉切片，加生抽淀粉腌 10 分钟。",
      "热油滑炒肉片变色盛出。",
      "下白萝卜炒熟，倒回肉片调味翻匀。"
    ],
    "tip": "肉片腌制时加一点油，下锅更滑嫩不粘。"
  },
  {
    "id": "r153",
    "name": "莲藕炒肉片",
    "emoji": "🪷",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "莲藕",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 560,
      "protein": 35,
      "carb": 40,
      "fat": 28
    },
    "steps": [
      "猪肉切片，加生抽淀粉腌 10 分钟。",
      "热油滑炒肉片变色盛出。",
      "下莲藕炒熟，倒回肉片调味翻匀。"
    ],
    "tip": "肉片腌制时加一点油，下锅更滑嫩不粘。"
  },
  {
    "id": "r154",
    "name": "西红柿蛋花汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#fdf0e3,#f2d9bd)",
    "ingredients": [
      {
        "name": "西红柿",
        "amount": "200g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 250,
      "protein": 15,
      "carb": 9,
      "fat": 16
    },
    "steps": [
      "西红柿处理干净切好，鸡蛋打散。",
      "水开后下西红柿煮 3 分钟，淋入蛋液成蛋花。",
      "加盐调味，滴香油出锅。"
    ],
    "tip": "蛋液细细淋入，蛋花才漂亮。"
  },
  {
    "id": "r155",
    "name": "黄瓜蛋花汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "黄瓜",
        "amount": "200g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 246,
      "protein": 15,
      "carb": 7,
      "fat": 16
    },
    "steps": [
      "黄瓜处理干净切好，鸡蛋打散。",
      "水开后下黄瓜煮 3 分钟，淋入蛋液成蛋花。",
      "加盐调味，滴香油出锅。"
    ],
    "tip": "蛋液细细淋入，蛋花才漂亮。"
  },
  {
    "id": "r156",
    "name": "白菜蛋花汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#fdeaf0,#f5d0dd)",
    "ingredients": [
      {
        "name": "白菜",
        "amount": "200g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 248,
      "protein": 15,
      "carb": 7,
      "fat": 16
    },
    "steps": [
      "白菜处理干净切好，鸡蛋打散。",
      "水开后下白菜煮 3 分钟，淋入蛋液成蛋花。",
      "加盐调味，滴香油出锅。"
    ],
    "tip": "蛋液细细淋入，蛋花才漂亮。"
  },
  {
    "id": "r157",
    "name": "冬瓜蛋花汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#fff0e6,#ffdcc4)",
    "ingredients": [
      {
        "name": "冬瓜",
        "amount": "200g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 238,
      "protein": 13,
      "carb": 7,
      "fat": 16
    },
    "steps": [
      "冬瓜处理干净切好，鸡蛋打散。",
      "水开后下冬瓜煮 3 分钟，淋入蛋液成蛋花。",
      "加盐调味，滴香油出锅。"
    ],
    "tip": "蛋液细细淋入，蛋花才漂亮。"
  },
  {
    "id": "r158",
    "name": "豆芽蛋花汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#e7f3e2,#cbe6c2)",
    "ingredients": [
      {
        "name": "豆芽",
        "amount": "200g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 250,
      "protein": 17,
      "carb": 7,
      "fat": 16
    },
    "steps": [
      "豆芽处理干净切好，鸡蛋打散。",
      "水开后下豆芽煮 3 分钟，淋入蛋液成蛋花。",
      "加盐调味，滴香油出锅。"
    ],
    "tip": "蛋液细细淋入，蛋花才漂亮。"
  },
  {
    "id": "r159",
    "name": "玉米蛋花汤",
    "emoji": "🌽",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "玉米",
        "amount": "200g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 438,
      "protein": 21,
      "carb": 45,
      "fat": 18
    },
    "steps": [
      "玉米处理干净切好，鸡蛋打散。",
      "水开后下玉米煮 3 分钟，淋入蛋液成蛋花。",
      "加盐调味，滴香油出锅。"
    ],
    "tip": "蛋液细细淋入，蛋花才漂亮。"
  },
  {
    "id": "r160",
    "name": "香菇蛋花汤",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "香菇",
        "amount": "200g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 266,
      "protein": 17,
      "carb": 11,
      "fat": 16
    },
    "steps": [
      "香菇处理干净切好，鸡蛋打散。",
      "水开后下香菇煮 3 分钟，淋入蛋液成蛋花。",
      "加盐调味，滴香油出锅。"
    ],
    "tip": "蛋液细细淋入，蛋花才漂亮。"
  },
  {
    "id": "r161",
    "name": "丝瓜蛋花汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#fff0e6,#ffdcc4)",
    "ingredients": [
      {
        "name": "丝瓜",
        "amount": "200g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 254,
      "protein": 15,
      "carb": 9,
      "fat": 16
    },
    "steps": [
      "丝瓜处理干净切好，鸡蛋打散。",
      "水开后下丝瓜煮 3 分钟，淋入蛋液成蛋花。",
      "加盐调味，滴香油出锅。"
    ],
    "tip": "蛋液细细淋入，蛋花才漂亮。"
  },
  {
    "id": "r162",
    "name": "白萝卜蛋花汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "白萝卜",
        "amount": "200g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 256,
      "protein": 15,
      "carb": 11,
      "fat": 16
    },
    "steps": [
      "白萝卜处理干净切好，鸡蛋打散。",
      "水开后下白萝卜煮 3 分钟，淋入蛋液成蛋花。",
      "加盐调味，滴香油出锅。"
    ],
    "tip": "蛋液细细淋入，蛋花才漂亮。"
  },
  {
    "id": "r163",
    "name": "白菜豆腐汤",
    "emoji": "🍲",
    "cover": "linear-gradient(135deg,#f3efe0,#e2dbc0)",
    "ingredients": [
      {
        "name": "白菜",
        "amount": "200g"
      },
      {
        "name": "豆腐",
        "amount": "半盒"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "均衡"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 250,
      "protein": 16,
      "carb": 10,
      "fat": 16
    },
    "steps": [
      "白菜切好，豆腐切块。",
      "水开下白菜和豆腐煮 5 分钟。",
      "加盐调味，撒葱花出锅。"
    ],
    "tip": "豆腐下锅后轻推，不易碎。"
  },
  {
    "id": "r164",
    "name": "冬瓜豆腐汤",
    "emoji": "🍲",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "冬瓜",
        "amount": "200g"
      },
      {
        "name": "豆腐",
        "amount": "半盒"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "均衡"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 240,
      "protein": 14,
      "carb": 10,
      "fat": 16
    },
    "steps": [
      "冬瓜切好，豆腐切块。",
      "水开下冬瓜和豆腐煮 5 分钟。",
      "加盐调味，撒葱花出锅。"
    ],
    "tip": "豆腐下锅后轻推，不易碎。"
  },
  {
    "id": "r165",
    "name": "海带豆腐汤",
    "emoji": "🍲",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "海带",
        "amount": "200g"
      },
      {
        "name": "豆腐",
        "amount": "半盒"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "均衡"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 242,
      "protein": 16,
      "carb": 8,
      "fat": 16
    },
    "steps": [
      "海带切好，豆腐切块。",
      "水开下海带和豆腐煮 5 分钟。",
      "加盐调味，撒葱花出锅。"
    ],
    "tip": "豆腐下锅后轻推，不易碎。"
  },
  {
    "id": "r166",
    "name": "香菇豆腐汤",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#fff0e6,#ffdcc4)",
    "ingredients": [
      {
        "name": "香菇",
        "amount": "200g"
      },
      {
        "name": "豆腐",
        "amount": "半盒"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "均衡"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 268,
      "protein": 18,
      "carb": 14,
      "fat": 16
    },
    "steps": [
      "香菇切好，豆腐切块。",
      "水开下香菇和豆腐煮 5 分钟。",
      "加盐调味，撒葱花出锅。"
    ],
    "tip": "豆腐下锅后轻推，不易碎。"
  },
  {
    "id": "r167",
    "name": "紫菜豆腐汤",
    "emoji": "🍲",
    "cover": "linear-gradient(135deg,#ffe7d1,#ffd0b0)",
    "ingredients": [
      {
        "name": "紫菜",
        "amount": "200g"
      },
      {
        "name": "豆腐",
        "amount": "半盒"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "均衡"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 165,
      "protein": 11,
      "carb": 16,
      "fat": 6
    },
    "steps": [
      "紫菜切好，豆腐切块。",
      "水开下紫菜和豆腐煮 5 分钟。",
      "加盐调味，撒葱花出锅。"
    ],
    "tip": "豆腐下锅后轻推，不易碎。"
  },
  {
    "id": "r168",
    "name": "白萝卜豆腐汤",
    "emoji": "🍲",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "白萝卜",
        "amount": "200g"
      },
      {
        "name": "豆腐",
        "amount": "半盒"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "均衡"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 258,
      "protein": 16,
      "carb": 14,
      "fat": 16
    },
    "steps": [
      "白萝卜切好，豆腐切块。",
      "水开下白萝卜和豆腐煮 5 分钟。",
      "加盐调味，撒葱花出锅。"
    ],
    "tip": "豆腐下锅后轻推，不易碎。"
  },
  {
    "id": "r169",
    "name": "西红柿豆腐汤",
    "emoji": "🍲",
    "cover": "linear-gradient(135deg,#fdf0e3,#f2d9bd)",
    "ingredients": [
      {
        "name": "西红柿",
        "amount": "200g"
      },
      {
        "name": "豆腐",
        "amount": "半盒"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "均衡"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 252,
      "protein": 16,
      "carb": 12,
      "fat": 16
    },
    "steps": [
      "西红柿切好，豆腐切块。",
      "水开下西红柿和豆腐煮 5 分钟。",
      "加盐调味，撒葱花出锅。"
    ],
    "tip": "豆腐下锅后轻推，不易碎。"
  },
  {
    "id": "r170",
    "name": "黄瓜豆腐汤",
    "emoji": "🍲",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "黄瓜",
        "amount": "200g"
      },
      {
        "name": "豆腐",
        "amount": "半盒"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "均衡"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 248,
      "protein": 16,
      "carb": 10,
      "fat": 16
    },
    "steps": [
      "黄瓜切好，豆腐切块。",
      "水开下黄瓜和豆腐煮 5 分钟。",
      "加盐调味，撒葱花出锅。"
    ],
    "tip": "豆腐下锅后轻推，不易碎。"
  },
  {
    "id": "r171",
    "name": "豆芽豆腐汤",
    "emoji": "🍲",
    "cover": "linear-gradient(135deg,#eef0fa,#d6dcf4)",
    "ingredients": [
      {
        "name": "豆芽",
        "amount": "200g"
      },
      {
        "name": "豆腐",
        "amount": "半盒"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "均衡"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 252,
      "protein": 18,
      "carb": 10,
      "fat": 16
    },
    "steps": [
      "豆芽切好，豆腐切块。",
      "水开下豆芽和豆腐煮 5 分钟。",
      "加盐调味，撒葱花出锅。"
    ],
    "tip": "豆腐下锅后轻推，不易碎。"
  },
  {
    "id": "r172",
    "name": "玉米豆腐汤",
    "emoji": "🌽",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "玉米",
        "amount": "200g"
      },
      {
        "name": "豆腐",
        "amount": "半盒"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "素食",
      "均衡"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 440,
      "protein": 22,
      "carb": 48,
      "fat": 18
    },
    "steps": [
      "玉米切好，豆腐切块。",
      "水开下玉米和豆腐煮 5 分钟。",
      "加盐调味，撒葱花出锅。"
    ],
    "tip": "豆腐下锅后轻推，不易碎。"
  },
  {
    "id": "r173",
    "name": "白菜肉片汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#eef3e2,#d4e4bd)",
    "ingredients": [
      {
        "name": "白菜",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "增肌",
      "均衡"
    ],
    "time": 20,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 422,
      "protein": 32,
      "carb": 7,
      "fat": 28
    },
    "steps": [
      "猪肉切片加生抽淀粉腌 10 分钟。",
      "白菜切好加水煮开。",
      "下肉片煮至变色，加盐调味。"
    ],
    "tip": "肉片最后下锅，煮至变色即可。"
  },
  {
    "id": "r174",
    "name": "凉拌菠菜",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#e8f2f7,#cfe3ef)",
    "ingredients": [
      {
        "name": "菠菜",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      }
    ],
    "staples": [],
    "taste": [
      "酸辣",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 149,
      "protein": 8,
      "carb": 14,
      "fat": 7
    },
    "steps": [
      "菠菜洗净切好，焯水后过凉水沥干。",
      "蒜末加醋、生抽、香油调成料汁。",
      "料汁淋在菠菜上拌匀，冷藏后更佳。"
    ],
    "tip": "焯水后立刻过凉水，口感更爽脆。"
  },
  {
    "id": "r175",
    "name": "凉拌白菜",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#e7f3e2,#cbe6c2)",
    "ingredients": [
      {
        "name": "白菜",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      }
    ],
    "staples": [],
    "taste": [
      "酸辣",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 131,
      "protein": 3,
      "carb": 12,
      "fat": 7
    },
    "steps": [
      "白菜洗净切好，焯水后过凉水沥干。",
      "蒜末加醋、生抽、香油调成料汁。",
      "料汁淋在白菜上拌匀，冷藏后更佳。"
    ],
    "tip": "焯水后立刻过凉水，口感更爽脆。"
  },
  {
    "id": "r176",
    "name": "凉拌豆芽",
    "emoji": "🌱",
    "cover": "linear-gradient(135deg,#eef3e2,#d4e4bd)",
    "ingredients": [
      {
        "name": "豆芽",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      }
    ],
    "staples": [],
    "taste": [
      "酸辣",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 134,
      "protein": 6,
      "carb": 12,
      "fat": 7
    },
    "steps": [
      "豆芽洗净切好，焯水后过凉水沥干。",
      "蒜末加醋、生抽、香油调成料汁。",
      "料汁淋在豆芽上拌匀，冷藏后更佳。"
    ],
    "tip": "焯水后立刻过凉水，口感更爽脆。"
  },
  {
    "id": "r177",
    "name": "凉拌木耳",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#fdeaf0,#f5d0dd)",
    "ingredients": [
      {
        "name": "木耳",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      }
    ],
    "staples": [],
    "taste": [
      "酸辣",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 156,
      "protein": 3,
      "carb": 19,
      "fat": 7
    },
    "steps": [
      "木耳洗净切好，焯水后过凉水沥干。",
      "蒜末加醋、生抽、香油调成料汁。",
      "料汁淋在木耳上拌匀，冷藏后更佳。"
    ],
    "tip": "焯水后立刻过凉水，口感更爽脆。"
  },
  {
    "id": "r178",
    "name": "凉拌莴笋",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#eef0fa,#d6dcf4)",
    "ingredients": [
      {
        "name": "莴笋",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      }
    ],
    "staples": [],
    "taste": [
      "酸辣",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 126,
      "protein": 3,
      "carb": 12,
      "fat": 7
    },
    "steps": [
      "莴笋洗净切好，焯水后过凉水沥干。",
      "蒜末加醋、生抽、香油调成料汁。",
      "料汁淋在莴笋上拌匀，冷藏后更佳。"
    ],
    "tip": "焯水后立刻过凉水，口感更爽脆。"
  },
  {
    "id": "r179",
    "name": "凉拌胡萝卜",
    "emoji": "🥕",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "胡萝卜",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      }
    ],
    "staples": [],
    "taste": [
      "酸辣",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 186,
      "protein": 3,
      "carb": 27,
      "fat": 7
    },
    "steps": [
      "胡萝卜洗净切好，焯水后过凉水沥干。",
      "蒜末加醋、生抽、香油调成料汁。",
      "料汁淋在胡萝卜上拌匀，冷藏后更佳。"
    ],
    "tip": "焯水后立刻过凉水，口感更爽脆。"
  },
  {
    "id": "r180",
    "name": "凉拌芹菜",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#eef3e2,#d4e4bd)",
    "ingredients": [
      {
        "name": "芹菜",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      }
    ],
    "staples": [],
    "taste": [
      "酸辣",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 129,
      "protein": 3,
      "carb": 12,
      "fat": 7
    },
    "steps": [
      "芹菜洗净切好，焯水后过凉水沥干。",
      "蒜末加醋、生抽、香油调成料汁。",
      "料汁淋在芹菜上拌匀，冷藏后更佳。"
    ],
    "tip": "焯水后立刻过凉水，口感更爽脆。"
  },
  {
    "id": "r181",
    "name": "凉拌莲藕",
    "emoji": "🪷",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "莲藕",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      }
    ],
    "staples": [],
    "taste": [
      "酸辣",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 274,
      "protein": 6,
      "carb": 47,
      "fat": 7
    },
    "steps": [
      "莲藕洗净切好，焯水后过凉水沥干。",
      "蒜末加醋、生抽、香油调成料汁。",
      "料汁淋在莲藕上拌匀，冷藏后更佳。"
    ],
    "tip": "焯水后立刻过凉水，口感更爽脆。"
  },
  {
    "id": "r182",
    "name": "凉拌山药",
    "emoji": "🥔",
    "cover": "linear-gradient(135deg,#f7ecd8,#e6d0a8)",
    "ingredients": [
      {
        "name": "山药",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      }
    ],
    "staples": [],
    "taste": [
      "酸辣",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 231,
      "protein": 6,
      "carb": 34,
      "fat": 7
    },
    "steps": [
      "山药洗净切好，焯水后过凉水沥干。",
      "蒜末加醋、生抽、香油调成料汁。",
      "料汁淋在山药上拌匀，冷藏后更佳。"
    ],
    "tip": "焯水后立刻过凉水，口感更爽脆。"
  },
  {
    "id": "r183",
    "name": "凉拌苦瓜",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#fdeaf0,#f5d0dd)",
    "ingredients": [
      {
        "name": "苦瓜",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      }
    ],
    "staples": [],
    "taste": [
      "酸辣",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 136,
      "protein": 3,
      "carb": 14,
      "fat": 7
    },
    "steps": [
      "苦瓜洗净切好，焯水后过凉水沥干。",
      "蒜末加醋、生抽、香油调成料汁。",
      "料汁淋在苦瓜上拌匀，冷藏后更佳。"
    ],
    "tip": "焯水后立刻过凉水，口感更爽脆。"
  },
  {
    "id": "r184",
    "name": "凉拌海带",
    "emoji": "🌊",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "海带",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      }
    ],
    "staples": [],
    "taste": [
      "酸辣",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 121,
      "protein": 3,
      "carb": 9,
      "fat": 7
    },
    "steps": [
      "海带洗净切好，焯水后过凉水沥干。",
      "蒜末加醋、生抽、香油调成料汁。",
      "料汁淋在海带上拌匀，冷藏后更佳。"
    ],
    "tip": "焯水后立刻过凉水，口感更爽脆。"
  },
  {
    "id": "r185",
    "name": "凉拌豆腐",
    "emoji": "🧄",
    "cover": "linear-gradient(135deg,#ffe7d1,#ffd0b0)",
    "ingredients": [
      {
        "name": "豆腐",
        "amount": "250g"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      }
    ],
    "staples": [],
    "taste": [
      "酸辣",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 291,
      "protein": 21,
      "carb": 9,
      "fat": 20
    },
    "steps": [
      "豆腐洗净切好，焯水后过凉水沥干。",
      "蒜末加醋、生抽、香油调成料汁。",
      "料汁淋在豆腐上拌匀，冷藏后更佳。"
    ],
    "tip": "焯水后立刻过凉水，口感更爽脆。"
  },
  {
    "id": "r186",
    "name": "红烧肉",
    "emoji": "🍖",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "猪肉",
        "amount": "500g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 35,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 495,
      "protein": 35,
      "carb": 8,
      "fat": 36
    },
    "steps": [
      "猪肉处理干净切块。",
      "热油炒香姜片，下猪肉煸炒上色。",
      "加生抽、老抽、糖和水，小火焖 20 分钟收汁。"
    ],
    "tip": "加一点冰糖，成品色泽更红亮。"
  },
  {
    "id": "r187",
    "name": "红烧牛肉",
    "emoji": "🥩",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "牛肉",
        "amount": "300g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 35,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 617,
      "protein": 78,
      "carb": 2,
      "fat": 31
    },
    "steps": [
      "牛肉处理干净切块。",
      "热油炒香姜片，下牛肉煸炒上色。",
      "加生抽、老抽、糖和水，小火焖 20 分钟收汁。"
    ],
    "tip": "加一点冰糖，成品色泽更红亮。"
  },
  {
    "id": "r188",
    "name": "红烧豆腐",
    "emoji": "🍲",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "豆腐",
        "amount": "300g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 35,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 320,
      "protein": 24,
      "carb": 8,
      "fat": 22
    },
    "steps": [
      "豆腐处理干净切块。",
      "热油炒香姜片，下豆腐煸炒上色。",
      "加生抽、老抽、糖和水，小火焖 20 分钟收汁。"
    ],
    "tip": "加一点冰糖，成品色泽更红亮。"
  },
  {
    "id": "r189",
    "name": "红烧茄子",
    "emoji": "🍆",
    "cover": "linear-gradient(135deg,#eee3f5,#d7c3ec)",
    "ingredients": [
      {
        "name": "茄子",
        "amount": "300g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 35,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 140,
      "protein": 3,
      "carb": 17,
      "fat": 7
    },
    "steps": [
      "茄子处理干净切块。",
      "热油炒香姜片，下茄子煸炒上色。",
      "加生抽、老抽、糖和水，小火焖 20 分钟收汁。"
    ],
    "tip": "加一点冰糖，成品色泽更红亮。"
  },
  {
    "id": "r190",
    "name": "红烧土豆",
    "emoji": "🥔",
    "cover": "linear-gradient(135deg,#e8f2f7,#cfe3ef)",
    "ingredients": [
      {
        "name": "土豆",
        "amount": "300g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 35,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 320,
      "protein": 6,
      "carb": 56,
      "fat": 7
    },
    "steps": [
      "土豆处理干净切块。",
      "热油炒香姜片，下土豆煸炒上色。",
      "加生抽、老抽、糖和水，小火焖 20 分钟收汁。"
    ],
    "tip": "加一点冰糖，成品色泽更红亮。"
  },
  {
    "id": "r191",
    "name": "红烧冬瓜",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "冬瓜",
        "amount": "300g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 35,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 113,
      "protein": 0,
      "carb": 11,
      "fat": 7
    },
    "steps": [
      "冬瓜处理干净切块。",
      "热油炒香姜片，下冬瓜煸炒上色。",
      "加生抽、老抽、糖和水，小火焖 20 分钟收汁。"
    ],
    "tip": "加一点冰糖，成品色泽更红亮。"
  },
  {
    "id": "r192",
    "name": "红烧萝卜",
    "emoji": "🥕",
    "cover": "linear-gradient(135deg,#eef3e2,#d4e4bd)",
    "ingredients": [
      {
        "name": "白萝卜",
        "amount": "300g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 35,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 140,
      "protein": 3,
      "carb": 17,
      "fat": 7
    },
    "steps": [
      "白萝卜处理干净切块。",
      "热油炒香姜片，下白萝卜煸炒上色。",
      "加生抽、老抽、糖和水，小火焖 20 分钟收汁。"
    ],
    "tip": "加一点冰糖，成品色泽更红亮。"
  },
  {
    "id": "r193",
    "name": "红烧鱼",
    "emoji": "🐠",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "鱼肉",
        "amount": "300g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 35,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 392,
      "protein": 54,
      "carb": 2,
      "fat": 16
    },
    "steps": [
      "鱼肉处理干净切块。",
      "热油炒香姜片，下鱼肉煸炒上色。",
      "加生抽、老抽、糖和水，小火焖 20 分钟收汁。"
    ],
    "tip": "加一点冰糖，成品色泽更红亮。"
  },
  {
    "id": "r194",
    "name": "红烧虾",
    "emoji": "🦐",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "虾",
        "amount": "300g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 35,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 374,
      "protein": 72,
      "carb": 2,
      "fat": 10
    },
    "steps": [
      "虾处理干净切块。",
      "热油炒香姜片，下虾煸炒上色。",
      "加生抽、老抽、糖和水，小火焖 20 分钟收汁。"
    ],
    "tip": "加一点冰糖，成品色泽更红亮。"
  },
  {
    "id": "r195",
    "name": "红烧鸡蛋",
    "emoji": "🍗",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "鸡蛋",
        "amount": "300g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 35,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 509,
      "protein": 39,
      "carb": 5,
      "fat": 34
    },
    "steps": [
      "鸡蛋处理干净切块。",
      "热油炒香姜片，下鸡蛋煸炒上色。",
      "加生抽、老抽、糖和水，小火焖 20 分钟收汁。"
    ],
    "tip": "加一点冰糖，成品色泽更红亮。"
  },
  {
    "id": "r196",
    "name": "红烧杏鲍菇",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "杏鲍菇",
        "amount": "300g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 35,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 182,
      "protein": 3,
      "carb": 26,
      "fat": 7
    },
    "steps": [
      "杏鲍菇处理干净切块。",
      "热油炒香姜片，下杏鲍菇煸炒上色。",
      "加生抽、老抽、糖和水，小火焖 20 分钟收汁。"
    ],
    "tip": "加一点冰糖，成品色泽更红亮。"
  },
  {
    "id": "r197",
    "name": "红烧莲藕",
    "emoji": "🪷",
    "cover": "linear-gradient(135deg,#f5e6ef,#e5c8dc)",
    "ingredients": [
      {
        "name": "莲藕",
        "amount": "300g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 35,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 299,
      "protein": 6,
      "carb": 53,
      "fat": 7
    },
    "steps": [
      "莲藕处理干净切块。",
      "热油炒香姜片，下莲藕煸炒上色。",
      "加生抽、老抽、糖和水，小火焖 20 分钟收汁。"
    ],
    "tip": "加一点冰糖，成品色泽更红亮。"
  },
  {
    "id": "r198",
    "name": "虾蒸蛋",
    "emoji": "🦐",
    "cover": "linear-gradient(135deg,#e8f2f7,#cfe3ef)",
    "ingredients": [
      {
        "name": "虾",
        "amount": "150g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 435,
      "protein": 56,
      "carb": 2,
      "fat": 22
    },
    "steps": [
      "虾处理成小丁铺碗底。",
      "蛋液加温水搅匀过滤后倒入。",
      "盖保鲜膜蒸 12 分钟，淋蒸鱼豉油。"
    ],
    "tip": "蛋液过筛，蒸出来嫩滑无蜂窝。"
  },
  {
    "id": "r199",
    "name": "香菇蒸蛋",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#e9efe6,#d2e0cb)",
    "ingredients": [
      {
        "name": "香菇",
        "amount": "150g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 325,
      "protein": 23,
      "carb": 9,
      "fat": 21
    },
    "steps": [
      "香菇处理成小丁铺碗底。",
      "蛋液加温水搅匀过滤后倒入。",
      "盖保鲜膜蒸 12 分钟，淋蒸鱼豉油。"
    ],
    "tip": "蛋液过筛，蒸出来嫩滑无蜂窝。"
  },
  {
    "id": "r200",
    "name": "菠菜蒸蛋",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#fdeaf0,#f5d0dd)",
    "ingredients": [
      {
        "name": "菠菜",
        "amount": "150g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 322,
      "protein": 24,
      "carb": 8,
      "fat": 21
    },
    "steps": [
      "菠菜处理成小丁铺碗底。",
      "蛋液加温水搅匀过滤后倒入。",
      "盖保鲜膜蒸 12 分钟，淋蒸鱼豉油。"
    ],
    "tip": "蛋液过筛，蒸出来嫩滑无蜂窝。"
  },
  {
    "id": "r201",
    "name": "南瓜蒸蛋",
    "emoji": "🎃",
    "cover": "linear-gradient(135deg,#fdeaf0,#f5d0dd)",
    "ingredients": [
      {
        "name": "南瓜",
        "amount": "150g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 321,
      "protein": 21,
      "carb": 9,
      "fat": 21
    },
    "steps": [
      "南瓜处理成小丁铺碗底。",
      "蛋液加温水搅匀过滤后倒入。",
      "盖保鲜膜蒸 12 分钟，淋蒸鱼豉油。"
    ],
    "tip": "蛋液过筛，蒸出来嫩滑无蜂窝。"
  },
  {
    "id": "r202",
    "name": "豆腐蒸蛋",
    "emoji": "🍳",
    "cover": "linear-gradient(135deg,#e8f2f7,#cfe3ef)",
    "ingredients": [
      {
        "name": "豆腐",
        "amount": "150g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 408,
      "protein": 32,
      "carb": 5,
      "fat": 28
    },
    "steps": [
      "豆腐处理成小丁铺碗底。",
      "蛋液加温水搅匀过滤后倒入。",
      "盖保鲜膜蒸 12 分钟，淋蒸鱼豉油。"
    ],
    "tip": "蛋液过筛，蒸出来嫩滑无蜂窝。"
  },
  {
    "id": "r203",
    "name": "蒜蓉蒸南瓜",
    "emoji": "🎃",
    "cover": "linear-gradient(135deg,#e7f3e2,#cbe6c2)",
    "ingredients": [
      {
        "name": "南瓜",
        "amount": "300g"
      },
      {
        "name": "大蒜",
        "amount": "5瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 171,
      "protein": 4,
      "carb": 22,
      "fat": 7
    },
    "steps": [
      "南瓜切好摆盘，蒜末炒香铺上。",
      "水开上锅蒸 10 分钟。",
      "淋蒸鱼豉油，撒葱花。"
    ],
    "tip": "蒸的时间按食材厚度调整，勿过久。"
  },
  {
    "id": "r204",
    "name": "蒜蓉蒸冬瓜",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "冬瓜",
        "amount": "300g"
      },
      {
        "name": "大蒜",
        "amount": "5瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 138,
      "protein": 1,
      "carb": 16,
      "fat": 7
    },
    "steps": [
      "冬瓜切好摆盘，蒜末炒香铺上。",
      "水开上锅蒸 10 分钟。",
      "淋蒸鱼豉油，撒葱花。"
    ],
    "tip": "蒸的时间按食材厚度调整，勿过久。"
  },
  {
    "id": "r205",
    "name": "蒜蓉蒸丝瓜",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "丝瓜",
        "amount": "300g"
      },
      {
        "name": "大蒜",
        "amount": "5瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 162,
      "protein": 4,
      "carb": 19,
      "fat": 7
    },
    "steps": [
      "丝瓜切好摆盘，蒜末炒香铺上。",
      "水开上锅蒸 10 分钟。",
      "淋蒸鱼豉油，撒葱花。"
    ],
    "tip": "蒸的时间按食材厚度调整，勿过久。"
  },
  {
    "id": "r206",
    "name": "蒜蓉蒸茄子",
    "emoji": "🍆",
    "cover": "linear-gradient(135deg,#eee3f5,#d7c3ec)",
    "ingredients": [
      {
        "name": "茄子",
        "amount": "300g"
      },
      {
        "name": "大蒜",
        "amount": "5瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 165,
      "protein": 4,
      "carb": 22,
      "fat": 7
    },
    "steps": [
      "茄子切好摆盘，蒜末炒香铺上。",
      "水开上锅蒸 10 分钟。",
      "淋蒸鱼豉油，撒葱花。"
    ],
    "tip": "蒸的时间按食材厚度调整，勿过久。"
  },
  {
    "id": "r207",
    "name": "蒜蓉蒸金针菇",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#eaf3dd,#cfe3b6)",
    "ingredients": [
      {
        "name": "金针菇",
        "amount": "300g"
      },
      {
        "name": "大蒜",
        "amount": "5瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 198,
      "protein": 7,
      "carb": 25,
      "fat": 7
    },
    "steps": [
      "金针菇切好摆盘，蒜末炒香铺上。",
      "水开上锅蒸 10 分钟。",
      "淋蒸鱼豉油，撒葱花。"
    ],
    "tip": "蒸的时间按食材厚度调整，勿过久。"
  },
  {
    "id": "r208",
    "name": "蒜蓉蒸山药",
    "emoji": "🥔",
    "cover": "linear-gradient(135deg,#ffe7d1,#ffd0b0)",
    "ingredients": [
      {
        "name": "山药",
        "amount": "300g"
      },
      {
        "name": "大蒜",
        "amount": "5瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "素食",
      "减脂"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 273,
      "protein": 7,
      "carb": 43,
      "fat": 7
    },
    "steps": [
      "山药切好摆盘，蒜末炒香铺上。",
      "水开上锅蒸 10 分钟。",
      "淋蒸鱼豉油，撒葱花。"
    ],
    "tip": "蒸的时间按食材厚度调整，勿过久。"
  },
  {
    "id": "r209",
    "name": "清蒸虾",
    "emoji": "🦐",
    "cover": "linear-gradient(135deg,#edf2dc,#d9e5bd)",
    "ingredients": [
      {
        "name": "虾",
        "amount": "300g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "减脂",
      "均衡"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 374,
      "protein": 72,
      "carb": 2,
      "fat": 10
    },
    "steps": [
      "虾处理干净摆盘，铺姜片。",
      "水开上锅蒸 10 分钟。",
      "淋蒸鱼豉油，浇一勺热油激香。"
    ],
    "tip": "清蒸讲究原味，调料不宜过多。"
  },
  {
    "id": "r210",
    "name": "香菇鸡肉盖饭",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#e8f2f7,#cfe3ef)",
    "ingredients": [
      {
        "name": "米饭",
        "amount": "2碗"
      },
      {
        "name": "鸡肉",
        "amount": "120g"
      },
      {
        "name": "香菇",
        "amount": "4朵"
      },
      {
        "name": "鸡蛋",
        "amount": "1个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 20,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 520,
      "protein": 30,
      "carb": 68,
      "fat": 15
    },
    "steps": [
      "米饭蒸好盛入盘中。",
      "按口味炒好香菇鸡肉浇头。",
      "将浇头浇在米饭上即可。"
    ],
    "tip": "浇头现炒现浇，口感最好。"
  },
  {
    "id": "r211",
    "name": "麻婆豆腐盖饭",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#fdf0e3,#f2d9bd)",
    "ingredients": [
      {
        "name": "米饭",
        "amount": "2碗"
      },
      {
        "name": "豆腐",
        "amount": "200g"
      },
      {
        "name": "猪肉",
        "amount": "80g"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 20,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 480,
      "protein": 22,
      "carb": 66,
      "fat": 14
    },
    "steps": [
      "米饭蒸好盛入盘中。",
      "按口味炒好麻婆豆腐浇头。",
      "将浇头浇在米饭上即可。"
    ],
    "tip": "浇头现炒现浇，口感最好。"
  },
  {
    "id": "r212",
    "name": "鱼香茄子盖饭",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#f3efe0,#e2dbc0)",
    "ingredients": [
      {
        "name": "米饭",
        "amount": "2碗"
      },
      {
        "name": "茄子",
        "amount": "150g"
      },
      {
        "name": "猪肉",
        "amount": "80g"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 20,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 505,
      "protein": 18,
      "carb": 70,
      "fat": 16
    },
    "steps": [
      "米饭蒸好盛入盘中。",
      "按口味炒好鱼香茄子浇头。",
      "将浇头浇在米饭上即可。"
    ],
    "tip": "浇头现炒现浇，口感最好。"
  },
  {
    "id": "r213",
    "name": "宫保鸡丁盖饭",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "米饭",
        "amount": "2碗"
      },
      {
        "name": "鸡肉",
        "amount": "150g"
      },
      {
        "name": "花生",
        "amount": "30g"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 20,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 535,
      "protein": 32,
      "carb": 64,
      "fat": 17
    },
    "steps": [
      "米饭蒸好盛入盘中。",
      "按口味炒好宫保鸡丁浇头。",
      "将浇头浇在米饭上即可。"
    ],
    "tip": "浇头现炒现浇，口感最好。"
  },
  {
    "id": "r214",
    "name": "番茄鸡蛋盖饭",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "米饭",
        "amount": "2碗"
      },
      {
        "name": "西红柿",
        "amount": "2个"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 20,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 490,
      "protein": 20,
      "carb": 70,
      "fat": 13
    },
    "steps": [
      "米饭蒸好盛入盘中。",
      "按口味炒好番茄鸡蛋浇头。",
      "将浇头浇在米饭上即可。"
    ],
    "tip": "浇头现炒现浇，口感最好。"
  },
  {
    "id": "r215",
    "name": "青椒肉丝盖饭",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#f3efe0,#e2dbc0)",
    "ingredients": [
      {
        "name": "米饭",
        "amount": "2碗"
      },
      {
        "name": "青椒",
        "amount": "2个"
      },
      {
        "name": "猪肉",
        "amount": "120g"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 20,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 520,
      "protein": 28,
      "carb": 66,
      "fat": 16
    },
    "steps": [
      "米饭蒸好盛入盘中。",
      "按口味炒好青椒肉丝浇头。",
      "将浇头浇在米饭上即可。"
    ],
    "tip": "浇头现炒现浇，口感最好。"
  },
  {
    "id": "r216",
    "name": "虾仁炒饭",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#eee3f5,#d7c3ec)",
    "ingredients": [
      {
        "name": "米饭",
        "amount": "2碗"
      },
      {
        "name": "虾",
        "amount": "120g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 681,
      "protein": 51,
      "carb": 79,
      "fat": 17
    },
    "steps": [
      "隔夜米饭抓散，配料切丁。",
      "蛋液炒散，下配料炒熟。",
      "加米饭大火翻炒，盐和生抽调味。"
    ],
    "tip": "隔夜饭水分少，炒出来粒粒分明。"
  },
  {
    "id": "r217",
    "name": "鸡肉炒饭",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "米饭",
        "amount": "2碗"
      },
      {
        "name": "鸡肉",
        "amount": "120g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 445,
      "protein": 22,
      "carb": 66,
      "fat": 11
    },
    "steps": [
      "隔夜米饭抓散，配料切丁。",
      "蛋液炒散，下配料炒熟。",
      "加米饭大火翻炒，盐和生抽调味。"
    ],
    "tip": "隔夜饭水分少，炒出来粒粒分明。"
  },
  {
    "id": "r218",
    "name": "牛肉炒饭",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#edf2dc,#d9e5bd)",
    "ingredients": [
      {
        "name": "米饭",
        "amount": "2碗"
      },
      {
        "name": "牛肉",
        "amount": "120g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 470,
      "protein": 28,
      "carb": 66,
      "fat": 12
    },
    "steps": [
      "隔夜米饭抓散，配料切丁。",
      "蛋液炒散，下配料炒熟。",
      "加米饭大火翻炒，盐和生抽调味。"
    ],
    "tip": "隔夜饭水分少，炒出来粒粒分明。"
  },
  {
    "id": "r219",
    "name": "香菇炒饭",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#eee3f5,#d7c3ec)",
    "ingredients": [
      {
        "name": "米饭",
        "amount": "2碗"
      },
      {
        "name": "香菇",
        "amount": "120g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 593,
      "protein": 24,
      "carb": 85,
      "fat": 16
    },
    "steps": [
      "隔夜米饭抓散，配料切丁。",
      "蛋液炒散，下配料炒熟。",
      "加米饭大火翻炒，盐和生抽调味。"
    ],
    "tip": "隔夜饭水分少，炒出来粒粒分明。"
  },
  {
    "id": "r220",
    "name": "火腿炒饭",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "米饭",
        "amount": "2碗"
      },
      {
        "name": "火腿",
        "amount": "120g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 490,
      "protein": 18,
      "carb": 68,
      "fat": 17
    },
    "steps": [
      "隔夜米饭抓散，配料切丁。",
      "蛋液炒散，下配料炒熟。",
      "加米饭大火翻炒，盐和生抽调味。"
    ],
    "tip": "隔夜饭水分少，炒出来粒粒分明。"
  },
  {
    "id": "r221",
    "name": "蔬菜炒饭",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#fdf0e3,#f2d9bd)",
    "ingredients": [
      {
        "name": "米饭",
        "amount": "2碗"
      },
      {
        "name": "胡萝卜",
        "amount": "120g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 616,
      "protein": 24,
      "carb": 89,
      "fat": 17
    },
    "steps": [
      "隔夜米饭抓散，配料切丁。",
      "蛋液炒散，下配料炒熟。",
      "加米饭大火翻炒，盐和生抽调味。"
    ],
    "tip": "隔夜饭水分少，炒出来粒粒分明。"
  },
  {
    "id": "r222",
    "name": "麻酱拌面",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "面条",
        "amount": "250g"
      },
      {
        "name": "黄瓜",
        "amount": "半根"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "香辣"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 444,
      "protein": 14,
      "carb": 76,
      "fat": 10
    },
    "steps": [
      "面条煮熟过凉水，沥干。",
      "调好麻酱酱汁。",
      "面条拌入酱汁，加黄瓜丝拌匀。"
    ],
    "tip": "面条过凉水更筋道，酱汁更易裹匀。"
  },
  {
    "id": "r223",
    "name": "鸡丝拌面",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#eee3f5,#d7c3ec)",
    "ingredients": [
      {
        "name": "面条",
        "amount": "250g"
      },
      {
        "name": "黄瓜",
        "amount": "半根"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "香辣"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 444,
      "protein": 14,
      "carb": 76,
      "fat": 10
    },
    "steps": [
      "面条煮熟过凉水，沥干。",
      "调好鸡丝酱汁。",
      "面条拌入酱汁，加黄瓜丝拌匀。"
    ],
    "tip": "面条过凉水更筋道，酱汁更易裹匀。"
  },
  {
    "id": "r224",
    "name": "虾仁拌面",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#f3efe0,#e2dbc0)",
    "ingredients": [
      {
        "name": "面条",
        "amount": "250g"
      },
      {
        "name": "黄瓜",
        "amount": "半根"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "香辣"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 444,
      "protein": 14,
      "carb": 76,
      "fat": 10
    },
    "steps": [
      "面条煮熟过凉水，沥干。",
      "调好虾仁酱汁。",
      "面条拌入酱汁，加黄瓜丝拌匀。"
    ],
    "tip": "面条过凉水更筋道，酱汁更易裹匀。"
  },
  {
    "id": "r225",
    "name": "香辣拌面",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#e7f3e2,#cbe6c2)",
    "ingredients": [
      {
        "name": "面条",
        "amount": "250g"
      },
      {
        "name": "黄瓜",
        "amount": "半根"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "香辣"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 444,
      "protein": 14,
      "carb": 76,
      "fat": 10
    },
    "steps": [
      "面条煮熟过凉水，沥干。",
      "调好香辣酱汁。",
      "面条拌入酱汁，加黄瓜丝拌匀。"
    ],
    "tip": "面条过凉水更筋道，酱汁更易裹匀。"
  },
  {
    "id": "r226",
    "name": "番茄拌面",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#fdf0e3,#f2d9bd)",
    "ingredients": [
      {
        "name": "面条",
        "amount": "250g"
      },
      {
        "name": "黄瓜",
        "amount": "半根"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "香辣"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 444,
      "protein": 14,
      "carb": 76,
      "fat": 10
    },
    "steps": [
      "面条煮熟过凉水，沥干。",
      "调好番茄酱汁。",
      "面条拌入酱汁，加黄瓜丝拌匀。"
    ],
    "tip": "面条过凉水更筋道，酱汁更易裹匀。"
  },
  {
    "id": "r227",
    "name": "青菜汤面",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#f7e7ee,#e9cbd9)",
    "ingredients": [
      {
        "name": "面条",
        "amount": "250g"
      },
      {
        "name": "白菜",
        "amount": "150g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 20,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 445,
      "protein": 14,
      "carb": 76,
      "fat": 10
    },
    "steps": [
      "青菜处理好，煮成汤底。",
      "面条下锅煮熟。",
      "连汤盛入碗中，加盐调味。"
    ],
    "tip": "汤底先调味，面条吸收汤汁更入味。"
  },
  {
    "id": "r228",
    "name": "牛肉汤面",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "面条",
        "amount": "250g"
      },
      {
        "name": "牛肉",
        "amount": "150g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 20,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 690,
      "protein": 52,
      "carb": 71,
      "fat": 22
    },
    "steps": [
      "牛肉处理好，煮成汤底。",
      "面条下锅煮熟。",
      "连汤盛入碗中，加盐调味。"
    ],
    "tip": "汤底先调味，面条吸收汤汁更入味。"
  },
  {
    "id": "r229",
    "name": "鸡汤汤面",
    "emoji": "🍗",
    "cover": "linear-gradient(135deg,#eef0fa,#d6dcf4)",
    "ingredients": [
      {
        "name": "面条",
        "amount": "250g"
      },
      {
        "name": "鸡肉",
        "amount": "150g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 20,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 487,
      "protein": 16,
      "carb": 83,
      "fat": 11
    },
    "steps": [
      "鸡肉切块煮成鲜汤底。",
      "面条下锅煮熟。",
      "连汤盛入碗中，加盐调味。"
    ],
    "tip": "汤底先调味，面条吸收汤汁更入味。"
  },
  {
    "id": "r230",
    "name": "山药粥",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#fdeaf0,#f5d0dd)",
    "ingredients": [
      {
        "name": "山药",
        "amount": "120g"
      },
      {
        "name": "小米",
        "amount": "50g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "均衡",
      "减脂"
    ],
    "time": 30,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 319,
      "protein": 7,
      "carb": 52,
      "fat": 9
    },
    "steps": [
      "山药处理成小块，小米淘洗。",
      "所有材料加水大火煮开。",
      "转小火熬 25 分钟至浓稠软烂。"
    ],
    "tip": "小火慢熬并偶尔搅拌，粥更香滑。"
  },
  {
    "id": "r231",
    "name": "红薯粥",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#eef0fa,#d6dcf4)",
    "ingredients": [
      {
        "name": "红薯",
        "amount": "120g"
      },
      {
        "name": "小米",
        "amount": "50g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "均衡",
      "减脂"
    ],
    "time": 30,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 354,
      "protein": 7,
      "carb": 62,
      "fat": 9
    },
    "steps": [
      "红薯处理成小块，小米淘洗。",
      "所有材料加水大火煮开。",
      "转小火熬 25 分钟至浓稠软烂。"
    ],
    "tip": "小火慢熬并偶尔搅拌，粥更香滑。"
  },
  {
    "id": "r232",
    "name": "玉米粥",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "玉米",
        "amount": "120g"
      },
      {
        "name": "小米",
        "amount": "50g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "均衡",
      "减脂"
    ],
    "time": 30,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 385,
      "protein": 9,
      "carb": 64,
      "fat": 10
    },
    "steps": [
      "玉米处理成小块，小米淘洗。",
      "所有材料加水大火煮开。",
      "转小火熬 25 分钟至浓稠软烂。"
    ],
    "tip": "小火慢熬并偶尔搅拌，粥更香滑。"
  },
  {
    "id": "r233",
    "name": "小米粥",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "小米",
        "amount": "80g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "均衡",
      "减脂"
    ],
    "time": 30,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 359,
      "protein": 7,
      "carb": 60,
      "fat": 9
    },
    "steps": [
      "小米淘洗干净。",
      "所有材料加水大火煮开。",
      "转小火熬 25 分钟至浓稠软烂。"
    ],
    "tip": "小火慢熬并偶尔搅拌，粥更香滑。"
  },
  {
    "id": "r234",
    "name": "银耳粥",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#f3efe0,#e2dbc0)",
    "ingredients": [
      {
        "name": "银耳",
        "amount": "120g"
      },
      {
        "name": "小米",
        "amount": "50g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "均衡",
      "减脂"
    ],
    "time": 30,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 491,
      "protein": 17,
      "carb": 118,
      "fat": 10
    },
    "steps": [
      "银耳处理成小块，小米淘洗。",
      "所有材料加水大火煮开。",
      "转小火熬 25 分钟至浓稠软烂。"
    ],
    "tip": "小火慢熬并偶尔搅拌，粥更香滑。"
  },
  {
    "id": "r235",
    "name": "核桃粥",
    "emoji": "🫘",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "核桃",
        "amount": "120g"
      },
      {
        "name": "小米",
        "amount": "50g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "均衡",
      "减脂"
    ],
    "time": 30,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 255,
      "protein": 7,
      "carb": 42,
      "fat": 7
    },
    "steps": [
      "核桃处理成小块，小米淘洗。",
      "所有材料加水大火煮开。",
      "转小火熬 25 分钟至浓稠软烂。"
    ],
    "tip": "小火慢熬并偶尔搅拌，粥更香滑。"
  },
  {
    "id": "r236",
    "name": "花生粥",
    "emoji": "🫘",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "花生",
        "amount": "120g"
      },
      {
        "name": "小米",
        "amount": "50g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "均衡",
      "减脂"
    ],
    "time": 30,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 235,
      "protein": 8,
      "carb": 34,
      "fat": 7
    },
    "steps": [
      "花生处理成小块，小米淘洗。",
      "所有材料加水大火煮开。",
      "转小火熬 25 分钟至浓稠软烂。"
    ],
    "tip": "小火慢熬并偶尔搅拌，粥更香滑。"
  },
  {
    "id": "r237",
    "name": "红枣粥",
    "emoji": "🫘",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "红枣",
        "amount": "120g"
      },
      {
        "name": "小米",
        "amount": "50g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "均衡",
      "减脂"
    ],
    "time": 30,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 567,
      "protein": 8,
      "carb": 119,
      "fat": 9
    },
    "steps": [
      "红枣处理成小块，小米淘洗。",
      "所有材料加水大火煮开。",
      "转小火熬 25 分钟至浓稠软烂。"
    ],
    "tip": "小火慢熬并偶尔搅拌，粥更香滑。"
  },
  {
    "id": "r238",
    "name": "菠菜粥",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#fdf0e3,#f2d9bd)",
    "ingredients": [
      {
        "name": "菠菜",
        "amount": "120g"
      },
      {
        "name": "小米",
        "amount": "50g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "均衡",
      "减脂"
    ],
    "time": 30,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 279,
      "protein": 8,
      "carb": 42,
      "fat": 9
    },
    "steps": [
      "菠菜处理成小块，小米淘洗。",
      "所有材料加水大火煮开。",
      "转小火熬 25 分钟至浓稠软烂。"
    ],
    "tip": "小火慢熬并偶尔搅拌，粥更香滑。"
  },
  {
    "id": "r239",
    "name": "胡萝卜粥",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "胡萝卜",
        "amount": "120g"
      },
      {
        "name": "小米",
        "amount": "50g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "均衡",
      "减脂"
    ],
    "time": 30,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 297,
      "protein": 6,
      "carb": 48,
      "fat": 9
    },
    "steps": [
      "胡萝卜处理成小块，小米淘洗。",
      "所有材料加水大火煮开。",
      "转小火熬 25 分钟至浓稠软烂。"
    ],
    "tip": "小火慢熬并偶尔搅拌，粥更香滑。"
  },
  {
    "id": "r240",
    "name": "虾粥",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#fff1d6,#ffe3a8)",
    "ingredients": [
      {
        "name": "虾",
        "amount": "120g"
      },
      {
        "name": "小米",
        "amount": "50g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "均衡",
      "减脂"
    ],
    "time": 30,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 369,
      "protein": 33,
      "carb": 38,
      "fat": 10
    },
    "steps": [
      "虾处理成小块，小米淘洗。",
      "所有材料加水大火煮开。",
      "转小火熬 25 分钟至浓稠软烂。"
    ],
    "tip": "小火慢熬并偶尔搅拌，粥更香滑。"
  },
  {
    "id": "r241",
    "name": "鸡肉粥",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#f7ecd8,#e6d0a8)",
    "ingredients": [
      {
        "name": "鸡肉",
        "amount": "120g"
      },
      {
        "name": "小米",
        "amount": "50g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "均衡",
      "减脂"
    ],
    "time": 30,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 410,
      "protein": 33,
      "carb": 38,
      "fat": 13
    },
    "steps": [
      "鸡肉处理成小块，小米淘洗。",
      "所有材料加水大火煮开。",
      "转小火熬 25 分钟至浓稠软烂。"
    ],
    "tip": "小火慢熬并偶尔搅拌，粥更香滑。"
  },
  {
    "id": "r242",
    "name": "莲藕粥",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#eef3e2,#d4e4bd)",
    "ingredients": [
      {
        "name": "莲藕",
        "amount": "120g"
      },
      {
        "name": "小米",
        "amount": "50g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "均衡",
      "减脂"
    ],
    "time": 30,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 339,
      "protein": 7,
      "carb": 58,
      "fat": 9
    },
    "steps": [
      "莲藕处理成小块，小米淘洗。",
      "所有材料加水大火煮开。",
      "转小火熬 25 分钟至浓稠软烂。"
    ],
    "tip": "小火慢熬并偶尔搅拌，粥更香滑。"
  },
  {
    "id": "r243",
    "name": "芝麻粥",
    "emoji": "🫘",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "芝麻",
        "amount": "120g"
      },
      {
        "name": "小米",
        "amount": "50g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "均衡",
      "减脂"
    ],
    "time": 30,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 240,
      "protein": 8,
      "carb": 36,
      "fat": 8
    },
    "steps": [
      "芝麻处理成小块，小米淘洗。",
      "所有材料加水大火煮开。",
      "转小火熬 25 分钟至浓稠软烂。"
    ],
    "tip": "小火慢熬并偶尔搅拌，粥更香滑。"
  },
  {
    "id": "r244",
    "name": "南瓜粥",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "南瓜",
        "amount": "120g"
      },
      {
        "name": "小米",
        "amount": "50g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "均衡",
      "减脂"
    ],
    "time": 30,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 278,
      "protein": 6,
      "carb": 44,
      "fat": 9
    },
    "steps": [
      "南瓜处理成小块，小米淘洗。",
      "所有材料加水大火煮开。",
      "转小火熬 25 分钟至浓稠软烂。"
    ],
    "tip": "小火慢熬并偶尔搅拌，粥更香滑。"
  },
  {
    "id": "r245",
    "name": "香蕉奶昔",
    "emoji": "🥤",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "香蕉",
        "amount": "200g"
      },
      {
        "name": "牛奶",
        "amount": "250ml"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "快手",
      "减脂"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 383,
      "protein": 10,
      "carb": 59,
      "fat": 15
    },
    "steps": [
      "香蕉去皮切块。",
      "与牛奶一同放入料理机。",
      "打 1 分钟至细腻即可。"
    ],
    "tip": "用冷冻水果打出来更浓稠。"
  },
  {
    "id": "r246",
    "name": "苹果奶昔",
    "emoji": "🥤",
    "cover": "linear-gradient(135deg,#f3efe0,#e2dbc0)",
    "ingredients": [
      {
        "name": "苹果",
        "amount": "200g"
      },
      {
        "name": "牛奶",
        "amount": "250ml"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "快手",
      "减脂"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 309,
      "protein": 8,
      "carb": 41,
      "fat": 15
    },
    "steps": [
      "苹果去皮切块。",
      "与牛奶一同放入料理机。",
      "打 1 分钟至细腻即可。"
    ],
    "tip": "用冷冻水果打出来更浓稠。"
  },
  {
    "id": "r247",
    "name": "梨奶昔",
    "emoji": "🥤",
    "cover": "linear-gradient(135deg,#f7e7ee,#e9cbd9)",
    "ingredients": [
      {
        "name": "梨",
        "amount": "200g"
      },
      {
        "name": "牛奶",
        "amount": "250ml"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "快手",
      "减脂"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 319,
      "protein": 8,
      "carb": 43,
      "fat": 15
    },
    "steps": [
      "梨去皮切块。",
      "与牛奶一同放入料理机。",
      "打 1 分钟至细腻即可。"
    ],
    "tip": "用冷冻水果打出来更浓稠。"
  },
  {
    "id": "r248",
    "name": "橙子奶昔",
    "emoji": "🥤",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "橙子",
        "amount": "200g"
      },
      {
        "name": "牛奶",
        "amount": "250ml"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "快手",
      "减脂"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 301,
      "protein": 10,
      "carb": 37,
      "fat": 15
    },
    "steps": [
      "橙子去皮切块。",
      "与牛奶一同放入料理机。",
      "打 1 分钟至细腻即可。"
    ],
    "tip": "用冷冻水果打出来更浓稠。"
  },
  {
    "id": "r249",
    "name": "菠萝奶昔",
    "emoji": "🥤",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "菠萝",
        "amount": "200g"
      },
      {
        "name": "牛奶",
        "amount": "250ml"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "快手",
      "减脂"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 293,
      "protein": 8,
      "carb": 37,
      "fat": 15
    },
    "steps": [
      "菠萝去皮切块。",
      "与牛奶一同放入料理机。",
      "打 1 分钟至细腻即可。"
    ],
    "tip": "用冷冻水果打出来更浓稠。"
  },
  {
    "id": "r250",
    "name": "牛油果奶昔",
    "emoji": "🥤",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "牛油果",
        "amount": "200g"
      },
      {
        "name": "牛奶",
        "amount": "250ml"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "快手",
      "减脂"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 525,
      "protein": 12,
      "carb": 31,
      "fat": 45
    },
    "steps": [
      "牛油果去皮切块。",
      "与牛奶一同放入料理机。",
      "打 1 分钟至细腻即可。"
    ],
    "tip": "用冷冻水果打出来更浓稠。"
  },
  {
    "id": "r251",
    "name": "苹果酸奶杯",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#eef0fa,#d6dcf4)",
    "ingredients": [
      {
        "name": "苹果",
        "amount": "150g"
      },
      {
        "name": "酸奶",
        "amount": "200g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 292,
      "protein": 6,
      "carb": 41,
      "fat": 11
    },
    "steps": [
      "苹果切成小丁。",
      "杯中铺一层酸奶。",
      "放上苹果，可撒少许燕麦。"
    ],
    "tip": "用无糖酸奶更健康。"
  },
  {
    "id": "r252",
    "name": "梨酸奶杯",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#fdf0e3,#f2d9bd)",
    "ingredients": [
      {
        "name": "梨",
        "amount": "150g"
      },
      {
        "name": "酸奶",
        "amount": "200g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 300,
      "protein": 6,
      "carb": 43,
      "fat": 11
    },
    "steps": [
      "梨切成小丁。",
      "杯中铺一层酸奶。",
      "放上梨，可撒少许燕麦。"
    ],
    "tip": "用无糖酸奶更健康。"
  },
  {
    "id": "r253",
    "name": "菠萝酸奶杯",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "菠萝",
        "amount": "150g"
      },
      {
        "name": "酸奶",
        "amount": "200g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 280,
      "protein": 6,
      "carb": 38,
      "fat": 11
    },
    "steps": [
      "菠萝切成小丁。",
      "杯中铺一层酸奶。",
      "放上菠萝，可撒少许燕麦。"
    ],
    "tip": "用无糖酸奶更健康。"
  },
  {
    "id": "r254",
    "name": "香蕉酸奶杯",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#edf2dc,#d9e5bd)",
    "ingredients": [
      {
        "name": "香蕉",
        "amount": "150g"
      },
      {
        "name": "酸奶",
        "amount": "200g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 348,
      "protein": 8,
      "carb": 55,
      "fat": 11
    },
    "steps": [
      "香蕉切成小丁。",
      "杯中铺一层酸奶。",
      "放上香蕉，可撒少许燕麦。"
    ],
    "tip": "用无糖酸奶更健康。"
  },
  {
    "id": "r255",
    "name": "核桃酸奶杯",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "核桃",
        "amount": "150g"
      },
      {
        "name": "酸奶",
        "amount": "200g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 260,
      "protein": 9,
      "carb": 24,
      "fat": 15
    },
    "steps": [
      "核桃切成小丁。",
      "杯中铺一层酸奶。",
      "放上核桃，可撒少许燕麦。"
    ],
    "tip": "用无糖酸奶更健康。"
  },
  {
    "id": "r256",
    "name": "苹果汁",
    "emoji": "🥤",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "苹果",
        "amount": "250g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 200,
      "protein": 0,
      "carb": 35,
      "fat": 7
    },
    "steps": [
      "苹果去皮切块。",
      "放入原汁机或料理机。",
      "榨汁后立即饮用。"
    ],
    "tip": "现榨现喝，营养和风味最佳。"
  },
  {
    "id": "r257",
    "name": "橙子汁",
    "emoji": "🍊",
    "cover": "linear-gradient(135deg,#f7ecd8,#e6d0a8)",
    "ingredients": [
      {
        "name": "橙子",
        "amount": "250g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 190,
      "protein": 3,
      "carb": 30,
      "fat": 7
    },
    "steps": [
      "橙子去皮切块。",
      "放入原汁机或料理机。",
      "榨汁后立即饮用。"
    ],
    "tip": "现榨现喝，营养和风味最佳。"
  },
  {
    "id": "r258",
    "name": "西瓜汁",
    "emoji": "🍉",
    "cover": "linear-gradient(135deg,#ffe7d1,#ffd0b0)",
    "ingredients": [
      {
        "name": "西瓜",
        "amount": "250g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 148,
      "protein": 3,
      "carb": 20,
      "fat": 7
    },
    "steps": [
      "西瓜去皮切块。",
      "放入原汁机或料理机。",
      "榨汁后立即饮用。"
    ],
    "tip": "现榨现喝，营养和风味最佳。"
  },
  {
    "id": "r259",
    "name": "菠萝汁",
    "emoji": "🍍",
    "cover": "linear-gradient(135deg,#fff1d6,#ffe3a8)",
    "ingredients": [
      {
        "name": "菠萝",
        "amount": "250g"
      }
    ],
    "staples": [],
    "taste": [
      "甜口",
      "清淡"
    ],
    "goals": [
      "素食",
      "减脂",
      "快手"
    ],
    "time": 5,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 180,
      "protein": 0,
      "carb": 30,
      "fat": 7
    },
    "steps": [
      "菠萝去皮切块。",
      "放入原汁机或料理机。",
      "榨汁后立即饮用。"
    ],
    "tip": "现榨现喝，营养和风味最佳。"
  },
  {
    "id": "r260",
    "name": "香煎虾",
    "emoji": "🦐",
    "cover": "linear-gradient(135deg,#fdf0e3,#f2d9bd)",
    "ingredients": [
      {
        "name": "虾",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 322,
      "protein": 60,
      "carb": 1,
      "fat": 10
    },
    "steps": [
      "虾处理成适口大小，擦干水分。",
      "平底锅少油，中火煎至两面金黄。",
      "撒盐和黑胡椒调味出锅。"
    ],
    "tip": "食材表面擦干，煎出来更香脆。"
  },
  {
    "id": "r261",
    "name": "香煎豆腐",
    "emoji": "🍲",
    "cover": "linear-gradient(135deg,#eef3e2,#d4e4bd)",
    "ingredients": [
      {
        "name": "豆腐",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 277,
      "protein": 20,
      "carb": 6,
      "fat": 20
    },
    "steps": [
      "豆腐处理成适口大小，擦干水分。",
      "平底锅少油，中火煎至两面金黄。",
      "撒盐和黑胡椒调味出锅。"
    ],
    "tip": "食材表面擦干，煎出来更香脆。"
  },
  {
    "id": "r262",
    "name": "香煎南瓜",
    "emoji": "🎃",
    "cover": "linear-gradient(135deg,#eaf3dd,#cfe3b6)",
    "ingredients": [
      {
        "name": "南瓜",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 132,
      "protein": 3,
      "carb": 14,
      "fat": 7
    },
    "steps": [
      "南瓜处理成适口大小，擦干水分。",
      "平底锅少油，中火煎至两面金黄。",
      "撒盐和黑胡椒调味出锅。"
    ],
    "tip": "食材表面擦干，煎出来更香脆。"
  },
  {
    "id": "r263",
    "name": "香煎莲藕",
    "emoji": "🪷",
    "cover": "linear-gradient(135deg,#e8f2f7,#cfe3ef)",
    "ingredients": [
      {
        "name": "莲藕",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 260,
      "protein": 5,
      "carb": 44,
      "fat": 7
    },
    "steps": [
      "莲藕处理成适口大小，擦干水分。",
      "平底锅少油，中火煎至两面金黄。",
      "撒盐和黑胡椒调味出锅。"
    ],
    "tip": "食材表面擦干，煎出来更香脆。"
  },
  {
    "id": "r264",
    "name": "香煎鸡翅",
    "emoji": "🍗",
    "cover": "linear-gradient(135deg,#f7e7ee,#e9cbd9)",
    "ingredients": [
      {
        "name": "鸡翅",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 560,
      "protein": 43,
      "carb": 1,
      "fat": 37
    },
    "steps": [
      "鸡翅处理成适口大小，擦干水分。",
      "平底锅少油，中火煎至两面金黄。",
      "撒盐和黑胡椒调味出锅。"
    ],
    "tip": "食材表面擦干，煎出来更香脆。"
  },
  {
    "id": "r265",
    "name": "香煎牛肉",
    "emoji": "🥩",
    "cover": "linear-gradient(135deg,#fdf0e3,#f2d9bd)",
    "ingredients": [
      {
        "name": "牛肉",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 525,
      "protein": 65,
      "carb": 1,
      "fat": 27
    },
    "steps": [
      "牛肉处理成适口大小，擦干水分。",
      "平底锅少油，中火煎至两面金黄。",
      "撒盐和黑胡椒调味出锅。"
    ],
    "tip": "食材表面擦干，煎出来更香脆。"
  },
  {
    "id": "r266",
    "name": "香煎香菇",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#f7e7ee,#e9cbd9)",
    "ingredients": [
      {
        "name": "香菇",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 140,
      "protein": 5,
      "carb": 14,
      "fat": 7
    },
    "steps": [
      "香菇处理成适口大小，擦干水分。",
      "平底锅少油，中火煎至两面金黄。",
      "撒盐和黑胡椒调味出锅。"
    ],
    "tip": "食材表面擦干，煎出来更香脆。"
  },
  {
    "id": "r267",
    "name": "香煎杏鲍菇",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#e8f2f7,#cfe3ef)",
    "ingredients": [
      {
        "name": "杏鲍菇",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 162,
      "protein": 3,
      "carb": 21,
      "fat": 7
    },
    "steps": [
      "杏鲍菇处理成适口大小，擦干水分。",
      "平底锅少油，中火煎至两面金黄。",
      "撒盐和黑胡椒调味出锅。"
    ],
    "tip": "食材表面擦干，煎出来更香脆。"
  },
  {
    "id": "r268",
    "name": "香煎秋葵",
    "emoji": "🌿",
    "cover": "linear-gradient(135deg,#fff0e6,#ffdcc4)",
    "ingredients": [
      {
        "name": "秋葵",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 157,
      "protein": 5,
      "carb": 19,
      "fat": 7
    },
    "steps": [
      "秋葵处理成适口大小，擦干水分。",
      "平底锅少油，中火煎至两面金黄。",
      "撒盐和黑胡椒调味出锅。"
    ],
    "tip": "食材表面擦干，煎出来更香脆。"
  },
  {
    "id": "r269",
    "name": "香煎土豆",
    "emoji": "🥔",
    "cover": "linear-gradient(135deg,#ffe7d1,#ffd0b0)",
    "ingredients": [
      {
        "name": "土豆",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "减脂",
      "增肌",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 277,
      "protein": 5,
      "carb": 46,
      "fat": 7
    },
    "steps": [
      "土豆处理成适口大小，擦干水分。",
      "平底锅少油，中火煎至两面金黄。",
      "撒盐和黑胡椒调味出锅。"
    ],
    "tip": "食材表面擦干，煎出来更香脆。"
  },
  {
    "id": "r270",
    "name": "土豆焖鸡肉",
    "emoji": "🥔",
    "cover": "linear-gradient(135deg,#f5e6ef,#e5c8dc)",
    "ingredients": [
      {
        "name": "土豆",
        "amount": "250g"
      },
      {
        "name": "鸡肉",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 40,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 611,
      "protein": 65,
      "carb": 46,
      "fat": 17
    },
    "steps": [
      "鸡肉切块焯水，土豆切块。",
      "炒香姜片，下鸡肉翻炒上色。",
      "加土豆和调料，小火焖 30 分钟收汁。"
    ],
    "tip": "小火慢焖，食材更入味软烂。"
  },
  {
    "id": "r271",
    "name": "萝卜焖牛肉",
    "emoji": "🥩",
    "cover": "linear-gradient(135deg,#f5e6ef,#e5c8dc)",
    "ingredients": [
      {
        "name": "白萝卜",
        "amount": "250g"
      },
      {
        "name": "牛肉",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 40,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 638,
      "protein": 70,
      "carb": 21,
      "fat": 30
    },
    "steps": [
      "牛肉切块焯水，白萝卜切块。",
      "炒香姜片，下牛肉翻炒上色。",
      "加白萝卜和调料，小火焖 30 分钟收汁。"
    ],
    "tip": "小火慢焖，食材更入味软烂。"
  },
  {
    "id": "r272",
    "name": "海带焖猪肉",
    "emoji": "🌊",
    "cover": "linear-gradient(135deg,#e8f2f7,#cfe3ef)",
    "ingredients": [
      {
        "name": "海带",
        "amount": "250g"
      },
      {
        "name": "猪肉",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 40,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 633,
      "protein": 53,
      "carb": 6,
      "fat": 42
    },
    "steps": [
      "猪肉切块焯水，海带切块。",
      "炒香姜片，下猪肉翻炒上色。",
      "加海带和调料，小火焖 30 分钟收汁。"
    ],
    "tip": "小火慢焖，食材更入味软烂。"
  },
  {
    "id": "r273",
    "name": "莲藕焖猪肉",
    "emoji": "🪷",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "莲藕",
        "amount": "250g"
      },
      {
        "name": "猪肉",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 40,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 420,
      "protein": 28,
      "carb": 30,
      "fat": 21
    },
    "steps": [
      "猪肉切块焯水，莲藕切块。",
      "炒香姜片，下猪肉翻炒上色。",
      "加莲藕和调料，小火焖 30 分钟收汁。"
    ],
    "tip": "小火慢焖，食材更入味软烂。"
  },
  {
    "id": "r274",
    "name": "山药焖鸡肉",
    "emoji": "🥔",
    "cover": "linear-gradient(135deg,#f7e7ee,#e9cbd9)",
    "ingredients": [
      {
        "name": "山药",
        "amount": "250g"
      },
      {
        "name": "鸡肉",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 40,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 551,
      "protein": 65,
      "carb": 31,
      "fat": 17
    },
    "steps": [
      "鸡肉切块焯水，山药切块。",
      "炒香姜片，下鸡肉翻炒上色。",
      "加山药和调料，小火焖 30 分钟收汁。"
    ],
    "tip": "小火慢焖，食材更入味软烂。"
  },
  {
    "id": "r275",
    "name": "香菇焖猪肉",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "香菇",
        "amount": "250g"
      },
      {
        "name": "猪肉",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 40,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 666,
      "protein": 55,
      "carb": 14,
      "fat": 42
    },
    "steps": [
      "猪肉切块焯水，香菇切块。",
      "炒香姜片，下猪肉翻炒上色。",
      "加香菇和调料，小火焖 30 分钟收汁。"
    ],
    "tip": "小火慢焖，食材更入味软烂。"
  },
  {
    "id": "r276",
    "name": "南瓜焖牛肉",
    "emoji": "🎃",
    "cover": "linear-gradient(135deg,#fff1d6,#ffe3a8)",
    "ingredients": [
      {
        "name": "南瓜",
        "amount": "250g"
      },
      {
        "name": "牛肉",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 40,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 583,
      "protein": 68,
      "carb": 14,
      "fat": 27
    },
    "steps": [
      "牛肉切块焯水，南瓜切块。",
      "炒香姜片，下牛肉翻炒上色。",
      "加南瓜和调料，小火焖 30 分钟收汁。"
    ],
    "tip": "小火慢焖，食材更入味软烂。"
  },
  {
    "id": "r277",
    "name": "冬瓜焖虾",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#fff1d6,#ffe3a8)",
    "ingredients": [
      {
        "name": "冬瓜",
        "amount": "250g"
      },
      {
        "name": "虾",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 40,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 353,
      "protein": 60,
      "carb": 9,
      "fat": 10
    },
    "steps": [
      "虾切块焯水，冬瓜切块。",
      "炒香姜片，下虾翻炒上色。",
      "加冬瓜和调料，小火焖 30 分钟收汁。"
    ],
    "tip": "小火慢焖，食材更入味软烂。"
  },
  {
    "id": "r278",
    "name": "白菜焖猪肉",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#fff0e6,#ffdcc4)",
    "ingredients": [
      {
        "name": "白菜",
        "amount": "250g"
      },
      {
        "name": "猪肉",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 40,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 643,
      "protein": 53,
      "carb": 9,
      "fat": 42
    },
    "steps": [
      "猪肉切块焯水，白菜切块。",
      "炒香姜片，下猪肉翻炒上色。",
      "加白菜和调料，小火焖 30 分钟收汁。"
    ],
    "tip": "小火慢焖，食材更入味软烂。"
  },
  {
    "id": "r279",
    "name": "豆角焖猪肉",
    "emoji": "🫛",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "豆角",
        "amount": "250g"
      },
      {
        "name": "猪肉",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "咸鲜",
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 40,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 678,
      "protein": 55,
      "carb": 16,
      "fat": 42
    },
    "steps": [
      "猪肉切块焯水，豆角切块。",
      "炒香姜片，下猪肉翻炒上色。",
      "加豆角和调料，小火焖 30 分钟收汁。"
    ],
    "tip": "小火慢焖，食材更入味软烂。"
  },
  {
    "id": "r280",
    "name": "青椒炒鸡蛋",
    "emoji": "🫑",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "青椒",
        "amount": "220g"
      },
      {
        "name": "鸡蛋",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 390,
      "protein": 26,
      "carb": 16,
      "fat": 23
    },
    "steps": [
      "鸡蛋处理成适口大小，青椒切好。",
      "热油下鸡蛋炒至变色盛出。",
      "下青椒炒熟，倒回鸡蛋调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r281",
    "name": "黄瓜炒鸡肉",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "黄瓜",
        "amount": "220g"
      },
      {
        "name": "鸡肉",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 357,
      "protein": 46,
      "carb": 9,
      "fat": 14
    },
    "steps": [
      "鸡肉处理成适口大小，黄瓜切好。",
      "热油下鸡肉炒至变色盛出。",
      "下黄瓜炒熟，倒回鸡肉调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r282",
    "name": "白菜炒虾",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#ffe7d1,#ffd0b0)",
    "ingredients": [
      {
        "name": "白菜",
        "amount": "220g"
      },
      {
        "name": "虾",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 298,
      "protein": 46,
      "carb": 9,
      "fat": 9
    },
    "steps": [
      "虾处理成适口大小，白菜切好。",
      "热油下虾炒至变色盛出。",
      "下白菜炒熟，倒回虾调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r283",
    "name": "豆角炒猪肉",
    "emoji": "🫛",
    "cover": "linear-gradient(135deg,#e9efe6,#d2e0cb)",
    "ingredients": [
      {
        "name": "豆角",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 529,
      "protein": 41,
      "carb": 16,
      "fat": 32
    },
    "steps": [
      "猪肉处理成适口大小，豆角切好。",
      "热油下猪肉炒至变色盛出。",
      "下豆角炒熟，倒回猪肉调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r284",
    "name": "芹菜炒牛肉",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "芹菜",
        "amount": "220g"
      },
      {
        "name": "牛肉",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 442,
      "protein": 49,
      "carb": 9,
      "fat": 21
    },
    "steps": [
      "牛肉处理成适口大小，芹菜切好。",
      "热油下牛肉炒至变色盛出。",
      "下芹菜炒熟，倒回牛肉调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r285",
    "name": "莴笋炒鸡蛋",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#f7ecd8,#e6d0a8)",
    "ingredients": [
      {
        "name": "莴笋",
        "amount": "220g"
      },
      {
        "name": "鸡蛋",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 375,
      "protein": 26,
      "carb": 11,
      "fat": 23
    },
    "steps": [
      "鸡蛋处理成适口大小，莴笋切好。",
      "热油下鸡蛋炒至变色盛出。",
      "下莴笋炒熟，倒回鸡蛋调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r286",
    "name": "香菇炒鸡肉",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#eaf3dd,#cfe3b6)",
    "ingredients": [
      {
        "name": "香菇",
        "amount": "220g"
      },
      {
        "name": "鸡肉",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 379,
      "protein": 48,
      "carb": 14,
      "fat": 14
    },
    "steps": [
      "鸡肉处理成适口大小，香菇切好。",
      "热油下鸡肉炒至变色盛出。",
      "下香菇炒熟，倒回鸡肉调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r287",
    "name": "木耳炒猪肉",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#fdeaf0,#f5d0dd)",
    "ingredients": [
      {
        "name": "木耳",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 520,
      "protein": 39,
      "carb": 16,
      "fat": 32
    },
    "steps": [
      "猪肉处理成适口大小，木耳切好。",
      "热油下猪肉炒至变色盛出。",
      "下木耳炒熟，倒回猪肉调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r288",
    "name": "菜花炒虾",
    "emoji": "🥦",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "菜花",
        "amount": "220g"
      },
      {
        "name": "虾",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 314,
      "protein": 48,
      "carb": 14,
      "fat": 9
    },
    "steps": [
      "虾处理成适口大小，菜花切好。",
      "热油下虾炒至变色盛出。",
      "下菜花炒熟，倒回虾调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r289",
    "name": "洋葱炒牛肉",
    "emoji": "🧅",
    "cover": "linear-gradient(135deg,#ffe7d1,#ffd0b0)",
    "ingredients": [
      {
        "name": "洋葱",
        "amount": "220g"
      },
      {
        "name": "牛肉",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 495,
      "protein": 49,
      "carb": 23,
      "fat": 21
    },
    "steps": [
      "牛肉处理成适口大小，洋葱切好。",
      "热油下牛肉炒至变色盛出。",
      "下洋葱炒熟，倒回牛肉调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r290",
    "name": "冬瓜炒虾",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#edf2dc,#d9e5bd)",
    "ingredients": [
      {
        "name": "冬瓜",
        "amount": "220g"
      },
      {
        "name": "虾",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 287,
      "protein": 44,
      "carb": 9,
      "fat": 9
    },
    "steps": [
      "虾处理成适口大小，冬瓜切好。",
      "热油下虾炒至变色盛出。",
      "下冬瓜炒熟，倒回虾调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r291",
    "name": "丝瓜炒鸡蛋",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "丝瓜",
        "amount": "220g"
      },
      {
        "name": "鸡蛋",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 386,
      "protein": 26,
      "carb": 13,
      "fat": 23
    },
    "steps": [
      "鸡蛋处理成适口大小，丝瓜切好。",
      "热油下鸡蛋炒至变色盛出。",
      "下丝瓜炒熟，倒回鸡蛋调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r292",
    "name": "苦瓜炒猪肉",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#eef0fa,#d6dcf4)",
    "ingredients": [
      {
        "name": "苦瓜",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 502,
      "protein": 39,
      "carb": 12,
      "fat": 32
    },
    "steps": [
      "猪肉处理成适口大小，苦瓜切好。",
      "热油下猪肉炒至变色盛出。",
      "下苦瓜炒熟，倒回猪肉调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r293",
    "name": "白萝卜炒鸡肉",
    "emoji": "🥕",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "白萝卜",
        "amount": "220g"
      },
      {
        "name": "鸡肉",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 368,
      "protein": 46,
      "carb": 14,
      "fat": 14
    },
    "steps": [
      "鸡肉处理成适口大小，白萝卜切好。",
      "热油下鸡肉炒至变色盛出。",
      "下白萝卜炒熟，倒回鸡肉调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r294",
    "name": "莲藕炒排骨",
    "emoji": "🪷",
    "cover": "linear-gradient(135deg,#eef0fa,#d6dcf4)",
    "ingredients": [
      {
        "name": "莲藕",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 326,
      "protein": 8,
      "carb": 55,
      "fat": 9
    },
    "steps": [
      "猪肉切块，莲藕切好。",
      "热油下猪肉炒至变色盛出。",
      "下莲藕炒熟，倒回猪肉调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r295",
    "name": "山药炒虾",
    "emoji": "🥔",
    "cover": "linear-gradient(135deg,#eaf3dd,#cfe3b6)",
    "ingredients": [
      {
        "name": "山药",
        "amount": "220g"
      },
      {
        "name": "虾",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 386,
      "protein": 48,
      "carb": 29,
      "fat": 9
    },
    "steps": [
      "虾处理成适口大小，山药切好。",
      "热油下虾炒至变色盛出。",
      "下山药炒熟，倒回虾调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r296",
    "name": "玉米炒鸡肉",
    "emoji": "🌽",
    "cover": "linear-gradient(135deg,#e8f2f7,#cfe3ef)",
    "ingredients": [
      {
        "name": "玉米",
        "amount": "220g"
      },
      {
        "name": "鸡肉",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 568,
      "protein": 52,
      "carb": 51,
      "fat": 16
    },
    "steps": [
      "鸡肉处理成适口大小，玉米切好。",
      "热油下鸡肉炒至变色盛出。",
      "下玉米炒熟，倒回鸡肉调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r297",
    "name": "豌豆炒猪肉",
    "emoji": "🫛",
    "cover": "linear-gradient(135deg,#eee3f5,#d7c3ec)",
    "ingredients": [
      {
        "name": "豌豆",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 639,
      "protein": 47,
      "carb": 45,
      "fat": 32
    },
    "steps": [
      "猪肉处理成适口大小，豌豆切好。",
      "热油下猪肉炒至变色盛出。",
      "下豌豆炒熟，倒回猪肉调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r298",
    "name": "秋葵炒牛肉",
    "emoji": "🌿",
    "cover": "linear-gradient(135deg,#fdeaf0,#f5d0dd)",
    "ingredients": [
      {
        "name": "秋葵",
        "amount": "220g"
      },
      {
        "name": "牛肉",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 479,
      "protein": 52,
      "carb": 18,
      "fat": 21
    },
    "steps": [
      "牛肉处理成适口大小，秋葵切好。",
      "热油下牛肉炒至变色盛出。",
      "下秋葵炒熟，倒回牛肉调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r299",
    "name": "茄子炒鸡肉",
    "emoji": "🍆",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "茄子",
        "amount": "220g"
      },
      {
        "name": "鸡肉",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 368,
      "protein": 46,
      "carb": 14,
      "fat": 14
    },
    "steps": [
      "鸡肉处理成适口大小，茄子切好。",
      "热油下鸡肉炒至变色盛出。",
      "下茄子炒熟，倒回鸡肉调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r300",
    "name": "菠菜炒猪肉",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "菠菜",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "180g"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "咸鲜"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 513,
      "protein": 43,
      "carb": 12,
      "fat": 32
    },
    "steps": [
      "猪肉处理成适口大小，菠菜切好。",
      "热油下猪肉炒至变色盛出。",
      "下菠菜炒熟，倒回猪肉调味翻匀。"
    ],
    "tip": "两种食材分别炒制，口感层次更好。"
  },
  {
    "id": "r301",
    "name": "鱼香肉丝",
    "emoji": "🥓",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "猪肉",
        "amount": "180g"
      },
      {
        "name": "木耳",
        "amount": "50g"
      },
      {
        "name": "胡萝卜",
        "amount": "1根"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡"
    ],
    "time": 25,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 468,
      "protein": 37,
      "carb": 6,
      "fat": 32
    },
    "steps": [
      "猪肉提前处理干净，木耳切片备用。",
      "锅中少油爆香，下猪肉煎炒至表面微焦。",
      "倒入木耳，调味后快速翻匀即可。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r302",
    "name": "水煮牛肉",
    "emoji": "🥩",
    "cover": "linear-gradient(135deg,#e7f3e2,#cbe6c2)",
    "ingredients": [
      {
        "name": "牛肉",
        "amount": "220g"
      },
      {
        "name": "豆芽",
        "amount": "150g"
      },
      {
        "name": "干辣椒",
        "amount": "4个"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 22,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 680,
      "protein": 53,
      "carb": 66,
      "fat": 18
    },
    "steps": [
      "牛肉切好，豆芽处理成适口大小。",
      "热锅下油，先炒牛肉至变色，再加入豆芽翻炒均匀。",
      "加少许盐、生抽调味，大火收汁后出锅。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r303",
    "name": "回锅肉",
    "emoji": "🍖",
    "cover": "linear-gradient(135deg,#eaf3dd,#cfe3b6)",
    "ingredients": [
      {
        "name": "猪肉",
        "amount": "200g"
      },
      {
        "name": "青椒",
        "amount": "2个"
      },
      {
        "name": "洋葱",
        "amount": "半个"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡"
    ],
    "time": 28,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 547,
      "protein": 42,
      "carb": 14,
      "fat": 35
    },
    "steps": [
      "猪肉切好，青椒处理成适口大小。",
      "热锅下油，先炒猪肉至变色，再加入青椒翻炒均匀。",
      "加少许盐、生抽调味，大火收汁后出锅。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r304",
    "name": "糖醋里脊",
    "emoji": "🥓",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "猪肉",
        "amount": "220g"
      },
      {
        "name": "鸡蛋",
        "amount": "1个"
      },
      {
        "name": "面粉",
        "amount": "60g"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "清淡"
    ],
    "goals": [
      "均衡"
    ],
    "time": 31,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 680,
      "protein": 48,
      "carb": 36,
      "fat": 36
    },
    "steps": [
      "猪肉提前处理干净，鸡蛋切片备用。",
      "锅中少油爆香，下猪肉煎炒至表面微焦。",
      "倒入鸡蛋，调味后快速翻匀即可。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r305",
    "name": "酱香肉丝卷",
    "emoji": "🥓",
    "cover": "linear-gradient(135deg,#fff0e6,#ffdcc4)",
    "ingredients": [
      {
        "name": "猪肉",
        "amount": "180g"
      },
      {
        "name": "黄瓜",
        "amount": "1根"
      },
      {
        "name": "葱",
        "amount": "2根"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡"
    ],
    "time": 31,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 466,
      "protein": 38,
      "carb": 5,
      "fat": 32
    },
    "steps": [
      "猪肉提前处理干净，黄瓜切片备用。",
      "锅中少油爆香，下猪肉煎炒至表面微焦。",
      "倒入黄瓜，调味后快速翻匀即可。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r306",
    "name": "辣子鸡",
    "emoji": "🍗",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "鸡肉",
        "amount": "250g"
      },
      {
        "name": "干辣椒",
        "amount": "6个"
      },
      {
        "name": "花生",
        "amount": "50g"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "香辣"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 22,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 680,
      "protein": 47,
      "carb": 68,
      "fat": 21
    },
    "steps": [
      "鸡肉切好，干辣椒处理成适口大小。",
      "热锅下油，先炒鸡肉至变色，再加入干辣椒翻炒均匀。",
      "加少许盐、生抽调味，大火收汁后出锅。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r307",
    "name": "黑椒牛柳",
    "emoji": "🥩",
    "cover": "linear-gradient(135deg,#eee3f5,#d7c3ec)",
    "ingredients": [
      {
        "name": "牛肉",
        "amount": "220g"
      },
      {
        "name": "洋葱",
        "amount": "半个"
      },
      {
        "name": "青椒",
        "amount": "1个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "清淡"
    ],
    "goals": [
      "均衡"
    ],
    "time": 25,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 512,
      "protein": 59,
      "carb": 12,
      "fat": 25
    },
    "steps": [
      "牛肉提前处理干净，洋葱切片备用。",
      "锅中少油爆香，下牛肉煎炒至表面微焦。",
      "倒入洋葱，调味后快速翻匀即可。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r308",
    "name": "蚝油生菜",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "生菜",
        "amount": "300g"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "清淡"
    ],
    "goals": [
      "均衡"
    ],
    "time": 25,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 132,
      "protein": 4,
      "carb": 13,
      "fat": 7
    },
    "steps": [
      "生菜提前处理干净，大蒜切片备用。",
      "锅中少油爆香，下生菜煎炒至表面微焦。",
      "倒入大蒜，调味后快速翻匀即可。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r309",
    "name": "上汤娃娃菜",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#f7ecd8,#e6d0a8)",
    "ingredients": [
      {
        "name": "白菜",
        "amount": "300g"
      },
      {
        "name": "香菇",
        "amount": "4朵"
      },
      {
        "name": "鸡蛋",
        "amount": "1个"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡"
    ],
    "time": 28,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 209,
      "protein": 11,
      "carb": 14,
      "fat": 12
    },
    "steps": [
      "白菜切好，香菇处理成适口大小。",
      "热锅下油，先炒白菜至变色，再加入香菇翻炒均匀。",
      "加少许盐、生抽调味，大火收汁后出锅。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r310",
    "name": "香辣干煸豆角",
    "emoji": "🫛",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "豆角",
        "amount": "250g"
      },
      {
        "name": "猪肉",
        "amount": "80g"
      },
      {
        "name": "干辣椒",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "香辣"
    ],
    "goals": [
      "均衡"
    ],
    "time": 22,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 680,
      "protein": 35,
      "carb": 81,
      "fat": 19
    },
    "steps": [
      "豆角切好，猪肉处理成适口大小。",
      "热锅下油，先炒豆角至变色，再加入猪肉翻炒均匀。",
      "加少许盐、生抽调味，大火收汁后出锅。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r311",
    "name": "三鲜素煲",
    "emoji": "🥔",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "土豆",
        "amount": "1个"
      },
      {
        "name": "茄子",
        "amount": "1根"
      },
      {
        "name": "青椒",
        "amount": "1个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "清淡"
    ],
    "goals": [
      "均衡"
    ],
    "time": 25,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 123,
      "protein": 2,
      "carb": 13,
      "fat": 7
    },
    "steps": [
      "土豆提前处理干净，茄子切片备用。",
      "锅中少油爆香，下土豆煎炒至表面微焦。",
      "倒入茄子，调味后快速翻匀即可。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r312",
    "name": "醋溜土豆丝",
    "emoji": "🥔",
    "cover": "linear-gradient(135deg,#e8f2f7,#cfe3ef)",
    "ingredients": [
      {
        "name": "土豆",
        "amount": "2个"
      },
      {
        "name": "干辣椒",
        "amount": "2个"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡"
    ],
    "time": 25,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 463,
      "protein": 15,
      "carb": 72,
      "fat": 9
    },
    "steps": [
      "土豆提前处理干净，干辣椒切片备用。",
      "锅中少油爆香，下土豆煎炒至表面微焦。",
      "倒入干辣椒，调味后快速翻匀即可。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r313",
    "name": "酸辣藕丁",
    "emoji": "🪷",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "莲藕",
        "amount": "250g"
      },
      {
        "name": "干辣椒",
        "amount": "3个"
      },
      {
        "name": "青椒",
        "amount": "1个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "香辣"
    ],
    "goals": [
      "均衡"
    ],
    "time": 31,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 680,
      "protein": 23,
      "carb": 115,
      "fat": 10
    },
    "steps": [
      "莲藕提前处理干净，干辣椒切片备用。",
      "锅中少油爆香，下莲藕煎炒至表面微焦。",
      "倒入干辣椒，调味后快速翻匀即可。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r314",
    "name": "番茄炖牛肉",
    "emoji": "🍅",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "西红柿",
        "amount": "3个"
      },
      {
        "name": "牛肉",
        "amount": "250g"
      },
      {
        "name": "洋葱",
        "amount": "半个"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 28,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 582,
      "protein": 68,
      "carb": 15,
      "fat": 27
    },
    "steps": [
      "西红柿切好，牛肉处理成适口大小。",
      "热锅下油，先炒西红柿至变色，再加入牛肉翻炒均匀。",
      "加少许盐、生抽调味，大火收汁后出锅。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r315",
    "name": "土豆炖牛肉",
    "emoji": "🥔",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "土豆",
        "amount": "2个"
      },
      {
        "name": "牛肉",
        "amount": "220g"
      },
      {
        "name": "胡萝卜",
        "amount": "1根"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡"
    ],
    "time": 25,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 554,
      "protein": 60,
      "carb": 21,
      "fat": 25
    },
    "steps": [
      "土豆提前处理干净，牛肉切片备用。",
      "锅中少油爆香，下土豆煎炒至表面微焦。",
      "倒入牛肉，调味后快速翻匀即可。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r316",
    "name": "胡萝卜炖羊肉",
    "emoji": "🥕",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "胡萝卜",
        "amount": "2根"
      },
      {
        "name": "羊肉",
        "amount": "220g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "清淡"
    ],
    "goals": [
      "均衡"
    ],
    "time": 25,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 556,
      "protein": 43,
      "carb": 10,
      "fat": 38
    },
    "steps": [
      "胡萝卜提前处理干净，羊肉切片备用。",
      "锅中少油爆香，下胡萝卜煎炒至表面微焦。",
      "倒入羊肉，调味后快速翻匀即可。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r317",
    "name": "蒜香排骨",
    "emoji": "🍖",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "猪肉",
        "amount": "280g"
      },
      {
        "name": "大蒜",
        "amount": "5瓣"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "清淡"
    ],
    "goals": [
      "均衡"
    ],
    "time": 31,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 680,
      "protein": 55,
      "carb": 11,
      "fat": 45
    },
    "steps": [
      "猪肉提前处理干净，大蒜切片备用。",
      "锅中少油爆香，下猪肉煎炒至表面微焦。",
      "倒入大蒜，调味后快速翻匀即可。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r318",
    "name": "照烧鸡肉",
    "emoji": "🍗",
    "cover": "linear-gradient(135deg,#fff1d6,#ffe3a8)",
    "ingredients": [
      {
        "name": "鸡肉",
        "amount": "220g"
      },
      {
        "name": "姜",
        "amount": "3片"
      },
      {
        "name": "葱",
        "amount": "2根"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 22,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 396,
      "protein": 54,
      "carb": 8,
      "fat": 16
    },
    "steps": [
      "鸡肉切好，姜处理成适口大小。",
      "热锅下油，先炒鸡肉至变色，再加入姜翻炒均匀。",
      "加少许盐、生抽调味，大火收汁后出锅。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r319",
    "name": "椒盐煎带鱼",
    "emoji": "🐠",
    "cover": "linear-gradient(135deg,#e7f3e2,#cbe6c2)",
    "ingredients": [
      {
        "name": "带鱼",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "香辣"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 28,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 403,
      "protein": 45,
      "carb": 7,
      "fat": 20
    },
    "steps": [
      "带鱼切好，姜处理成适口大小。",
      "热锅下油，先炒带鱼至变色，再加入姜翻炒均匀。",
      "加少许盐、生抽调味，大火收汁后出锅。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r320",
    "name": "椒盐虾",
    "emoji": "🦐",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "虾",
        "amount": "250g"
      },
      {
        "name": "干辣椒",
        "amount": "2个"
      },
      {
        "name": "葱",
        "amount": "2根"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "香辣"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 22,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 629,
      "protein": 73,
      "carb": 54,
      "fat": 12
    },
    "steps": [
      "虾切好，干辣椒处理成适口大小。",
      "热锅下油，先炒虾至变色，再加入干辣椒翻炒均匀。",
      "加少许盐、生抽调味，大火收汁后出锅。"
    ],
    "tip": "食材沥干再下锅，炒出来更香也不易出水。"
  },
  {
    "id": "r321",
    "name": "甜玉米肉汤",
    "emoji": "🎃",
    "cover": "linear-gradient(135deg,#ffe7d1,#ffd0b0)",
    "ingredients": [
      {
        "name": "玉米",
        "amount": "1根"
      },
      {
        "name": "猪肉",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "减脂"
    ],
    "time": 35,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 589,
      "protein": 52,
      "carb": 11,
      "fat": 37
    },
    "steps": [
      "玉米处理干净，猪肉切块。",
      "锅中加水，放入玉米与姜片，大火煮沸后转小火。",
      "加入猪肉煮至熟透，最后加盐调味。"
    ],
    "tip": "先大火煮沸再转小火慢炖，汤色更清亮。"
  },
  {
    "id": "r322",
    "name": "萝卜羊肉汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#fff0e6,#ffdcc4)",
    "ingredients": [
      {
        "name": "白萝卜",
        "amount": "300g"
      },
      {
        "name": "羊肉",
        "amount": "220g"
      },
      {
        "name": "姜",
        "amount": "4片"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "减脂",
      "增肌"
    ],
    "time": 38,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 547,
      "protein": 45,
      "carb": 21,
      "fat": 33
    },
    "steps": [
      "白萝卜处理干净，羊肉切块。",
      "锅中加水，放入白萝卜与姜片，大火煮沸后转小火。",
      "加入羊肉煮至熟透，最后加盐调味。"
    ],
    "tip": "先大火煮沸再转小火慢炖，汤色更清亮。"
  },
  {
    "id": "r323",
    "name": "冬瓜虾仁汤",
    "emoji": "🦐",
    "cover": "linear-gradient(135deg,#fdeaf0,#f5d0dd)",
    "ingredients": [
      {
        "name": "冬瓜",
        "amount": "300g"
      },
      {
        "name": "虾",
        "amount": "150g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "减脂"
    ],
    "time": 35,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 208,
      "protein": 36,
      "carb": 12,
      "fat": 3
    },
    "steps": [
      "冬瓜处理干净，虾切块。",
      "锅中加水，放入冬瓜与姜片，大火煮沸后转小火。",
      "加入虾煮至熟透，最后加盐调味。"
    ],
    "tip": "先大火煮沸再转小火慢炖，汤色更清亮。"
  },
  {
    "id": "r324",
    "name": "紫菜鸡蛋汤",
    "emoji": "🍗",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "紫菜",
        "amount": "10g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "清淡"
    ],
    "goals": [
      "均衡",
      "减脂"
    ],
    "time": 35,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 179,
      "protein": 16,
      "carb": 5,
      "fat": 10
    },
    "steps": [
      "紫菜处理干净，鸡蛋切块。",
      "锅中加水，放入紫菜与姜片，大火煮沸后转小火。",
      "加入鸡蛋煮至熟透，最后加盐调味。"
    ],
    "tip": "先大火煮沸再转小火慢炖，汤色更清亮。"
  },
  {
    "id": "r325",
    "name": "鲫鱼豆腐汤",
    "emoji": "🐟",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "鱼肉",
        "amount": "250g"
      },
      {
        "name": "豆腐",
        "amount": "200g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "减脂"
    ],
    "time": 35,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 455,
      "protein": 61,
      "carb": 9,
      "fat": 19
    },
    "steps": [
      "鱼肉处理干净，豆腐切块。",
      "锅中加水，放入鱼肉与姜片，大火煮沸后转小火。",
      "加入豆腐煮至熟透，最后加盐调味。"
    ],
    "tip": "先大火煮沸再转小火慢炖，汤色更清亮。"
  },
  {
    "id": "r326",
    "name": "南瓜小米羹",
    "emoji": "🌽",
    "cover": "linear-gradient(135deg,#f7e7ee,#e9cbd9)",
    "ingredients": [
      {
        "name": "南瓜",
        "amount": "250g"
      },
      {
        "name": "小米",
        "amount": "80g"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "减脂"
    ],
    "time": 32,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 356,
      "protein": 10,
      "carb": 73,
      "fat": 4
    },
    "steps": [
      "南瓜处理干净，小米切块。",
      "锅中加水，放入南瓜与姜片，大火煮沸后转小火。",
      "加入小米煮至熟透，最后加盐调味。"
    ],
    "tip": "先大火煮沸再转小火慢炖，汤色更清亮。"
  },
  {
    "id": "r327",
    "name": "银耳红枣羹",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "银耳",
        "amount": "30g"
      },
      {
        "name": "红枣",
        "amount": "8颗"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "清淡"
    ],
    "goals": [
      "均衡",
      "减脂"
    ],
    "time": 41,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 323,
      "protein": 6,
      "carb": 85,
      "fat": 1
    },
    "steps": [
      "银耳处理干净，红枣切块。",
      "锅中加水，放入银耳与姜片，大火煮沸后转小火。",
      "加入红枣煮至熟透，最后加盐调味。"
    ],
    "tip": "先大火煮沸再转小火慢炖，汤色更清亮。"
  },
  {
    "id": "r328",
    "name": "山药排骨汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "山药",
        "amount": "250g"
      },
      {
        "name": "猪肉",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "减脂"
    ],
    "time": 32,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 680,
      "protein": 54,
      "carb": 34,
      "fat": 36
    },
    "steps": [
      "山药处理干净，猪肉切块。",
      "锅中加水，放入山药与姜片，大火煮沸后转小火。",
      "加入猪肉煮至熟透，最后加盐调味。"
    ],
    "tip": "先大火煮沸再转小火慢炖，汤色更清亮。"
  },
  {
    "id": "r329",
    "name": "西红柿牛肉汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#eef0fa,#d6dcf4)",
    "ingredients": [
      {
        "name": "西红柿",
        "amount": "3个"
      },
      {
        "name": "牛肉",
        "amount": "200g"
      },
      {
        "name": "洋葱",
        "amount": "半个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "清淡"
    ],
    "goals": [
      "均衡",
      "减脂",
      "增肌"
    ],
    "time": 38,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 437,
      "protein": 55,
      "carb": 15,
      "fat": 17
    },
    "steps": [
      "西红柿处理干净，牛肉切块。",
      "锅中加水，放入西红柿与姜片，大火煮沸后转小火。",
      "加入牛肉煮至熟透，最后加盐调味。"
    ],
    "tip": "先大火煮沸再转小火慢炖，汤色更清亮。"
  },
  {
    "id": "r330",
    "name": "菌菇鸡汤",
    "emoji": "🍗",
    "cover": "linear-gradient(135deg,#fff0e6,#ffdcc4)",
    "ingredients": [
      {
        "name": "香菇",
        "amount": "6朵"
      },
      {
        "name": "鸡肉",
        "amount": "250g"
      },
      {
        "name": "姜",
        "amount": "3片"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "减脂",
      "增肌"
    ],
    "time": 38,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 394,
      "protein": 63,
      "carb": 11,
      "fat": 12
    },
    "steps": [
      "香菇处理干净，鸡肉切块。",
      "锅中加水，放入香菇与姜片，大火煮沸后转小火。",
      "加入鸡肉煮至熟透，最后加盐调味。"
    ],
    "tip": "先大火煮沸再转小火慢炖，汤色更清亮。"
  },
  {
    "id": "r331",
    "name": "丝瓜蛤蜊汤",
    "emoji": "🐚",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "丝瓜",
        "amount": "250g"
      },
      {
        "name": "蛤蜊",
        "amount": "200g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "减脂"
    ],
    "time": 41,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 198,
      "protein": 23,
      "carb": 19,
      "fat": 3
    },
    "steps": [
      "丝瓜处理干净，蛤蜊切块。",
      "锅中加水，放入丝瓜与姜片，大火煮沸后转小火。",
      "加入蛤蜊煮至熟透，最后加盐调味。"
    ],
    "tip": "先大火煮沸再转小火慢炖，汤色更清亮。"
  },
  {
    "id": "r332",
    "name": "韭菜鸡蛋汤",
    "emoji": "🍗",
    "cover": "linear-gradient(135deg,#e8f2f7,#cfe3ef)",
    "ingredients": [
      {
        "name": "韭菜",
        "amount": "100g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "清淡"
    ],
    "goals": [
      "均衡",
      "减脂"
    ],
    "time": 41,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 180,
      "protein": 15,
      "carb": 6,
      "fat": 10
    },
    "steps": [
      "韭菜处理干净，鸡蛋切块。",
      "锅中加水，放入韭菜与姜片，大火煮沸后转小火。",
      "加入鸡蛋煮至熟透，最后加盐调味。"
    ],
    "tip": "先大火煮沸再转小火慢炖，汤色更清亮。"
  },
  {
    "id": "r333",
    "name": "苦瓜瘦肉汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#edf2dc,#d9e5bd)",
    "ingredients": [
      {
        "name": "苦瓜",
        "amount": "200g"
      },
      {
        "name": "猪肉",
        "amount": "180g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "减脂"
    ],
    "time": 41,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 440,
      "protein": 38,
      "carb": 11,
      "fat": 27
    },
    "steps": [
      "苦瓜处理干净，猪肉切块。",
      "锅中加水，放入苦瓜与姜片，大火煮沸后转小火。",
      "加入猪肉煮至熟透，最后加盐调味。"
    ],
    "tip": "先大火煮沸再转小火慢炖，汤色更清亮。"
  },
  {
    "id": "r334",
    "name": "白菜猪肉汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#fdf0e3,#f2d9bd)",
    "ingredients": [
      {
        "name": "白菜",
        "amount": "300g"
      },
      {
        "name": "猪肉",
        "amount": "180g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "清淡"
    ],
    "goals": [
      "均衡",
      "减脂"
    ],
    "time": 38,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 453,
      "protein": 39,
      "carb": 12,
      "fat": 27
    },
    "steps": [
      "白菜处理干净，猪肉切块。",
      "锅中加水，放入白菜与姜片，大火煮沸后转小火。",
      "加入猪肉煮至熟透，最后加盐调味。"
    ],
    "tip": "先大火煮沸再转小火慢炖，汤色更清亮。"
  },
  {
    "id": "r335",
    "name": "海带肉片汤",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "海带",
        "amount": "150g"
      },
      {
        "name": "猪肉",
        "amount": "180g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "减脂"
    ],
    "time": 41,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 421,
      "protein": 38,
      "carb": 6,
      "fat": 27
    },
    "steps": [
      "海带处理干净，猪肉切块。",
      "锅中加水，放入海带与姜片，大火煮沸后转小火。",
      "加入猪肉煮至熟透，最后加盐调味。"
    ],
    "tip": "先大火煮沸再转小火慢炖，汤色更清亮。"
  },
  {
    "id": "r336",
    "name": "香葱拌面",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#edf2dc,#d9e5bd)",
    "ingredients": [
      {
        "name": "面条",
        "amount": "200g"
      },
      {
        "name": "葱",
        "amount": "3根"
      },
      {
        "name": "大蒜",
        "amount": "2瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 26,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 381,
      "protein": 12,
      "carb": 64,
      "fat": 9
    },
    "steps": [
      "面条准备好，葱切丁备用。",
      "锅中热油，先将葱炒香，再加入面条翻匀。",
      "按口味加盐和生抽调味，炒匀即可。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r337",
    "name": "炸酱面",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "面条",
        "amount": "200g"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      },
      {
        "name": "黄瓜",
        "amount": "1根"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 23,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 661,
      "protein": 40,
      "carb": 57,
      "fat": 30
    },
    "steps": [
      "面条加水煮熟或蒸熟，捞出备用。",
      "猪肉处理好后与面条混合。",
      "淋上少许调味汁，拌匀即可享用。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r338",
    "name": "担担面",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "面条",
        "amount": "200g"
      },
      {
        "name": "猪肉",
        "amount": "120g"
      },
      {
        "name": "干辣椒",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 26,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 680,
      "protein": 34,
      "carb": 86,
      "fat": 19
    },
    "steps": [
      "面条准备好，猪肉切丁备用。",
      "锅中热油，先将猪肉炒香，再加入面条翻匀。",
      "按口味加盐和生抽调味，炒匀即可。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r339",
    "name": "红烧牛肉面",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "面条",
        "amount": "200g"
      },
      {
        "name": "牛肉",
        "amount": "180g"
      },
      {
        "name": "白菜",
        "amount": "150g"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 29,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 680,
      "protein": 57,
      "carb": 60,
      "fat": 23
    },
    "steps": [
      "面条加水煮熟或蒸熟，捞出备用。",
      "牛肉处理好后与面条混合。",
      "淋上少许调味汁，拌匀即可享用。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r340",
    "name": "阳春面",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#f7ecd8,#e6d0a8)",
    "ingredients": [
      {
        "name": "面条",
        "amount": "200g"
      },
      {
        "name": "葱",
        "amount": "2根"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 20,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 359,
      "protein": 11,
      "carb": 60,
      "fat": 9
    },
    "steps": [
      "面条准备好，葱切丁备用。",
      "锅中热油，先将葱炒香，再加入面条翻匀。",
      "按口味加盐和生抽调味，炒匀即可。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r341",
    "name": "葱油饼",
    "emoji": "🥟",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "面粉",
        "amount": "200g"
      },
      {
        "name": "葱",
        "amount": "3根"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 20,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 680,
      "protein": 20,
      "carb": 125,
      "fat": 8
    },
    "steps": [
      "面粉准备好，葱切丁备用。",
      "锅中热油，先将葱炒香，再加入面粉翻匀。",
      "按口味加盐和生抽调味，炒匀即可。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r342",
    "name": "手抓饭",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "米饭",
        "amount": "2碗"
      },
      {
        "name": "羊肉",
        "amount": "180g"
      },
      {
        "name": "胡萝卜",
        "amount": "1根"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 23,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 680,
      "protein": 35,
      "carb": 80,
      "fat": 24
    },
    "steps": [
      "米饭加水煮熟或蒸熟，捞出备用。",
      "羊肉处理好后与米饭混合。",
      "淋上少许调味汁，拌匀即可享用。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r343",
    "name": "韭菜鸡蛋饺子",
    "emoji": "🥟",
    "cover": "linear-gradient(135deg,#f3efe0,#e2dbc0)",
    "ingredients": [
      {
        "name": "面粉",
        "amount": "220g"
      },
      {
        "name": "韭菜",
        "amount": "150g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 29,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 680,
      "protein": 26,
      "carb": 109,
      "fat": 12
    },
    "steps": [
      "面粉加水煮熟或蒸熟，捞出备用。",
      "韭菜处理好后与面粉混合。",
      "淋上少许调味汁，拌匀即可享用。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r344",
    "name": "猪肉白菜饺子",
    "emoji": "🥟",
    "cover": "linear-gradient(135deg,#f7e7ee,#e9cbd9)",
    "ingredients": [
      {
        "name": "面粉",
        "amount": "220g"
      },
      {
        "name": "猪肉",
        "amount": "180g"
      },
      {
        "name": "白菜",
        "amount": "200g"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 20,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 680,
      "protein": 33,
      "carb": 88,
      "fat": 19
    },
    "steps": [
      "面粉准备好，猪肉切丁备用。",
      "锅中热油，先将猪肉炒香，再加入面粉翻匀。",
      "按口味加盐和生抽调味，炒匀即可。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r345",
    "name": "三鲜馄饨",
    "emoji": "🥟",
    "cover": "linear-gradient(135deg,#fff0e6,#ffdcc4)",
    "ingredients": [
      {
        "name": "面粉",
        "amount": "200g"
      },
      {
        "name": "虾",
        "amount": "150g"
      },
      {
        "name": "猪肉",
        "amount": "100g"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 29,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 680,
      "protein": 46,
      "carb": 86,
      "fat": 15
    },
    "steps": [
      "面粉加水煮熟或蒸熟，捞出备用。",
      "虾处理好后与面粉混合。",
      "淋上少许调味汁，拌匀即可享用。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r346",
    "name": "南瓜饼",
    "emoji": "🥟",
    "cover": "linear-gradient(135deg,#eef3e2,#d4e4bd)",
    "ingredients": [
      {
        "name": "南瓜",
        "amount": "250g"
      },
      {
        "name": "面粉",
        "amount": "150g"
      },
      {
        "name": "鸡蛋",
        "amount": "1个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "清淡"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 29,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 680,
      "protein": 24,
      "carb": 112,
      "fat": 12
    },
    "steps": [
      "南瓜加水煮熟或蒸熟，捞出备用。",
      "面粉处理好后与南瓜混合。",
      "淋上少许调味汁，拌匀即可享用。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r347",
    "name": "红薯饼",
    "emoji": "🥟",
    "cover": "linear-gradient(135deg,#e8f2f7,#cfe3ef)",
    "ingredients": [
      {
        "name": "红薯",
        "amount": "250g"
      },
      {
        "name": "面粉",
        "amount": "150g"
      },
      {
        "name": "鸡蛋",
        "amount": "1个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "清淡"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 29,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 680,
      "protein": 21,
      "carb": 121,
      "fat": 10
    },
    "steps": [
      "红薯加水煮熟或蒸熟，捞出备用。",
      "面粉处理好后与红薯混合。",
      "淋上少许调味汁，拌匀即可享用。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r348",
    "name": "山药糕",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#e9efe6,#d2e0cb)",
    "ingredients": [
      {
        "name": "山药",
        "amount": "300g"
      },
      {
        "name": "红枣",
        "amount": "6颗"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 29,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 426,
      "protein": 8,
      "carb": 85,
      "fat": 7
    },
    "steps": [
      "山药加水煮熟或蒸熟，捞出备用。",
      "红枣处理好后与山药混合。",
      "淋上少许调味汁，拌匀即可享用。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r349",
    "name": "紫菜饭团",
    "emoji": "🍙",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "米饭",
        "amount": "2碗"
      },
      {
        "name": "紫菜",
        "amount": "10g"
      },
      {
        "name": "鸡蛋",
        "amount": "1个"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 26,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 626,
      "protein": 21,
      "carb": 109,
      "fat": 12
    },
    "steps": [
      "米饭准备好，紫菜切丁备用。",
      "锅中热油，先将紫菜炒香，再加入米饭翻匀。",
      "按口味加盐和生抽调味，炒匀即可。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r350",
    "name": "牛油果吐司",
    "emoji": "🍞",
    "cover": "linear-gradient(135deg,#f3efe0,#e2dbc0)",
    "ingredients": [
      {
        "name": "全麦面包",
        "amount": "2片"
      },
      {
        "name": "牛油果",
        "amount": "1个"
      },
      {
        "name": "鸡蛋",
        "amount": "1个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "清淡"
    ],
    "goals": [
      "均衡",
      "快手",
      "增肌"
    ],
    "time": 26,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 291,
      "protein": 11,
      "carb": 17,
      "fat": 20
    },
    "steps": [
      "全麦面包准备好，牛油果切丁备用。",
      "锅中热油，先将牛油果炒香，再加入全麦面包翻匀。",
      "按口味加盐和生抽调味，炒匀即可。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r351",
    "name": "花生酱吐司",
    "emoji": "🍞",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "全麦面包",
        "amount": "2片"
      },
      {
        "name": "花生",
        "amount": "40g"
      },
      {
        "name": "牛奶",
        "amount": "200ml"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "清淡"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 29,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 474,
      "protein": 20,
      "carb": 29,
      "fat": 34
    },
    "steps": [
      "全麦面包加水煮熟或蒸熟，捞出备用。",
      "花生处理好后与全麦面包混合。",
      "淋上少许调味汁，拌匀即可享用。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r352",
    "name": "水果燕麦碗",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#fff1d6,#ffe3a8)",
    "ingredients": [
      {
        "name": "燕麦",
        "amount": "60g"
      },
      {
        "name": "香蕉",
        "amount": "1根"
      },
      {
        "name": "草莓",
        "amount": "100g"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 26,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 357,
      "protein": 12,
      "carb": 55,
      "fat": 11
    },
    "steps": [
      "燕麦准备好，香蕉切丁备用。",
      "锅中热油，先将香蕉炒香，再加入燕麦翻匀。",
      "按口味加盐和生抽调味，炒匀即可。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r353",
    "name": "莓果酸奶杯",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#eee3f5,#d7c3ec)",
    "ingredients": [
      {
        "name": "酸奶",
        "amount": "200g"
      },
      {
        "name": "草莓",
        "amount": "100g"
      },
      {
        "name": "猕猴桃",
        "amount": "1个"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 20,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 272,
      "protein": 8,
      "carb": 36,
      "fat": 11
    },
    "steps": [
      "酸奶准备好，草莓切丁备用。",
      "锅中热油，先将草莓炒香，再加入酸奶翻匀。",
      "按口味加盐和生抽调味，炒匀即可。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r354",
    "name": "番茄鸡蛋面",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "面条",
        "amount": "200g"
      },
      {
        "name": "西红柿",
        "amount": "2个"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "快手",
      "增肌"
    ],
    "time": 26,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 503,
      "protein": 24,
      "carb": 61,
      "fat": 18
    },
    "steps": [
      "面条准备好，西红柿切丁备用。",
      "锅中热油，先将西红柿炒香，再加入面条翻匀。",
      "按口味加盐和生抽调味，炒匀即可。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r355",
    "name": "虾仁米线",
    "emoji": "🍜",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "米线",
        "amount": "200g"
      },
      {
        "name": "虾",
        "amount": "150g"
      },
      {
        "name": "白菜",
        "amount": "150g"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 29,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 680,
      "protein": 38,
      "carb": 117,
      "fat": 8
    },
    "steps": [
      "米线加水煮熟或蒸熟，捞出备用。",
      "虾处理好后与米线混合。",
      "淋上少许调味汁，拌匀即可享用。"
    ],
    "tip": "主食类趁热吃口感最好，剩余可冷藏保存。"
  },
  {
    "id": "r356",
    "name": "鸡胸肉沙拉",
    "emoji": "🥗",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "鸡肉",
        "amount": "180g"
      },
      {
        "name": "生菜",
        "amount": "150g"
      },
      {
        "name": "黄瓜",
        "amount": "1根"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "减脂",
      "素食"
    ],
    "time": 16,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 333,
      "protein": 45,
      "carb": 5,
      "fat": 14
    },
    "steps": [
      "鸡肉洗净切好，生菜处理成适口大小。",
      "所有食材放入大碗中，加少许盐、橄榄油和柠檬汁。",
      "轻轻拌匀，装盘即可。"
    ],
    "tip": "调味汁最后再淋，蔬菜会更爽脆。"
  },
  {
    "id": "r357",
    "name": "牛油果蛋沙拉",
    "emoji": "🥗",
    "cover": "linear-gradient(135deg,#e9efe6,#d2e0cb)",
    "ingredients": [
      {
        "name": "牛油果",
        "amount": "1个"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      },
      {
        "name": "生菜",
        "amount": "150g"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "减脂",
      "素食"
    ],
    "time": 13,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 313,
      "protein": 16,
      "carb": 10,
      "fat": 24
    },
    "steps": [
      "牛油果洗净切好，鸡蛋处理成适口大小。",
      "所有食材放入大碗中，加少许盐、橄榄油和柠檬汁。",
      "轻轻拌匀，装盘即可。"
    ],
    "tip": "调味汁最后再淋，蔬菜会更爽脆。"
  },
  {
    "id": "r358",
    "name": "虾仁牛油果沙拉",
    "emoji": "🥗",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "虾",
        "amount": "150g"
      },
      {
        "name": "牛油果",
        "amount": "1个"
      },
      {
        "name": "生菜",
        "amount": "150g"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "减脂",
      "素食"
    ],
    "time": 19,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 318,
      "protein": 39,
      "carb": 9,
      "fat": 16
    },
    "steps": [
      "虾洗净切好，牛油果处理成适口大小。",
      "所有食材放入大碗中，加少许盐、橄榄油和柠檬汁。",
      "轻轻拌匀，装盘即可。"
    ],
    "tip": "调味汁最后再淋，蔬菜会更爽脆。"
  },
  {
    "id": "r359",
    "name": "玉米粒沙拉",
    "emoji": "🥗",
    "cover": "linear-gradient(135deg,#e8f2f7,#cfe3ef)",
    "ingredients": [
      {
        "name": "玉米",
        "amount": "1根"
      },
      {
        "name": "黄瓜",
        "amount": "1根"
      },
      {
        "name": "西红柿",
        "amount": "1个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "减脂",
      "素食"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 112,
      "protein": 2,
      "carb": 10,
      "fat": 8
    },
    "steps": [
      "玉米洗净切好，黄瓜处理成适口大小。",
      "所有食材放入大碗中，加少许盐、橄榄油和柠檬汁。",
      "轻轻拌匀，装盘即可。"
    ],
    "tip": "调味汁最后再淋，蔬菜会更爽脆。"
  },
  {
    "id": "r360",
    "name": "蔬菜沙拉",
    "emoji": "🥗",
    "cover": "linear-gradient(135deg,#eef0fa,#d6dcf4)",
    "ingredients": [
      {
        "name": "生菜",
        "amount": "150g"
      },
      {
        "name": "黄瓜",
        "amount": "1根"
      },
      {
        "name": "西红柿",
        "amount": "1个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "减脂",
      "素食"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 103,
      "protein": 2,
      "carb": 7,
      "fat": 7
    },
    "steps": [
      "生菜洗净切好，黄瓜处理成适口大小。",
      "所有食材放入大碗中，加少许盐、橄榄油和柠檬汁。",
      "轻轻拌匀，装盘即可。"
    ],
    "tip": "调味汁最后再淋，蔬菜会更爽脆。"
  },
  {
    "id": "r361",
    "name": "豆腐蔬菜沙拉",
    "emoji": "🥗",
    "cover": "linear-gradient(135deg,#eaf3dd,#cfe3b6)",
    "ingredients": [
      {
        "name": "豆腐",
        "amount": "200g"
      },
      {
        "name": "生菜",
        "amount": "120g"
      },
      {
        "name": "胡萝卜",
        "amount": "1根"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "减脂",
      "素食"
    ],
    "time": 16,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 258,
      "protein": 18,
      "carb": 10,
      "fat": 17
    },
    "steps": [
      "豆腐洗净切好，生菜处理成适口大小。",
      "所有食材放入大碗中，加少许盐、橄榄油和柠檬汁。",
      "轻轻拌匀，装盘即可。"
    ],
    "tip": "调味汁最后再淋，蔬菜会更爽脆。"
  },
  {
    "id": "r362",
    "name": "鸡蛋全麦三明治",
    "emoji": "🍞",
    "cover": "linear-gradient(135deg,#ffe7d1,#ffd0b0)",
    "ingredients": [
      {
        "name": "全麦面包",
        "amount": "2片"
      },
      {
        "name": "鸡蛋",
        "amount": "1个"
      },
      {
        "name": "生菜",
        "amount": "80g"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "减脂",
      "素食"
    ],
    "time": 16,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 224,
      "protein": 11,
      "carb": 15,
      "fat": 13
    },
    "steps": [
      "全麦面包洗净切好，鸡蛋处理成适口大小。",
      "所有食材放入大碗中，加少许盐、橄榄油和柠檬汁。",
      "轻轻拌匀，装盘即可。"
    ],
    "tip": "调味汁最后再淋，蔬菜会更爽脆。"
  },
  {
    "id": "r363",
    "name": "火腿生菜三明治",
    "emoji": "🍞",
    "cover": "linear-gradient(135deg,#f2ebdc,#ddd0b0)",
    "ingredients": [
      {
        "name": "全麦面包",
        "amount": "2片"
      },
      {
        "name": "火腿",
        "amount": "80g"
      },
      {
        "name": "生菜",
        "amount": "80g"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "减脂",
      "素食"
    ],
    "time": 13,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 416,
      "protein": 16,
      "carb": 17,
      "fat": 31
    },
    "steps": [
      "全麦面包洗净切好，火腿处理成适口大小。",
      "所有食材放入大碗中，加少许盐、橄榄油和柠檬汁。",
      "轻轻拌匀，装盘即可。"
    ],
    "tip": "调味汁最后再淋，蔬菜会更爽脆。"
  },
  {
    "id": "r364",
    "name": "香蕉花生吐司",
    "emoji": "🍞",
    "cover": "linear-gradient(135deg,#f3efe0,#e2dbc0)",
    "ingredients": [
      {
        "name": "全麦面包",
        "amount": "2片"
      },
      {
        "name": "香蕉",
        "amount": "1根"
      },
      {
        "name": "花生",
        "amount": "30g"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "减脂",
      "素食"
    ],
    "time": 16,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 336,
      "protein": 12,
      "carb": 24,
      "fat": 23
    },
    "steps": [
      "全麦面包洗净切好，香蕉处理成适口大小。",
      "所有食材放入大碗中，加少许盐、橄榄油和柠檬汁。",
      "轻轻拌匀，装盘即可。"
    ],
    "tip": "调味汁最后再淋，蔬菜会更爽脆。"
  },
  {
    "id": "r365",
    "name": "蒜香拍黄瓜",
    "emoji": "🥒",
    "cover": "linear-gradient(135deg,#f7ecd8,#e6d0a8)",
    "ingredients": [
      {
        "name": "黄瓜",
        "amount": "2根"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "减脂",
      "素食"
    ],
    "time": 10,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 94,
      "protein": 1,
      "carb": 6,
      "fat": 7
    },
    "steps": [
      "黄瓜洗净切好，大蒜处理成适口大小。",
      "所有食材放入大碗中，加少许盐、橄榄油和柠檬汁。",
      "轻轻拌匀，装盘即可。"
    ],
    "tip": "调味汁最后再淋，蔬菜会更爽脆。"
  },
  {
    "id": "r366",
    "name": "草莓牛奶昔",
    "emoji": "🥤",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "草莓",
        "amount": "200g"
      },
      {
        "name": "牛奶",
        "amount": "250ml"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "素食"
    ],
    "time": 17,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 239,
      "protein": 10,
      "carb": 36,
      "fat": 9
    },
    "steps": [
      "草莓洗净切块，牛奶准备好。",
      "将草莓与牛奶放入料理机或锅中。",
      "搅打或小火煮至细腻浓稠，按口味加少许蜂蜜即可。"
    ],
    "tip": "冷藏后风味更佳，糖尿病人群注意控制糖量。"
  },
  {
    "id": "r367",
    "name": "奇异果牛奶昔",
    "emoji": "🥤",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "猕猴桃",
        "amount": "2个"
      },
      {
        "name": "牛奶",
        "amount": "250ml"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "素食",
      "增肌"
    ],
    "time": 8,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 236,
      "protein": 9,
      "carb": 35,
      "fat": 9
    },
    "steps": [
      "猕猴桃洗净切块，牛奶准备好。",
      "将猕猴桃与牛奶放入料理机或锅中。",
      "搅打或小火煮至细腻浓稠，按口味加少许蜂蜜即可。"
    ],
    "tip": "冷藏后风味更佳，糖尿病人群注意控制糖量。"
  },
  {
    "id": "r368",
    "name": "牛油果酸奶杯",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#e6eff5,#cbdcea)",
    "ingredients": [
      {
        "name": "牛油果",
        "amount": "1个"
      },
      {
        "name": "酸奶",
        "amount": "200g"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "清淡"
    ],
    "goals": [
      "均衡",
      "素食"
    ],
    "time": 17,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 264,
      "protein": 7,
      "carb": 32,
      "fat": 13
    },
    "steps": [
      "牛油果洗净切块，酸奶准备好。",
      "将牛油果与酸奶放入料理机或锅中。",
      "搅打或小火煮至细腻浓稠，按口味加少许蜂蜜即可。"
    ],
    "tip": "冷藏后风味更佳，糖尿病人群注意控制糖量。"
  },
  {
    "id": "r369",
    "name": "香蕉燕麦碗",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#e9efe6,#d2e0cb)",
    "ingredients": [
      {
        "name": "香蕉",
        "amount": "1根"
      },
      {
        "name": "燕麦",
        "amount": "60g"
      },
      {
        "name": "牛奶",
        "amount": "200ml"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "清淡"
    ],
    "goals": [
      "均衡",
      "素食"
    ],
    "time": 14,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 408,
      "protein": 17,
      "carb": 64,
      "fat": 11
    },
    "steps": [
      "香蕉洗净切块，燕麦准备好。",
      "将香蕉与燕麦放入料理机或锅中。",
      "搅打或小火煮至细腻浓稠，按口味加少许蜂蜜即可。"
    ],
    "tip": "冷藏后风味更佳，糖尿病人群注意控制糖量。"
  },
  {
    "id": "r370",
    "name": "核桃红枣糊",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#eee3f5,#d7c3ec)",
    "ingredients": [
      {
        "name": "核桃",
        "amount": "40g"
      },
      {
        "name": "红枣",
        "amount": "8颗"
      },
      {
        "name": "牛奶",
        "amount": "200ml"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "清淡"
    ],
    "goals": [
      "均衡",
      "素食"
    ],
    "time": 14,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 660,
      "protein": 15,
      "carb": 88,
      "fat": 33
    },
    "steps": [
      "核桃洗净切块，红枣准备好。",
      "将核桃与红枣放入料理机或锅中。",
      "搅打或小火煮至细腻浓稠，按口味加少许蜂蜜即可。"
    ],
    "tip": "冷藏后风味更佳，糖尿病人群注意控制糖量。"
  },
  {
    "id": "r371",
    "name": "银耳雪梨羹",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#f5e6ef,#e5c8dc)",
    "ingredients": [
      {
        "name": "银耳",
        "amount": "30g"
      },
      {
        "name": "梨",
        "amount": "1个"
      },
      {
        "name": "红枣",
        "amount": "6颗"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "清淡"
    ],
    "goals": [
      "均衡",
      "素食"
    ],
    "time": 14,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 319,
      "protein": 5,
      "carb": 84,
      "fat": 1
    },
    "steps": [
      "银耳洗净切块，梨准备好。",
      "将银耳与梨放入料理机或锅中。",
      "搅打或小火煮至细腻浓稠，按口味加少许蜂蜜即可。"
    ],
    "tip": "冷藏后风味更佳，糖尿病人群注意控制糖量。"
  },
  {
    "id": "r372",
    "name": "花生芝麻糊",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#e9efe6,#d2e0cb)",
    "ingredients": [
      {
        "name": "花生",
        "amount": "40g"
      },
      {
        "name": "芝麻",
        "amount": "20g"
      },
      {
        "name": "牛奶",
        "amount": "200ml"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "素食"
    ],
    "time": 14,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 489,
      "protein": 20,
      "carb": 28,
      "fat": 37
    },
    "steps": [
      "花生洗净切块，芝麻准备好。",
      "将花生与芝麻放入料理机或锅中。",
      "搅打或小火煮至细腻浓稠，按口味加少许蜂蜜即可。"
    ],
    "tip": "冷藏后风味更佳，糖尿病人群注意控制糖量。"
  },
  {
    "id": "r373",
    "name": "南瓜牛奶布丁",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "南瓜",
        "amount": "200g"
      },
      {
        "name": "牛奶",
        "amount": "200ml"
      },
      {
        "name": "鸡蛋",
        "amount": "1个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "素食",
      "增肌"
    ],
    "time": 14,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 266,
      "protein": 15,
      "carb": 28,
      "fat": 12
    },
    "steps": [
      "南瓜洗净切块，牛奶准备好。",
      "将南瓜与牛奶放入料理机或锅中。",
      "搅打或小火煮至细腻浓稠，按口味加少许蜂蜜即可。"
    ],
    "tip": "冷藏后风味更佳，糖尿病人群注意控制糖量。"
  },
  {
    "id": "r374",
    "name": "草莓酸奶杯",
    "emoji": "🍮",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "草莓",
        "amount": "200g"
      },
      {
        "name": "酸奶",
        "amount": "200g"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "清淡"
    ],
    "goals": [
      "均衡",
      "素食"
    ],
    "time": 17,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 248,
      "protein": 8,
      "carb": 43,
      "fat": 5
    },
    "steps": [
      "草莓洗净切块，酸奶准备好。",
      "将草莓与酸奶放入料理机或锅中。",
      "搅打或小火煮至细腻浓稠，按口味加少许蜂蜜即可。"
    ],
    "tip": "冷藏后风味更佳，糖尿病人群注意控制糖量。"
  },
  {
    "id": "r375",
    "name": "柠檬牛奶饮",
    "emoji": "🥤",
    "cover": "linear-gradient(135deg,#f7ecd8,#e6d0a8)",
    "ingredients": [
      {
        "name": "柠檬",
        "amount": "1个"
      },
      {
        "name": "牛奶",
        "amount": "250ml"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "清淡"
    ],
    "goals": [
      "均衡",
      "素食"
    ],
    "time": 17,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 190,
      "protein": 8,
      "carb": 24,
      "fat": 9
    },
    "steps": [
      "柠檬洗净切块，牛奶准备好。",
      "将柠檬与牛奶放入料理机或锅中。",
      "搅打或小火煮至细腻浓稠，按口味加少许蜂蜜即可。"
    ],
    "tip": "冷藏后风味更佳，糖尿病人群注意控制糖量。"
  },
  {
    "id": "r376",
    "name": "西瓜冰沙",
    "emoji": "🥤",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "西瓜",
        "amount": "300g"
      },
      {
        "name": "牛奶",
        "amount": "150ml"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "素食"
    ],
    "time": 14,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 214,
      "protein": 8,
      "carb": 39,
      "fat": 6
    },
    "steps": [
      "西瓜洗净切块，牛奶准备好。",
      "将西瓜与牛奶放入料理机或锅中。",
      "搅打或小火煮至细腻浓稠，按口味加少许蜂蜜即可。"
    ],
    "tip": "冷藏后风味更佳，糖尿病人群注意控制糖量。"
  },
  {
    "id": "r377",
    "name": "葡萄酸奶碗",
    "emoji": "🍇",
    "cover": "linear-gradient(135deg,#fff0e6,#ffdcc4)",
    "ingredients": [
      {
        "name": "葡萄",
        "amount": "200g"
      },
      {
        "name": "酸奶",
        "amount": "200g"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "清淡"
    ],
    "goals": [
      "均衡",
      "素食"
    ],
    "time": 14,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 322,
      "protein": 8,
      "carb": 63,
      "fat": 5
    },
    "steps": [
      "葡萄洗净切块，酸奶准备好。",
      "将葡萄与酸奶放入料理机或锅中。",
      "搅打或小火煮至细腻浓稠，按口味加少许蜂蜜即可。"
    ],
    "tip": "冷藏后风味更佳，糖尿病人群注意控制糖量。"
  },
  {
    "id": "r378",
    "name": "梨燕麦粥",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#eef0fa,#d6dcf4)",
    "ingredients": [
      {
        "name": "梨",
        "amount": "1个"
      },
      {
        "name": "燕麦",
        "amount": "60g"
      },
      {
        "name": "牛奶",
        "amount": "200ml"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "素食"
    ],
    "time": 8,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 410,
      "protein": 16,
      "carb": 64,
      "fat": 11
    },
    "steps": [
      "梨洗净切块，燕麦准备好。",
      "将梨与燕麦放入料理机或锅中。",
      "搅打或小火煮至细腻浓稠，按口味加少许蜂蜜即可。"
    ],
    "tip": "冷藏后风味更佳，糖尿病人群注意控制糖量。"
  },
  {
    "id": "r379",
    "name": "红枣核桃粥",
    "emoji": "🫘",
    "cover": "linear-gradient(135deg,#eaf3dd,#cfe3b6)",
    "ingredients": [
      {
        "name": "红枣",
        "amount": "8颗"
      },
      {
        "name": "核桃",
        "amount": "30g"
      },
      {
        "name": "小米",
        "amount": "80g"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "清淡"
    ],
    "goals": [
      "均衡",
      "素食"
    ],
    "time": 11,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 680,
      "protein": 13,
      "carb": 120,
      "fat": 20
    },
    "steps": [
      "红枣洗净切块，核桃准备好。",
      "将红枣与核桃放入料理机或锅中。",
      "搅打或小火煮至细腻浓稠，按口味加少许蜂蜜即可。"
    ],
    "tip": "冷藏后风味更佳，糖尿病人群注意控制糖量。"
  },
  {
    "id": "r380",
    "name": "苹果燕麦饼",
    "emoji": "🥟",
    "cover": "linear-gradient(135deg,#fdf0e3,#f2d9bd)",
    "ingredients": [
      {
        "name": "苹果",
        "amount": "1个"
      },
      {
        "name": "燕麦",
        "amount": "60g"
      },
      {
        "name": "鸡蛋",
        "amount": "1个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "素食"
    ],
    "time": 8,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 371,
      "protein": 17,
      "carb": 54,
      "fat": 10
    },
    "steps": [
      "苹果洗净切块，燕麦准备好。",
      "将苹果与燕麦放入料理机或锅中。",
      "搅打或小火煮至细腻浓稠，按口味加少许蜂蜜即可。"
    ],
    "tip": "冷藏后风味更佳，糖尿病人群注意控制糖量。"
  },
  {
    "id": "r381",
    "name": "香烤鸡翅",
    "emoji": "🍗",
    "cover": "linear-gradient(135deg,#e7f3e2,#cbe6c2)",
    "ingredients": [
      {
        "name": "鸡翅",
        "amount": "4个"
      },
      {
        "name": "姜",
        "amount": "3片"
      },
      {
        "name": "大蒜",
        "amount": "3瓣"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "清淡"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 27,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 493,
      "protein": 35,
      "carb": 9,
      "fat": 32
    },
    "steps": [
      "鸡翅洗净沥干，用少许盐、生抽和姜片腌 15 分钟。",
      "平底锅少油，放入鸡翅中小火煎至两面金黄。",
      "加入姜翻匀，熟透后出锅。"
    ],
    "tip": "腌制时间越长越入味，中途不要频繁翻动。"
  },
  {
    "id": "r382",
    "name": "孜然烤羊肉",
    "emoji": "🍖",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "羊肉",
        "amount": "220g"
      },
      {
        "name": "洋葱",
        "amount": "半个"
      },
      {
        "name": "干辣椒",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "香辣"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 21,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 680,
      "protein": 41,
      "carb": 57,
      "fat": 28
    },
    "steps": [
      "羊肉洗净沥干，用少许盐、生抽和姜片腌 15 分钟。",
      "平底锅少油，放入羊肉中小火煎至两面金黄。",
      "加入洋葱翻匀，熟透后出锅。"
    ],
    "tip": "腌制时间越长越入味，中途不要频繁翻动。"
  },
  {
    "id": "r383",
    "name": "姜煎三文鱼",
    "emoji": "🐟",
    "cover": "linear-gradient(135deg,#fff1d6,#ffe3a8)",
    "ingredients": [
      {
        "name": "三文鱼",
        "amount": "200g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "清淡"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 495,
      "protein": 40,
      "carb": 3,
      "fat": 34
    },
    "steps": [
      "三文鱼洗净沥干，用少许盐、生抽和姜片腌 15 分钟。",
      "平底锅少油，放入三文鱼中小火煎至两面金黄。",
      "加入姜翻匀，熟透后出锅。"
    ],
    "tip": "腌制时间越长越入味，中途不要频繁翻动。"
  },
  {
    "id": "r384",
    "name": "炸鸡排",
    "emoji": "🍗",
    "cover": "linear-gradient(135deg,#eef3e2,#d4e4bd)",
    "ingredients": [
      {
        "name": "鸡肉",
        "amount": "220g"
      },
      {
        "name": "面粉",
        "amount": "80g"
      },
      {
        "name": "鸡蛋",
        "amount": "1个"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "清淡"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 21,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 680,
      "protein": 65,
      "carb": 55,
      "fat": 20
    },
    "steps": [
      "鸡肉洗净沥干，用少许盐、生抽和姜片腌 15 分钟。",
      "平底锅少油，放入鸡肉中小火煎至两面金黄。",
      "加入面粉翻匀，熟透后出锅。"
    ],
    "tip": "腌制时间越长越入味，中途不要频繁翻动。"
  },
  {
    "id": "r385",
    "name": "香煎土豆饼",
    "emoji": "🥟",
    "cover": "linear-gradient(135deg,#edf2dc,#d9e5bd)",
    "ingredients": [
      {
        "name": "土豆",
        "amount": "2个"
      },
      {
        "name": "面粉",
        "amount": "80g"
      },
      {
        "name": "鸡蛋",
        "amount": "1个"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 505,
      "protein": 17,
      "carb": 76,
      "fat": 13
    },
    "steps": [
      "土豆洗净沥干，用少许盐、生抽和姜片腌 15 分钟。",
      "平底锅少油，放入土豆中小火煎至两面金黄。",
      "加入面粉翻匀，熟透后出锅。"
    ],
    "tip": "腌制时间越长越入味，中途不要频繁翻动。"
  },
  {
    "id": "r386",
    "name": "香脆洋葱圈",
    "emoji": "🧅",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "洋葱",
        "amount": "1个"
      },
      {
        "name": "面粉",
        "amount": "100g"
      },
      {
        "name": "鸡蛋",
        "amount": "1个"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 21,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 516,
      "protein": 18,
      "carb": 77,
      "fat": 13
    },
    "steps": [
      "洋葱洗净沥干，用少许盐、生抽和姜片腌 15 分钟。",
      "平底锅少油，放入洋葱中小火煎至两面金黄。",
      "加入面粉翻匀，熟透后出锅。"
    ],
    "tip": "腌制时间越长越入味，中途不要频繁翻动。"
  },
  {
    "id": "r387",
    "name": "烤猪肉串",
    "emoji": "🍢",
    "cover": "linear-gradient(135deg,#f3efe0,#e2dbc0)",
    "ingredients": [
      {
        "name": "猪肉",
        "amount": "250g"
      },
      {
        "name": "青椒",
        "amount": "1个"
      },
      {
        "name": "洋葱",
        "amount": "半个"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 27,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 641,
      "protein": 52,
      "carb": 12,
      "fat": 42
    },
    "steps": [
      "猪肉洗净沥干，用少许盐、生抽和姜片腌 15 分钟。",
      "平底锅少油，放入猪肉中小火煎至两面金黄。",
      "加入青椒翻匀，熟透后出锅。"
    ],
    "tip": "腌制时间越长越入味，中途不要频繁翻动。"
  },
  {
    "id": "r388",
    "name": "香煎鱿鱼",
    "emoji": "🦑",
    "cover": "linear-gradient(135deg,#eee3f5,#d7c3ec)",
    "ingredients": [
      {
        "name": "鱿鱼",
        "amount": "250g"
      },
      {
        "name": "青椒",
        "amount": "1个"
      },
      {
        "name": "洋葱",
        "amount": "半个"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 24,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 346,
      "protein": 44,
      "carb": 19,
      "fat": 10
    },
    "steps": [
      "鱿鱼洗净沥干，用少许盐、生抽和姜片腌 15 分钟。",
      "平底锅少油，放入鱿鱼中小火煎至两面金黄。",
      "加入青椒翻匀，熟透后出锅。"
    ],
    "tip": "腌制时间越长越入味，中途不要频繁翻动。"
  },
  {
    "id": "r389",
    "name": "蛤蜊鸡蛋羹",
    "emoji": "🍗",
    "cover": "linear-gradient(135deg,#f3efe0,#e2dbc0)",
    "ingredients": [
      {
        "name": "蛤蜊",
        "amount": "200g"
      },
      {
        "name": "鸡蛋",
        "amount": "3个"
      }
    ],
    "staples": [],
    "taste": [
      "家常"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 21,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 405,
      "protein": 40,
      "carb": 8,
      "fat": 23
    },
    "steps": [
      "蛤蜊洗净沥干，用少许盐、生抽和姜片腌 15 分钟。",
      "平底锅少油，放入蛤蜊中小火煎至两面金黄。",
      "加入鸡蛋翻匀，熟透后出锅。"
    ],
    "tip": "腌制时间越长越入味，中途不要频繁翻动。"
  },
  {
    "id": "r390",
    "name": "煎鸡蛋饼",
    "emoji": "🥟",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "鸡蛋",
        "amount": "2个"
      },
      {
        "name": "面粉",
        "amount": "80g"
      },
      {
        "name": "葱",
        "amount": "2根"
      }
    ],
    "staples": [],
    "taste": [
      "家常",
      "清淡"
    ],
    "goals": [
      "均衡",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 514,
      "protein": 23,
      "carb": 62,
      "fat": 17
    },
    "steps": [
      "鸡蛋洗净沥干，用少许盐、生抽和姜片腌 15 分钟。",
      "平底锅少油，放入鸡蛋中小火煎至两面金黄。",
      "加入面粉翻匀，熟透后出锅。"
    ],
    "tip": "腌制时间越长越入味，中途不要频繁翻动。"
  },
  {
    "id": "r391",
    "name": "鸡蛋羹",
    "emoji": "🍗",
    "cover": "linear-gradient(135deg,#f9e1d9,#edc3b4)",
    "ingredients": [
      {
        "name": "鸡蛋",
        "amount": "3个"
      },
      {
        "name": "牛奶",
        "amount": "150ml"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "清淡"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 21,
    "difficulty": "中等",
    "nutrition": {
      "kcal": 362,
      "protein": 24,
      "carb": 9,
      "fat": 25
    },
    "steps": [
      "鸡蛋与牛奶切好备用。",
      "锅中加水或少许油，放入鸡蛋煮/炒至半熟。",
      "加入牛奶，调味后大火收尾即可。"
    ],
    "tip": "全程大火快做，能更好保留食材口感。"
  },
  {
    "id": "r392",
    "name": "胡萝卜鸡蛋饼",
    "emoji": "🥟",
    "cover": "linear-gradient(135deg,#f7ecd8,#e6d0a8)",
    "ingredients": [
      {
        "name": "胡萝卜",
        "amount": "1根"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      },
      {
        "name": "面粉",
        "amount": "80g"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "快手",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 508,
      "protein": 22,
      "carb": 61,
      "fat": 17
    },
    "steps": [
      "胡萝卜与鸡蛋切好备用。",
      "锅中加水或少许油，放入胡萝卜煮/炒至半熟。",
      "加入鸡蛋，调味后大火收尾即可。"
    ],
    "tip": "全程大火快做，能更好保留食材口感。"
  },
  {
    "id": "r393",
    "name": "韭菜盒子",
    "emoji": "🥟",
    "cover": "linear-gradient(135deg,#eef0fa,#d6dcf4)",
    "ingredients": [
      {
        "name": "面粉",
        "amount": "200g"
      },
      {
        "name": "韭菜",
        "amount": "150g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 680,
      "protein": 27,
      "carb": 107,
      "fat": 13
    },
    "steps": [
      "面粉与韭菜切好备用。",
      "锅中加水或少许油，放入面粉煮/炒至半熟。",
      "加入韭菜，调味后大火收尾即可。"
    ],
    "tip": "全程大火快做，能更好保留食材口感。"
  },
  {
    "id": "r394",
    "name": "白菜卷肉",
    "emoji": "🥬",
    "cover": "linear-gradient(135deg,#e4f4f1,#c7e6df)",
    "ingredients": [
      {
        "name": "白菜",
        "amount": "300g"
      },
      {
        "name": "猪肉",
        "amount": "180g"
      },
      {
        "name": "姜",
        "amount": "2片"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 508,
      "protein": 39,
      "carb": 12,
      "fat": 33
    },
    "steps": [
      "白菜与猪肉切好备用。",
      "锅中加水或少许油，放入白菜煮/炒至半熟。",
      "加入猪肉，调味后大火收尾即可。"
    ],
    "tip": "全程大火快做，能更好保留食材口感。"
  },
  {
    "id": "r395",
    "name": "香菇肉末蒸蛋",
    "emoji": "🍄",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "香菇",
        "amount": "4朵"
      },
      {
        "name": "猪肉",
        "amount": "100g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "清淡"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 21,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 440,
      "protein": 35,
      "carb": 5,
      "fat": 30
    },
    "steps": [
      "香菇与猪肉切好备用。",
      "锅中加水或少许油，放入香菇煮/炒至半熟。",
      "加入猪肉，调味后大火收尾即可。"
    ],
    "tip": "全程大火快做，能更好保留食材口感。"
  },
  {
    "id": "r396",
    "name": "玉米胡萝卜炒饭",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#f7e7ee,#e9cbd9)",
    "ingredients": [
      {
        "name": "米饭",
        "amount": "2碗"
      },
      {
        "name": "玉米",
        "amount": "1根"
      },
      {
        "name": "胡萝卜",
        "amount": "1根"
      },
      {
        "name": "鸡蛋",
        "amount": "1个"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 646,
      "protein": 20,
      "carb": 114,
      "fat": 12
    },
    "steps": [
      "米饭与玉米切好备用。",
      "锅中加水或少许油，放入米饭煮/炒至半熟。",
      "加入玉米，调味后大火收尾即可。"
    ],
    "tip": "全程大火快做，能更好保留食材口感。"
  },
  {
    "id": "r397",
    "name": "鸡肉蔬菜粥",
    "emoji": "🥣",
    "cover": "linear-gradient(135deg,#f0e9f5,#dccfe8)",
    "ingredients": [
      {
        "name": "鸡肉",
        "amount": "150g"
      },
      {
        "name": "小米",
        "amount": "80g"
      },
      {
        "name": "胡萝卜",
        "amount": "1根"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 565,
      "protein": 44,
      "carb": 63,
      "fat": 16
    },
    "steps": [
      "鸡肉与小米切好备用。",
      "锅中加水或少许油，放入鸡肉煮/炒至半熟。",
      "加入小米，调味后大火收尾即可。"
    ],
    "tip": "全程大火快做，能更好保留食材口感。"
  },
  {
    "id": "r398",
    "name": "虾仁蒸饺",
    "emoji": "🦐",
    "cover": "linear-gradient(135deg,#fff0e6,#ffdcc4)",
    "ingredients": [
      {
        "name": "面粉",
        "amount": "220g"
      },
      {
        "name": "虾",
        "amount": "180g"
      },
      {
        "name": "白菜",
        "amount": "150g"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "清淡"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 15,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 680,
      "protein": 44,
      "carb": 105,
      "fat": 7
    },
    "steps": [
      "面粉与虾切好备用。",
      "锅中加水或少许油，放入面粉煮/炒至半熟。",
      "加入虾，调味后大火收尾即可。"
    ],
    "tip": "全程大火快做，能更好保留食材口感。"
  },
  {
    "id": "r399",
    "name": "皮蛋肉片粥",
    "emoji": "🍚",
    "cover": "linear-gradient(135deg,#fbe9e7,#f0ccc6)",
    "ingredients": [
      {
        "name": "皮蛋",
        "amount": "2个"
      },
      {
        "name": "猪肉",
        "amount": "150g"
      },
      {
        "name": "小米",
        "amount": "80g"
      }
    ],
    "staples": [],
    "taste": [
      "清淡",
      "清淡"
    ],
    "goals": [
      "均衡",
      "快手"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 680,
      "protein": 41,
      "carb": 52,
      "fat": 34
    },
    "steps": [
      "皮蛋与猪肉切好备用。",
      "锅中加水或少许油，放入皮蛋煮/炒至半熟。",
      "加入猪肉，调味后大火收尾即可。"
    ],
    "tip": "全程大火快做，能更好保留食材口感。"
  },
  {
    "id": "r400",
    "name": "菠菜鸡蛋饼",
    "emoji": "🥟",
    "cover": "linear-gradient(135deg,#e5f3ef,#c9e5dd)",
    "ingredients": [
      {
        "name": "菠菜",
        "amount": "150g"
      },
      {
        "name": "鸡蛋",
        "amount": "2个"
      },
      {
        "name": "面粉",
        "amount": "80g"
      }
    ],
    "staples": [],
    "taste": [
      "清淡"
    ],
    "goals": [
      "均衡",
      "快手",
      "增肌"
    ],
    "time": 18,
    "difficulty": "简单",
    "nutrition": {
      "kcal": 532,
      "protein": 26,
      "carb": 65,
      "fat": 17
    },
    "steps": [
      "菠菜与鸡蛋切好备用。",
      "锅中加水或少许油，放入菠菜煮/炒至半熟。",
      "加入鸡蛋，调味后大火收尾即可。"
    ],
    "tip": "全程大火快做，能更好保留食材口感。"
  }
];

// 食材营养参考表（每 100g 可食部），用于创意食谱的营养估算
const NUTRITION_DB = {
  // 主食
  '米饭': {kcal:116, protein:3, carb:26, fat:0}, '面条': {kcal:138, protein:5, carb:28, fat:1},
  '馒头': {kcal:223, protein:7, carb:47, fat:1}, '面粉': {kcal:359, protein:11, carb:72, fat:1},
  '小米': {kcal:361, protein:9, carb:75, fat:3}, '燕麦': {kcal:389, protein:17, carb:66, fat:7},
  '玉米': {kcal:112, protein:4, carb:22, fat:1}, '红薯': {kcal:86, protein:2, carb:20, fat:0},
  '南瓜': {kcal:23, protein:1, carb:5, fat:0}, '土豆': {kcal:81, protein:2, carb:18, fat:0},
  '粉丝': {kcal:337, protein:1, carb:83, fat:0}, '全麦面包': {kcal:247, protein:13, carb:41, fat:4},
  '米粉': {kcal:348, protein:7, carb:79, fat:1}, '米线': {kcal:345, protein:7, carb:78, fat:1},
  '河粉': {kcal:335, protein:6, carb:77, fat:1}, '年糕': {kcal:315, protein:5, carb:72, fat:1},
  // 肉蛋水产
  '鸡蛋': {kcal:144, protein:13, carb:1, fat:9}, '鸡肉': {kcal:133, protein:24, carb:0, fat:4},
  '鸡翅': {kcal:194, protein:17, carb:0, fat:12}, '猪肉': {kcal:210, protein:20, carb:0, fat:14},
  '牛肉': {kcal:180, protein:26, carb:0, fat:8}, '羊肉': {kcal:203, protein:19, carb:0, fat:14},
  '鱼肉': {kcal:105, protein:18, carb:0, fat:3}, '三文鱼': {kcal:208, protein:20, carb:0, fat:13},
  '带鱼': {kcal:127, protein:18, carb:1, fat:5}, '虾': {kcal:99, protein:24, carb:0, fat:1},
  '鱿鱼': {kcal:92, protein:17, carb:3, fat:1}, '蛤蜊': {kcal:62, protein:10, carb:3, fat:1},
  '火腿': {kcal:330, protein:14, carb:3, fat:28}, '皮蛋': {kcal:171, protein:14, carb:4, fat:11},
  // 豆奶坚果
  '豆腐': {kcal:81, protein:8, carb:2, fat:5}, '腐竹': {kcal:459, protein:45, carb:22, fat:22},
  '豆浆': {kcal:31, protein:3, carb:2, fat:2}, '牛奶': {kcal:54, protein:3, carb:5, fat:3},
  '酸奶': {kcal:72, protein:3, carb:10, fat:2}, '花生': {kcal:567, protein:26, carb:16, fat:49},
  '核桃': {kcal:646, protein:15, carb:14, fat:65}, '芝麻': {kcal:573, protein:18, carb:23, fat:50},
  '红枣': {kcal:264, protein:3, carb:68, fat:0},
  // 蔬菜菌菇
  '西红柿': {kcal:18, protein:1, carb:4, fat:0}, '青椒': {kcal:22, protein:1, carb:5, fat:0},
  '胡萝卜': {kcal:39, protein:1, carb:9, fat:0}, '西兰花': {kcal:34, protein:3, carb:7, fat:0},
  '菜花': {kcal:24, protein:2, carb:5, fat:0}, '香菇': {kcal:26, protein:2, carb:5, fat:0},
  '杏鲍菇': {kcal:35, protein:1, carb:8, fat:0}, '金针菇': {kcal:32, protein:2, carb:6, fat:0},
  '木耳': {kcal:27, protein:1, carb:6, fat:0}, '银耳': {kcal:200, protein:10, carb:67, fat:1},
  '黄瓜': {kcal:16, protein:1, carb:3, fat:0}, '茄子': {kcal:21, protein:1, carb:5, fat:0},
  '白菜': {kcal:17, protein:1, carb:3, fat:0}, '菠菜': {kcal:24, protein:3, carb:4, fat:0},
  '韭菜': {kcal:26, protein:2, carb:5, fat:0}, '生菜': {kcal:16, protein:1, carb:3, fat:0},
  '芹菜': {kcal:16, protein:1, carb:3, fat:0}, '洋葱': {kcal:40, protein:1, carb:9, fat:0},
  '冬瓜': {kcal:12, protein:0, carb:3, fat:0}, '苦瓜': {kcal:19, protein:1, carb:4, fat:0},
  '丝瓜': {kcal:20, protein:1, carb:4, fat:0}, '白萝卜': {kcal:21, protein:1, carb:5, fat:0},
  '山药': {kcal:57, protein:2, carb:12, fat:0}, '莲藕': {kcal:74, protein:2, carb:17, fat:0},
  '芋头': {kcal:81, protein:2, carb:18, fat:0}, '豆角': {kcal:31, protein:2, carb:6, fat:0},
  '豆芽': {kcal:18, protein:2, carb:3, fat:0}, '豌豆': {kcal:81, protein:5, carb:19, fat:0},
  '秋葵': {kcal:33, protein:2, carb:7, fat:0}, '芦笋': {kcal:22, protein:3, carb:4, fat:0},
  '莴笋': {kcal:15, protein:1, carb:3, fat:0}, '海带': {kcal:13, protein:1, carb:2, fat:0},
  '紫菜': {kcal:250, protein:27, carb:44, fat:1},
  // 水果
  '香蕉': {kcal:89, protein:1, carb:23, fat:0}, '苹果': {kcal:52, protein:0, carb:14, fat:0},
  '梨': {kcal:57, protein:0, carb:15, fat:0}, '橙子': {kcal:48, protein:1, carb:12, fat:0},
  '葡萄': {kcal:69, protein:1, carb:18, fat:0}, '草莓': {kcal:32, protein:1, carb:8, fat:0},
  '西瓜': {kcal:31, protein:1, carb:8, fat:0}, '柠檬': {kcal:29, protein:1, carb:9, fat:0},
  '猕猴桃': {kcal:61, protein:1, carb:15, fat:0}, '菠萝': {kcal:44, protein:0, carb:12, fat:0},
  '牛油果': {kcal:160, protein:2, carb:9, fat:15},
  // 常用配菜
  '大蒜': {kcal:126, protein:4, carb:28, fat:0}, '蒜': {kcal:126, protein:4, carb:28, fat:0}, '葱': {kcal:30, protein:2, carb:6, fat:0},
  '蜂蜜': {kcal:304, protein:0, carb:82, fat:0},
  '姜': {kcal:46, protein:1, carb:10, fat:1}, '干辣椒': {kcal:298, protein:12, carb:50, fat:2},
  '香菜': {kcal:23, protein:2, carb:4, fat:0}
};
