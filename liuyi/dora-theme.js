(() => {
  const trigger = document.getElementById('dora-trigger');
  const message = document.getElementById('dora-message');
  const rest = document.getElementById('dora-rest');
  const portrait = document.getElementById('dora-portrait').getContext('2d');
  const ink = '#122632';
  const blue = '#00a4e4';
  const white = '#fff';
  const red = '#f22b3e';
  portrait.scale(2, 2);
  portrait.lineWidth = 2.5;
  portrait.lineCap = 'round';
  portrait.lineJoin = 'round';

  function shape(outline, color) {
    portrait.fillStyle = color;
    portrait.strokeStyle = ink;
    const path = new Path2D(outline);
    portrait.fill(path);
    portrait.stroke(path);
  }

  function oval(x, y, rx, ry, color, outlined = true) {
    portrait.beginPath();
    portrait.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    portrait.fillStyle = color;
    portrait.fill();
    if (outlined) portrait.stroke();
  }

  function details(outline) {
    portrait.strokeStyle = ink;
    portrait.stroke(new Path2D(outline));
  }

  oval(80, 148, 60, 7, '#b6dbf1', false);
  shape('M44 92 Q24 98 14 86 L8 100 Q18 120 43 116 L48 138 Q75 149 112 138 L118 119 Q133 124 143 111 L133 100 Q126 111 113 95 Z', blue);
  oval(15, 93, 11, 11, white);
  oval(140, 107, 11, 11, white);
  oval(78, 113, 33, 29, white);
  shape('M57 115 L100 115 C98 141 60 141 57 115Z', white);
  oval(56, 142, 24, 9, white);
  oval(101, 142, 24, 9, white);
  oval(79, 57, 55, 50, blue);
  shape('M31 68 C31 47 43 34 67 34 L91 34 C115 34 127 47 127 68 C127 90 108 103 79 103 C50 103 31 90 31 68Z', white);
  oval(68, 35, 12, 17, white);
  oval(91, 35, 12, 17, white);
  oval(73, 38, 3.5, 5, ink, false);
  oval(86, 38, 3.5, 5, ink, false);
  details('M79 54 L79 75 M56 58 L35 52 M54 66 L32 66 M55 73 L34 79 M102 58 L123 52 M104 66 L126 66 M103 73 L124 79');
  shape('M47 75 Q77 85 111 74 Q107 96 79 97 Q56 97 47 75Z', '#7b2737');
  shape('M63 92 Q72 83 80 91 Q91 83 99 92 Q82 101 63 92Z', '#ff8791');
  oval(79, 53, 9, 8, red);
  oval(77, 50, 3, 2, white, false);
  shape('M43 96 Q79 111 114 95 Q119 99 113 105 Q79 118 44 105 Q39 102 43 96Z', red);
  oval(79, 109, 11, 10, '#ffd34e');
  details('M69 106 L89 106 M79 113 L79 118');
  oval(79, 113, 2.5, 2.5, ink, false);

  const replies = [
    '真拿你没办法啊！累了就停一小会儿，放松肩膀、看看远处吧。',
    '真拿你没办法啊！先喝口水，回来只做一道题也可以。',
    '真拿你没办法啊！把手松开，慢慢呼吸三次。我在这里等你。'
  ];
  let nextReply = 0;
  let deadline = 0;
  let timer;

  function endRest(text) {
    clearInterval(timer);
    deadline = 0;
    message.textContent = text;
    rest.textContent = '休息 30 秒';
  }

  trigger.addEventListener('click', () => {
    endRest(replies[nextReply]);
    nextReply = (nextReply + 1) % replies.length;
    rest.hidden = false;
  });

  rest.addEventListener('click', () => {
    if (deadline) {
      endRest('回来啦！可以接着做刚才那一题。');
      return;
    }
    deadline = Date.now() + 30_000;
    message.textContent = '休息时间到啦。看看远处，放松一下眼睛。';
    rest.textContent = '结束休息';
    timer = setInterval(() => {
      if (Date.now() >= deadline) endRest('30 秒到了。准备好时，接着做刚才那一题。');
    }, 250);
  });
})();
