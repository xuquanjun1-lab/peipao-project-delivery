
const chineseReviewTopic = 2;
let reviewSeriesIndex = 0;
let reviewQuestionIndex = 0;
let reviewLevel = 0;

function reviewOptions(values, selected, label) {
  return values.map((_, index) =>
    `<option value="${index}" ${index === selected ? 'selected' : ''}>${esc(label(index))}</option>`
  ).join('');
}

function renderChineseReview() {
  const level = reviewSeriesIndex === 0 ? reviewLevel : 0;
  const series = currentReviewSeries();
  let hintUsed = false;
  const question = series.items[reviewQuestionIndex];
  $('lesson').innerHTML = `
    <div class="row"><h2>语文试卷专项</h2>
      <select class="push" id="review-question" aria-label="选择专项题号">
        ${reviewOptions(series.items, reviewQuestionIndex, index => `第 ${index + 1} / ${series.items.length} 题`)}
      </select>
    </div>
    <div class="review-series" role="group" aria-label="选择专项题型">
      ${chineseReview.map((item, index) => `<button type="button" data-series="${index}"
        aria-pressed="${index === reviewSeriesIndex}">${esc(item.title)}</button>`).join('')}
    </div>
    <details class="review-context" ${reviewSeriesIndex === 0 && level > 0 ? 'hidden' : ''}><summary>这些题练什么？</summary>
      <p>给例子归类时，要检查每个例子是否都能归入这个类别。</p>
      <p>举 ABB 词语的例子时，同时检查词语结构和词义。</p>
      <p>阅读练习还包括找关键句、按段列场景，习作练习则从修改句子开始。</p>
    </details>
    ${reviewSeriesIndex === 0 ? `
      <fieldset class="category-levels"><legend>练习难度</legend><div class="row">
      ${categoryLevels.map((name, index) => `<button type="button" data-level="${index}" aria-pressed="${index === level}">${name}</button>`).join('')}
      </div></fieldset>` : ''}
    <p class="sub">${esc(series.tip)}</p>
    ${reviewSeriesIndex === 0 && level === 2
      ? '<p class="sub">使用本地语义模型识别常见同义词和近似表达。范围过宽或无法确认的回答会提示对照参考。</p>' : ''}
    <div class="review-passage">${esc(question.passage)}</div>
    <form id="review-form">
      ${question.fields.map(renderReviewField).join('')}
      ${reviewSeriesIndex === 0 && level === 0 ? `
        <details class="review-hint" id="category-hint"><summary>给我一个提示</summary>
          <p class="hint">${esc(categoryHints[reviewQuestionIndex])}</p>
        </details>` : ''}
      <div class="row actions"><button class="primary" type="submit">核对答案</button></div>
    </form>
    <div id="review-feedback" aria-live="polite"></div>
  `;

  for (const button of document.querySelectorAll('[data-series]')) {
    button.onclick = () => {
      const seriesIndex = Number(button.dataset.series);
      if (seriesIndex === reviewSeriesIndex) return;
      openChineseReview(seriesIndex, 0);
      document.querySelector(`[data-series="${seriesIndex}"]`).focus();
    };
  }
  const guideHint = $('category-hint');
  if (guideHint) guideHint.querySelector('summary').onclick = () => { if (!guideHint.open) hintUsed = true; };
  for (const button of document.querySelectorAll('[data-level]')) {
    button.onclick = () => {
      const selected = Number(button.dataset.level);
      if (selected === level) return;
      openChineseReview(0, 0, selected);
      document.querySelector(`[data-level="${selected}"]`).focus();
    };
  }
  $('review-question').onchange = event => {
    reviewQuestionIndex = Number(event.target.value);
    renderChineseReview();
    $('review-question').focus();
  };

  $('review-form').onsubmit = event => {
    event.preventDefault();
    const form = event.currentTarget;
    const answers = question.fields.map((_, index) => form.elements[`review-answer-${index}`].value.trim());
    const blank = answers.findIndex(answer => !answer);
    if (blank >= 0) {
      $('review-feedback').textContent = '请先完成第 ' + (blank + 1) + ' 个小问。';
      form.elements[`review-answer-${blank}`].focus();
      return;
    }
    const normalize = value => value.replace(/[\s，。、“”！；]/g, '');
    const judgments = question.fields.map((field, index) => {
      if (level === 2 && field.concept) return judgeCategory(answers[index], field);
      return { correct: field.answers.some(answer => normalize(answer) === normalize(answers[index])) };
    });
    const matches = judgments.map(judgment => judgment.correct);
    const matched = matches.filter(Boolean).length;
    const result = matched === answers.length ? '全部答对' : `${matched} / ${answers.length} 项与参考一致`;
    savePractice({
      s: 0, i: reviewQuestionIndex, series: reviewSeriesIndex, level, date: today(), result,
      answer: answers.join(' / '), help: hintUsed ? '用了提示' : '', reason: ''
    }, matched === answers.length);

    for (const control of form.elements) control.disabled = true;
    form.querySelector('button[type=submit]').hidden = true;
    const last = reviewQuestionIndex + 1 === series.items.length;
    const finalSeries = reviewSeriesIndex + 1 === chineseReview.length;
    const correctAtLevel = new Set(logs.filter(record =>
      record.series === 0 && (record.level ?? 0) === level && record.result === '全部答对').map(record => record.i)).size;
    const offerNextLevel = reviewSeriesIndex === 0 && level < 2 && correctAtLevel >= 3 && matched === answers.length;
    $('review-feedback').innerHTML = `
      <div class="answer" tabindex="-1" id="review-result">
        <p><b>${result}</b></p>
        <ul>${question.fields.map((field, index) =>
          `<li>${esc(field.label)} · ${matches[index] ? '答对了' : '参考答案　' + esc(field.answers[0])}${judgments[index].message ? '<br><small>' + esc(judgments[index].message) + '</small>' : ''}</li>`
        ).join('')}</ul>
        <p>${esc(question.explanation)}</p>
        ${level === 0 && question.fields.some(field => !field.options?.length) && matched !== answers.length
          ? '<p class="sub">填空会匹配常见说法。用词不同时，可以对照解释，检查它能否包括每个例子。</p>' : ''}
      </div>
      ${offerNextLevel ? `<p>这个难度已答对 ${correctAtLevel} 道不同的题，可以试试「${categoryLevels[level + 1]}」。</p>` : ''}
      <div class="row">
        ${offerNextLevel ? '<button type="button" id="review-level-up">试试下一档</button>' : ''}
        ${last && finalSeries ? '' : `<button type="button" class="primary" id="review-next">${last ? '下一组专项' : '下一题'}</button>`}
        <button type="button" id="review-repeat">再练一次</button>
      </div>
    `;
    if ($('review-next')) {
      $('review-next').onclick = () => {
        openChineseReview(reviewSeriesIndex + Number(last), last ? 0 : reviewQuestionIndex + 1, level);
        $('review-question').focus();
      };
    }
    if ($('review-level-up')) $('review-level-up').onclick = () => {
      openChineseReview(0, 0, level + 1);
      $('review-answer-0').focus();
    };
    $('review-repeat').onclick = () => {
      renderChineseReview();
      $('review-answer-0').focus();
    };
    $('review-result').focus();
    side();
  };
}

function renderReviewField(field, index) {
  const id = 'review-answer-' + index;
  let control = `<input id="${id}" name="${id}" placeholder="写一个类别词" maxlength="30" autocomplete="off">`;
  if (field.options?.length) {
    const shift = (reviewQuestionIndex * 5 + reviewSeriesIndex + index + 1) % field.options.length;
    const options = [...field.options.slice(shift), ...field.options.slice(0, shift)];
    control = `<select id="${id}" name="${id}">
      <option value="">请选择</option>
      ${options.map(option => '<option>' + esc(option) + '</option>').join('')}
    </select>`;
  }
  return `<div class="review-field"><label for="${id}">${esc(field.label)}</label>${control}</div>`;
}

function openChineseReview(seriesIndex, questionIndex, level = reviewLevel) {
  reviewLevel = level;
  reviewSeriesIndex = seriesIndex;
  reviewQuestionIndex = questionIndex;
  lessonTopic = chineseReviewTopic;
  renderTopics();
}

function replayChineseReview(seriesIndex, questionIndex, level = 0) {
  $('modal').close();
  start(0);
  openChineseReview(seriesIndex, questionIndex, level);
  $('topics').scrollIntoView();
}
