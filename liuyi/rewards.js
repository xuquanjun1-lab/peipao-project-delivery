
const flowerMilestones = [
  { count: 3, icon: '🌱', title: '第一株幼苗' },
  { count: 7, icon: '🌷', title: '开花小能手' },
  { count: 14, icon: '🌻', title: '阳光花圃' },
  { count: 28, icon: '🦋', title: '蝴蝶花园' }
];

function rewardId(record) {
  return record.series === undefined
    ? `basic:${record.s}:${record.i}`
    : `review:${record.series}:${record.level ?? 0}:${record.i}`;
}

function flowersEarned() {
  return new Set(logs.filter(record => record.flower).map(rewardId)).size;
}

function updateFlowerButton() {
  const button = $('flower-garden');
  if (button) button.textContent = `🌸 花园 ${flowersEarned()}`;
}

function givePracticeFeedback(record) {
  const total = flowersEarned();
  const milestone = record.flower && flowerMilestones.find(item => item.count === total);
  const toast = $('practice-toast');
  const message = milestone ? `🌸 小红花 +1 · 解锁${milestone.title} ${milestone.icon}`
    : record.flower ? '🌸 答对了！小红花 +1' : '答对了！这道题的小红花已经收进花园';
  toast.replaceChildren();
  const icon = document.createElement('span');
  icon.className = 'practice-like';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = '👍';
  toast.append(icon, document.createTextNode(message));
  toast.classList.add('visible');
  window.clearTimeout(givePracticeFeedback.timeout);
  givePracticeFeedback.timeout = window.setTimeout(() => toast.classList.remove('visible'), 3600);
  navigator.vibrate?.(65);
}

function showFlowerGarden() {
  const total = flowersEarned();
  const next = flowerMilestones.find(item => item.count > total);
  const bouquetCount = Math.floor(total / 7);
  const blooms = total < 28 ? total : total % 7;
  show('我的小红花花园', `
    <p><b>${total} 朵小红花${bouquetCount ? ' · ' + bouquetCount + ' 束花' : ''}</b></p>
    <p class="sub">每道题首次全部答对收获 1 朵花。同一题可反复练，已经领过的花会一直留在花园。</p>
    <div class="garden-flowers" aria-hidden="true">${'🌸'.repeat(blooms) || (total ? '💐' : '🌱')}</div>
    <ul class="garden-milestones">${flowerMilestones.map(item =>
      `<li class="${item.count <= total ? 'unlocked' : ''}"><span aria-hidden="true">${item.icon}</span>
        <b>${item.title}</b><small>${item.count <= total ? '已解锁' : item.count + ' 朵解锁'}</small></li>`
    ).join('')}</ul>
    <p>${next ? `再收集 ${next.count - total} 朵，就能解锁「${next.title}」。` : '花园徽章已集齐。此后每集齐 7 朵，花束总数会继续增加。'}</p>
  `);
}

$('flower-garden').onclick = showFlowerGarden;
updateFlowerButton();
