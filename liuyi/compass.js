
let disposeCompass = () => {};
function closeCompass() {
  disposeCompass();
  disposeCompass = () => {};
}

function renderCompass() {
  closeCompass();
  const A = 122;
  const B = 222;
  const axisY = 145;
  let extended = false;
  let pinned = false;
  let openingValue = 100;
  let drawnRadius = null;
  let marked = null;
  let sweep = 0;
  let frame = 0;
  $('lesson').innerHTML = `
    <h2>圆规实验室</h2>
    <p>A 在线上，B 是右端点。沿原来的方向经过 B 作线段 BC，让 BC 比 AB 长。</p>
    <div id="compass-viewport" class="compass-viewport">
      <button id="pencil-handle" type="button" aria-label="圆规笔尖。用左右方向键调整开口或转动画弧。"></button>
    </div>
    <p id="compass-hand" class="compass-instruction"></p>
    <details id="compass-camera" class="compass-camera">
      <summary>调节画面</summary>
      <div class="compass-camera-grid">
        <label>倾斜视角 <input id="compass-tilt" type="range" min="0" max="55" value="30"></label>
        <label>旋转画面 <input id="compass-turn" type="range" min="-180" max="180" value="0"></label>
        <label>缩放 <input id="compass-zoom" type="range" min="75" max="160" value="100"></label>
        <button id="top-view">恢复俯视</button>
      </div>
    </details>
    <p id="compass-fallback" class="compass-instruction" hidden>当前浏览器无法启动 3D 渲染。可用「键盘操作与画弧演示」完成平面作图。</p>
    <canvas id="compass-board" class="lab-board" width="1000" height="400" role="img" aria-label="图中只有线段 AB"></canvas>
    <div class="lab-controls">
      <button id="extend-line">1　向右延长</button>
      <button id="draw-arc" disabled>演示画弧</button>
      <button id="pause-compass" disabled>暂停</button>
    </div>
    <div class="lab-controls">
      <button id="pin-compass" aria-pressed="false" disabled>将针尖固定在 B</button>
      <output id="radius-value"></output>
    </div>
    <details class="compass-camera">
      <summary>键盘操作与画弧演示</summary>
      <div class="lab-controls">
        <button id="narrow-compass">收小开口</button>
        <button id="widen-compass">加大开口</button>
        <button id="turn-compass" disabled>向前转动一点</button>
      </div>
    </details>
    <div class="lab-controls">
      <button id="left-crossing" disabled>标记左侧交点</button>
      <button id="right-crossing" disabled>标记右侧交点</button>
      <button id="reset-compass">重做</button>
    </div>
    <p id="lab-status" role="status"></p>
    <details><summary>为什么能作出更长的 BC？</summary><p class="scene-ref">
      圆规开口就是半径。把针尖固定在 B，圆弧上的点到 B 的距离都等于开口。
      当开口大于 AB，取圆弧与 B 右侧延长线的交点为 C，就得到 BC ＞ AB。
      若圆规的开口固定为 AB，可以先在右侧截取 BD，再以 D 为圆心、同样的开口向右截取 DC，得到 BC ＝ 2AB。
    </p></details>
  `;

  const canvas = $('compass-board');
  const context = canvas.getContext('2d');
  context.scale(2, 2);
  const view = createCompassScene($('compass-viewport'));
  $('compass-viewport').hidden = !view;
  $('compass-camera').hidden = !view;
  $('compass-fallback').hidden = Boolean(view);
  const handle = $('pencil-handle');
  $('compass-hand').hidden = !view;
  $('pause-compass').hidden = !view;
  canvas.hidden = Boolean(view);
  canvas.style.display = view ? 'none' : '';
  disposeCompass = () => {
    cancelAnimationFrame(frame);
    view?.dispose();
  };

  const status = $('lab-status');
  const radius = () => openingValue;
  const unit = length => (length / 100).toFixed(2).replace(/(\.\d)0$/, '$' + '1');
  const say = message => { status.textContent = message; };

  function line(fromX, fromY, toX, toY, color, width, dashed = false) {
    context.beginPath();
    context.strokeStyle = color;
    context.lineWidth = width;
    context.setLineDash(dashed ? [6, 5] : []);
    context.moveTo(fromX, fromY);
    context.lineTo(toX, toY);
    context.stroke();
    context.setLineDash([]);
  }

  function point(x, label, color) {
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, axisY, 4.5, 0, 2 * Math.PI);
    context.fill();
    context.fillText(label, x, axisY + 23);
  }

  function positionHandle() {
    const position = view.pencilScreenPoint();
    const bounds = $('compass-viewport').getBoundingClientRect();
    handle.style.left = (position.x - bounds.left) + 'px';
    handle.style.top = (position.y - bounds.top) + 'px';
  }

  function paint() {
    context.clearRect(0, 0, 500, 200);
    context.font = 'bold 16px Microsoft YaHei, sans-serif';
    context.textAlign = 'center';
    const opening = radius();
    $('radius-value').textContent = unit(opening) + ' × AB';
    $('draw-arc').disabled = !extended;
    $('right-crossing').disabled = drawnRadius === null || (view && sweep < 30);
    $('left-crossing').disabled = drawnRadius === null || drawnRadius > B - 24 || (view && sweep < 210);
    $('pin-compass').disabled = !extended;
    $('pin-compass').setAttribute('aria-pressed', String(pinned));
    $('pin-compass').textContent = pinned ? '松开针尖，调整开口' : '将针尖固定在 B';
    $('turn-compass').disabled = !pinned || !view || sweep >= 224;
    $('narrow-compass').disabled = pinned || openingValue <= 60;
    $('widen-compass').disabled = pinned || openingValue >= 200;
    $('compass-hand').textContent = !extended
      ? '先向右延长。蓝色圆点跟着笔尖，可以直接拖动。'
      : pinned ? '针尖已固定。拖着蓝色笔尖绕 B 转，划过右边的虚线。'
        : '拖动蓝色笔尖调整开口，再把针尖固定在 B。';
    $('pause-compass').disabled = !frame;
    if (view) {
      view.update({
        opening: opening / 100, degrees: sweep - 30, progress: sweep / 224, extended,
        marked: marked !== null, tilt: Number($('compass-tilt').value),
        azimuth: Number($('compass-turn').value), zoom: Number($('compass-zoom').value) / 100,
        visible: true
      });
      positionHandle();
      view.canvas.setAttribute('aria-label', `三维圆规，${pinned ? '针尖已固定在 B' : '针尖对准 B'}，开口为 AB 的 ${unit(opening)} 倍。${marked === null ? '' : '右侧已标出 C。'}`);
      return;
    }
    line(24, axisY, A, axisY, '#687c8b', 2);
    line(A, axisY, B, axisY, '#215caa', 4);
    if (extended) {
      line(B, axisY, 474, axisY, '#687c8b', 2, true);
      line(466, axisY - 6, 474, axisY, '#687c8b', 2);
      line(466, axisY + 6, 474, axisY, '#687c8b', 2);
      const tip = B + opening;
      const hinge = (B + tip) / 2;
      line(B, axisY, hinge, 48, '#194a68', 4);
      line(hinge, 48, tip, axisY, '#194a68', 4);
      context.beginPath();
      context.fillStyle = '#e8a53d';
      context.arc(hinge, 48, 8, 0, Math.PI * 2);
      context.fill();
    }
    if (drawnRadius !== null) {
      context.strokeStyle = '#b76019';
      context.lineWidth = 3;
      context.beginPath();
      context.arc(B, axisY, drawnRadius, -.21, 0);
      context.stroke();
      if (drawnRadius <= B - 24) {
        context.beginPath();
        context.arc(B, axisY, drawnRadius, Math.PI, Math.PI + .21);
        context.stroke();
      }
    }
    if (marked !== null) {
      line(B, axisY, marked, axisY, '#177357', 5);
      point(marked, 'C', '#177357');
    }
    point(A, 'A', '#215caa');
    point(B, 'B', '#215caa');
    canvas.setAttribute('aria-label', extended
      ? `已向右延长 AB。圆规开口为 AB 的 ${unit(opening)} 倍。${drawnRadius === null ? '' : '已画弧。'}${marked === null ? '' : '已在右侧标出 C。'}`
      : 'A 在线上，B 在右端，蓝色部分为 AB。');
  }

  $('extend-line').onclick = () => {
    extended = true;
    say('虚线表示经过 B 的右侧延长线。调节圆规开口，再以 B 为圆心画弧。');
    paint();
  };
  const stopSweep = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };
  function adjustOpening(value, announce = true) {
    crossingAnnounced = false;
    openingValue = Math.min(200, Math.max(60, Math.round(value)));

    stopSweep();
    sweep = 0;
    drawnRadius = null;
    marked = null;
    if (announce) say('开口已更新。' + unit(openingValue) + ' 倍 AB。');
    paint();
  }
  $('narrow-compass').onclick = () => adjustOpening(openingValue - 10);
  $('widen-compass').onclick = () => adjustOpening(openingValue + 10);
  $('pin-compass').onclick = () => {
    pinned = !pinned;
    if (!pinned) {
      adjustOpening(openingValue);
      return;
    }
    say('针尖已固定在 B。拖动笔尖画弧。');
    paint();
  };
  const announceCrossing = () => {
    say(sweep >= 30 ? '圆弧已与右侧延长线相交。选交点来检验你的作图。'
      : '针尖固定在 B。继续转动，直到铅笔划过右侧延长线。');
  };
  $('draw-arc').onclick = () => {
    stopSweep();
    pinned = true;
    drawnRadius = radius();
    marked = null;
    if (!view || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sweep = 224;
      announceCrossing();
      paint();
      return;
    }
    sweep = 0;
    const startTime = performance.now();
    function animate(now) {
      sweep = Math.min(224, Math.max(0, Math.round((now - startTime) * 224 / 2100)));
      frame = sweep < 224 ? requestAnimationFrame(animate) : 0;
      if (!frame && marked === null) announceCrossing();
      paint();
    }
    say('针尖固定在 B，铅笔正在纸面上转动。');
    frame = requestAnimationFrame(animate);
    paint();
  };
  $('pause-compass').onclick = () => {
    stopSweep();
    announceCrossing();
    paint();
  };
  let crossingAnnounced = false;
  function seekSweep(amount) {
    stopSweep();
    sweep = Math.max(0, Math.min(224, Math.round(amount)));
    drawnRadius = radius();
    marked = null;
    if (sweep >= 30 && !crossingAnnounced) announceCrossing();
    crossingAnnounced = sweep >= 30;
    paint();
  }
  $('turn-compass').onclick = () => seekSweep(sweep + 15);
  if (view) {
    let drag = null;
    const observer = new ResizeObserver(() => positionHandle());
    observer.observe($('compass-viewport'));
    const disposeView = disposeCompass;
    disposeCompass = () => {
      observer.disconnect();
      disposeView();
    };

    handle.onkeydown = event => {
      if (!extended || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      const direction = ['ArrowRight', 'ArrowUp'].includes(event.key) ? 1 : -1;
      if (pinned) seekSweep(sweep + direction * 15);
      else adjustOpening(openingValue + direction * 10);
    };
    handle.onpointerdown = event => {
      if (!extended || !event.isPrimary || event.button !== 0 || drag) return;
      const point = view.paperAtPointer(event);
      if (!point) return;
      stopSweep();
      drag = { id: event.pointerId, angle: point.angle, amount: sweep,
        initialOpening: openingValue, distance: point.opening };
      handle.setPointerCapture(event.pointerId);
      handle.classList.add('dragging');
      paint();
    };
    handle.onpointermove = event => {
      if (!drag || event.pointerId !== drag.id) return;
      const point = view.paperAtPointer(event);
      if (!point) return;
      if (!pinned) {
        adjustOpening(drag.initialOpening + 100 * (point.opening - drag.distance), false);
        return;
      }
      const delta = (point.angle - drag.angle + 540) % 360 - 180;
      drag.angle = point.angle;
      drag.amount = Math.max(0, Math.min(224, drag.amount + delta));
      seekSweep(drag.amount);
    };
    handle.onlostpointercapture = () => { drag = null; handle.classList.remove('dragging'); };
  }
  for (const id of ['compass-tilt', 'compass-turn', 'compass-zoom']) $(id).oninput = paint;
  $('top-view').onclick = () => {
    $('compass-tilt').value = '0';
    $('compass-turn').value = '0';
    $('compass-zoom').value = '100';
    paint();
  };
  $('left-crossing').onclick = () => say('左侧交点在原方向的反向。题目要求沿 A 到 B 的方向继续画，请选 B 右侧。');
  $('right-crossing').onclick = () => {
    stopSweep();
    paint();
    if (drawnRadius <= B - A) {
      say(`右侧交点离 B 只有 ${unit(drawnRadius)} × AB。把圆规开得比 AB 更宽，再画一次。`);
      return;
    }
    marked = B + drawnRadius;
    say(`完成！BC 等于圆规开口，即 ${unit(drawnRadius)} × AB，所以 BC ＞ AB。`);
    paint();
  };
  $('reset-compass').onclick = renderCompass;
  say('先把直线向右延长。');
  paint();
}
