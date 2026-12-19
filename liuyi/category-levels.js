
const categoryLevels = ['有提示', '独立选词', '挑战填空'];
const categoryConcepts = {
  stationery: ['文具', '学习用品', '教学用具', '文教用品', '学习用具', '学具'],
  minerals: ['矿产', '矿物资源', '地下矿产资源', '矿藏', '矿产资源', '矿产类资源'],
  vegetables: ['蔬菜', '菜蔬', '鲜蔬', '时令蔬菜', '蔬菜类食品'],
  fruit: ['水果', '鲜果', '水果类食品', '时令水果'],
  crafts: ['手工用品', '手工材料', '手工用具', '手作材料', '手工制作材料'],
  instruments: ['乐器', '音乐器具', '演奏器材', '音乐演奏用具', '演奏用乐器'],
  fairyTales: ['童话书', '童话故事', '童话故事集', '童话读物', '童话类图书', '童话书籍'],
  scienceBooks: ['科普书', '科普类读物', '科普图书', '科学读物', '科普书籍', '科学普及读物'],
  transport: ['交通工具', '出行工具', '交通用具', '交通载具', '运载工具', '出行车辆'],
  flourFood: ['面食', '面点', '面粉制品', '面食类食品', '面制食品', '面粉加工食品'],
  rainGear: ['雨具', '防雨用品', '雨天用具', '挡雨用具', '防雨器具', '遮雨用品', '挡雨器具', '遮雨器具'],
  plants: ['植物', '植被', '草木', '水边植物', '园林植物'],
  appliances: ['家用电器', '家电', '家庭用电设备', '家用电气设备', '居家电器'],
  sports: ['体育用品', '运动器材', '体育运动器具', '运动用品', '体育器材'],
  birds: ['鸟类', '飞禽', '鸟', '禽鸟'],
  clothes: ['衣物', '衣服', '服装', '穿戴衣物', '服饰'],
  kitchen: ['厨房用具', '厨具', '厨房器具', '烹饪用品', '烹调用具', '厨房用品'],
  grains: ['谷物', '谷类', '谷类粮食作物', '谷类作物'],
  legumes: ['豆类', '豆子', '豆科粮食', '食用豆类', '杂豆'],
  seafood: ['水产', '海产', '海产品', '海鲜', '海洋水产品', '海产食材'],
  metal: ['金属', '金属材料', '金属制品', '金属类'],
  tree: ['树木', '乔木', '树类', '林木'],
  pen: ['笔', '各种笔', '笔类'],
  string: ['弦乐器', '弦类乐器', '弹拨乐器', '管弦乐器'],
  poultry: ['家禽', '家养禽类', '家禽类'],
  staples: ['食物', '食品', '吃的东西', '食材'],
  objects: ['用品', '物品', '东西', '器具'],
  books: ['书', '书籍', '图书', '书本'],
  toy: ['玩具', '儿童玩具', '益智玩具']
};

const categoryField = (label, concept, ...options) => ({
  label, concept, answers: [categoryConcepts[concept][0]], options
});
const categoryQuestion = (passage, explanation, ...fields) => ({ passage, explanation, fields });
const categoryBank = [
  [
    categoryQuestion('台面上的铅笔、圆规、橡皮都是（　）。', '三样都是文具，圆规和橡皮也属于文具。',
      categoryField('填空', 'stationery', '文具', '笔', '玩具', '书籍')),
    categoryQuestion('菜场左边摆着芹菜、茄子、青椒，都属于（　）；右边摆着桃子、柚子、橙子，都属于（　）。', '分号前是蔬菜，分号后是水果。两个空要分别和原文的一组例子对应。',
      categoryField('第一空', 'vegetables', '蔬菜', '水果', '谷物'),
      categoryField('第二空', 'fruit', '蔬菜', '水果', '谷物')),
    categoryQuestion('活动室里有二胡、鼓、笛子，这些（　）都能用来演奏。', '二胡、鼓、笛子演奏方式不同，放在一起可归为乐器。',
      categoryField('填空', 'instruments', '乐器', '体育用品', '文具', '弦乐器')),
    categoryQuestion('铁矿石、煤、石油都属于（　）。', '矿产这个大类包括金属矿产和煤、石油等矿产。',
      categoryField('填空', 'minerals', '矿产', '金属', '金属矿产', '器具')),
    categoryQuestion('货架上有微波炉、洗衣机、空调等（　）；旁边摆着炒锅、蒸笼和菜刀等（　）。', '前面三样都要用电，且用于家庭生活；后面三样都是做饭时用的厨具。',
      categoryField('第一空', 'appliances', '家用电器', '厨房用具', '体育用品'),
      categoryField('第二空', 'kitchen', '家用电器', '厨房用具', '体育用品')),
    categoryQuestion('展览厅东边介绍麻雀、燕子、天鹅几种（　），西边介绍蒲公英、荷花和柳树几种（　）。', '东边这组三种都是鸟类，西边都是植物。柳树虽然会开花，不能把整组只叫“花”。',
      categoryField('第一空', 'birds', '鸟类', '家禽', '植物', '树木'),
      categoryField('第二空', 'plants', '鸟类', '家禽', '植物', '树木')),
    categoryQuestion('学校把足球、跳绳、羽毛球拍归入（　），把雨伞、雨衣、雨鞋归入（　），把剪刀、彩纸、胶棒归入（　）。', '按用途给三组物品分类，依次是体育用品、雨具和手工用品。',
      categoryField('第一空', 'sports', '手工用品', '雨具', '体育用品'),
      categoryField('第二空', 'rainGear', '手工用品', '雨具', '体育用品'),
      categoryField('第三空', 'crafts', '手工用品', '雨具', '体育用品'))
  ],
  [
    categoryQuestion('展台放着黑板擦、粉笔、三角尺和钢笔。请用一个尽量具体的词给这组物品命名。', '可以概括成文具、教学文具或学习用品。它们都与课堂教学或学习有关。',
      categoryField('类别词', 'stationery')),
    categoryQuestion('两面柜子的标签掉了。一边是口琴、三角铁、小提琴；另一边是排球、哑铃、乒乓球拍。给两面柜子各写一张标签。', '第一组可以用来演奏，第二组可以用来锻炼。三角铁也是乐器，哑铃也属于运动器材。',
      categoryField('第一面柜子', 'instruments'), categoryField('第二面柜子', 'sports')),
    categoryQuestion('资料卡把铜矿、岩盐和煤列在同一栏。有人写了“金属矿产”，请用一个能包括三种例子的词替换。', '它们都是矿产资源。岩盐和煤都不是金属矿产，所以类别名需要把它们也包括进去。',
      categoryField('改成什么类别？', 'minerals')),
    categoryQuestion('桌子左边有小米、稻谷、燕麦；右边有红豆、绿豆、黑豆。请分别给两组命名，名称要能区分两组。', '左边是谷物，右边是豆类。两组都可以是粮食，此题还需要把两组区分开。',
      categoryField('左边', 'grains'), categoryField('右边', 'legumes')),
    categoryQuestion('市场三个摊位分别售卖：①鱿鱼、带鱼、海虾；②芒果、杨桃、柚子；③丝瓜、菠菜、茄子。分别用一个类别词作招牌。', '三组可分别用海产、水果、蔬菜概括。“鱼类”会漏掉海虾和鱿鱼。',
      categoryField('①', 'seafood'), categoryField('②', 'fruit'), categoryField('③', 'vegetables')),
    categoryQuestion('店员根据用途把三排商品分开。第一排是公交车票图册、自行车和地铁模型。图册里专门介绍公交车。请只概括这三样商品所代表的事物。第二排是雨鞋、雨披和折叠伞。', '题目问第一排代表的事物，所以概括公交车、自行车和地铁。第二排都用来防雨。',
      categoryField('第一排代表的事物', 'transport'), categoryField('第二排商品', 'rainGear')),
    categoryQuestion('图书角分两层。上层有《木偶奇遇记》和《爱丽丝漫游奇境》，两本书里的故事都带有幻想色彩；下层是《宇宙有多大》和《有趣的植物》，主要向小读者介绍科学知识。给上下两层各取一个类别标签。', '上层是童话读物，下层是面向儿童的科普读物。两个标签都要比“书籍”更具体。',
      categoryField('上层', 'fairyTales'), categoryField('下层', 'scienceBooks'))
  ]
];

const categoryHints = [
  '看“等”前后的词。想想石油和天然气能不能都叫金属。',
  '想想这四件东西在学校里的共同用途。',
  '柳树是树，芦苇和荷花也要能放进同一类。',
  '用分号分组。先看每摊卖的是哪类食物。',
  '分别想想这两组东西是用来制作物品，还是用来演奏。',
  '想想哪一组主要讲想象中的故事，哪一组主要讲科学知识。',
  '把三组分别和用途配对。出行、吃、下雨时使用。'
];

function currentReviewSeries(seriesIndex = reviewSeriesIndex, level = reviewLevel) {
  if (seriesIndex !== 0 || level === 0) return chineseReview[seriesIndex];
  return { title: '从例子概括类别',
    tip: level === 1 ? '独立读句子，从词库选出能概括整组的词。'
      : '读完整组例子，独立填一个准确的类别词。提交后再看解析。',
    items: categoryBank[level - 1] };
}
