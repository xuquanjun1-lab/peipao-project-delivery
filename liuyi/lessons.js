
const readingLessons = [
  {
    title: '下雨后的校园',
    paragraphs: [
      { text: '清晨，小禾站在教室窗边看雨，操场上溅起水花。雨一停，她跑到教学楼门口，把门边两盆被风吹倒的花扶了起来。',
        scenes: ['教室窗边看雨', '教学楼门口扶花'], clues: ['站在教室窗边看雨', '跑到教学楼门口'] },
      { text: '午后，操场边的积水渐渐干了。小禾和同学在跑道旁找到一片湿漉漉的落叶，决定把它带回教室做书签。',
        scenes: ['操场跑道旁捡落叶'], clues: ['在跑道旁找到一片湿漉漉的落叶'], note: '“带回教室做书签”是接下来的打算，文中还没有写他们回到教室。' }
    ]
  },
  {
    title: '爷爷的菜园',
    paragraphs: [
      { text: '天刚亮，爷爷在厨房把种子装进纸袋。吃过早饭，他走到菜园，在松软的泥土里挖出一排小坑。',
        scenes: ['清晨在厨房装种子', '早饭后到菜园挖坑'], clues: ['天刚亮，爷爷在厨房', '吃过早饭，他走到菜园'] },
      { text: '爷爷仍在菜园里。他把种子放进坑里，盖上薄土，又提来水壶浇水。',
        scenes: ['在菜园播种、浇水'], clues: ['仍在菜园里'], note: '播种和浇水发生在同一处，可以合在一个场景里。' }
    ]
  },
  {
    title: '借书记',
    paragraphs: [
      { text: '星期五放学后，小宁走进图书馆，在书架前挑了一本科普书，又去服务台办了借书手续。',
        scenes: ['图书馆书架前挑书', '服务台办理借书'], clues: ['在书架前', '又去服务台'], note: '按具体地点可以分成两幕。若把整个段落概括成“在图书馆借书”，也可以说说这样合并的理由。' },
      { text: '晚上，小宁坐在家里的书桌前，打开刚借来的书，把最喜欢的一页指给弟弟看。',
        scenes: ['晚上在家里的书桌前读书、和弟弟分享'], clues: ['晚上', '家里的书桌前'] }
    ]
  }
];

const topicNames = [
  ['错别字', '阅读找场景', '试卷专项'],
  ['审题与验算', '圆规作图'],
  ['阅读理解']
];
let lessonTopic = 0;
let readingIndex = 0;

function renderTopics() {
  closeCompass();
  const topics = $('topics');
  topics.replaceChildren();
  topicNames[s].forEach((name, index) => {
    const button = document.createElement('button');
    button.textContent = name;
    button.setAttribute('aria-pressed', index === lessonTopic);
    button.onclick = () => {
      lessonTopic = index;
      renderTopics();
    };
    topics.append(button);
  });
  topics.hidden = topicNames[s].length < 2;
  $('task').hidden = lessonTopic !== 0;
  $('lesson').hidden = lessonTopic === 0;
  if (lessonTopic === 1 && s === 0) renderReading();
  if (lessonTopic === 1 && s === 1) renderCompass();
  if (lessonTopic === chineseReviewTopic && s === 0) renderChineseReview();
}

function renderReading() {
  const lesson = readingLessons[readingIndex];
  $('lesson').innerHTML = `
    <div class="row"><h2>按自然段找场景</h2>
    <select id="reading-choice" class="push" aria-label="选择阅读材料">
      ${readingLessons.map((item, index) => `<option value="${index}" ${index === readingIndex ? 'selected' : ''}>${item.title}</option>`).join('')}
      <option value="custom" ${readingIndex === 'custom' ? 'selected' : ''}>带自己的文章来</option>
    </select></div>
    <p>先找时间、地点和事情的变化。一个自然段里可以有好几个场景，连续发生的小动作也可以合成一幕。</p>
    ${lesson ? '' : `<label for="custom-text">粘贴文章，每个自然段另起一行</label>
      <textarea id="custom-text" rows="5" maxlength="12000"></textarea>
      <button id="split-paragraphs" class="primary">按自然段整理</button>
      <p id="reading-status" class="sub" aria-live="polite"></p>`}
    <div id="paragraphs"></div>
  `;
  $('reading-choice').onchange = event => {
    const value = event.target.value;
    readingIndex = value === 'custom' ? value : Number(value);
    renderReading();
  };
  if (lesson) renderParagraphs(lesson.paragraphs);
  else $('split-paragraphs').onclick = () => {
    const paragraphs = $('custom-text').value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    $('reading-status').textContent = paragraphs.length
      ? `已整理 ${paragraphs.length} 段。每段写下自己的场景清单，原文中的候选线索可展开查看。`
      : '请先粘贴文章。';
    renderParagraphs(paragraphs.map(text => ({ text })));
  };
}

function renderParagraphs(paragraphs) {
  $('paragraphs').innerHTML = paragraphs.map((paragraph, index) => {
    const candidates = paragraph.text.match(/[^。！？；]*[。！？；]?/g)
      .filter(sentence => /(?:清晨|早晨|中午|午后|傍晚|晚上|第二天|后来|过了|之后|以前|时分|一会儿|雨停|放学|走进|来到|跑到|走到|离开|回到|门口|窗边|旁边|在[^，。！？]{1,10}(?:里|内|外|前|旁|边|上|下))/.test(sentence));
    const reference = paragraph.scenes
      ? `<ol>${paragraph.scenes.map(scene => '<li>' + esc(scene) + '</li>').join('')}</ol>
        <p>原文线索　${paragraph.clues.map(clue => '“' + esc(clue) + '”').join('、')}</p>${paragraph.note ? '<p>' + esc(paragraph.note) + '</p>' : ''}`
      : candidates.length ? '<ul>' + candidates.map(clue => '<li>' + esc(clue) + '</li>').join('') + '</ul>'
        : '<p>这段没有匹配到常见提示词。再读一遍，找出人物在哪里、在做什么。</p>';
    return `<div class="lesson-block">
      <h3>第 ${index + 1} 自然段</h3>
      <p>${esc(paragraph.text)}</p>
      <label for="scene-${index}">我找到的场景</label>
      <textarea id="scene-${index}" rows="2" placeholder="一个场景写一行，可以写地点＋发生的事"></textarea>
      <details><summary>${paragraph.scenes ? '对照参考场景和原文线索' : '查看原文候选线索（按提示词筛选）'}</summary>
      <div class="scene-ref">${reference}</div></details>
    </div>`;
  }).join('');
}
