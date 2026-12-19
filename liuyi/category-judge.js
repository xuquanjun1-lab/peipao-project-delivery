
const categoryScope = {
  minerals: /金属矿|非金属矿|铁矿|石油|天然气|煤炭|煤矿|能源/,
  stationery: /^(笔|钢笔|铅笔|书写工具|书写用具)$/,
  grains: /^(粮食|粮食作物|农作物)$/,
  legumes: /^(粮食|农作物|红豆|绿豆|黑豆)$/,
  seafood: /鱼类|虾类|贝类|鱼虾$/,
  instruments: /弦乐|管乐|打击乐|弹拨|吹奏|键盘乐|小提琴|口琴/,
  birds: /家禽|猛禽|候鸟|水鸟|飞鸟/,
  scienceBooks: /^(书|书本|书籍|图书|读物|儿童读物)$/,
  fairyTales: /^(书|书本|书籍|图书|读物|儿童读物|故事书)$/,
  plants: /^(树|树木|花|花草|花卉|草|林木|乔木)$/
};
const categoryBlocked = /^(用品|物品|东西|工具|设备|资源|作物|食物|食品|食材|动物|生物|商品|材料|玩意儿)$/;
const categoryRejection = /不是|不属于|不算|无关|不能|而非|除了|以外|之类的东西|[、/／或及和+]/;

function categoryNormalize(value) {
  return value.normalize('NFKC').replace(/[\s“”"'。！；，：]/g, '')
    .replace(/^(都属于|都算是|类别是|答案是|属于|它们是|它们都属于)/, '')
    .replace(/(这一类|一类|的类别|类别|类|等等|等)$/, '');
}

function categoryVector(word) {
  const features = new Map();
  const chars = Array.from(word);
  chars.forEach((char, index) => {
    features.set(char, 1);
    if (index) features.set(chars[index - 1] + char, 2.1);
  });
  return features;
}

const categoryExamples = Object.entries(categoryConcepts).flatMap(([concept, terms]) =>
  terms.map(term => ({ concept, word: categoryNormalize(term), vector: categoryVector(categoryNormalize(term)) }))
);
const categoryIdf = new Map();
for (const example of categoryExamples) {
  for (const feature of example.vector.keys()) categoryIdf.set(feature, (categoryIdf.get(feature) ?? 0) + 1);
}

function categorySimilarity(one, other) {
  let dot = 0;
  let left = 0;
  let right = 0;
  for (const [feature, value] of one) {
    const weight = 1 + Math.log((categoryExamples.length + 1) / ((categoryIdf.get(feature) ?? 0) + 1));
    left += (value * weight) ** 2;
    dot += value * (other.get(feature) ?? 0) * weight ** 2;
  }
  for (const [feature, value] of other) {
    const weight = 1 + Math.log((categoryExamples.length + 1) / ((categoryIdf.get(feature) ?? 0) + 1));
    right += (value * weight) ** 2;
  }
  return dot / (Math.sqrt(left * right) || 1);
}

function judgeCategory(input, field) {
  const value = categoryNormalize(input);
  if (!value || categoryRejection.test(value) || categoryBlocked.test(value) || categoryScope[field.concept]?.test(value)) {
    return { correct: false, message: '请用一个范围合适的类别词，把该组例子都包括进去。' };
  }
  const relevant = categoryExamples.filter(example => example.concept === field.concept);
  if (relevant.some(example => example.word === value)) {
    return { correct: true, message: value === categoryNormalize(field.answers[0])
      ? '类别准确。' : '同义表达，可以归入同一类别。' };
  }
  if (!/^[\p{Script=Han}]{2,14}$/u.test(value)) {
    return { correct: false, message: '请用一个简洁的中文类别词作答。' };
  }
  const query = categoryVector(value);
  const candidates = categoryExamples.map(example => ({ ...example, score: categorySimilarity(query, example.vector) }));
  const expected = candidates.filter(example => example.concept === field.concept)
    .sort((a, b) => b.score - a.score)[0];
  const competitor = Math.max(...candidates.filter(example => example.concept !== field.concept).map(example => example.score));
  const overlapsPhrase = [...expected.vector.keys()].some(feature => feature.length > 1 && query.has(feature));
  if (overlapsPhrase && expected.score >= .51 && expected.score - competitor >= .14) {
    return { correct: true, message: '本地语义模型识别到相近类别表达。' };
  }
  return { correct: false, message: '暂未确认是同一类别。请对照参考词，检查是否漏掉例子或概括得太宽。' };
}
